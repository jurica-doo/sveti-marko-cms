/**
 * Tells the website to refresh a page when the office saves something.
 *
 * Why
 * ---
 * Every page on the site used to re-read this CMS once a minute, in all four
 * languages, whether or not anything had changed. Each of those reads cost a
 * function invocation on both projects, a pooler client and a database query,
 * and almost all of them found nothing new — on the free tiers that was the
 * bulk of the usage. Now the site sits on a one-day fallback window and this
 * hook tells it the moment something actually changes.
 *
 * How
 * ---
 * `afterChange` and `afterDelete` post the slug that changed to
 * `POST <WEB_URL>/api/revalidate/`, which marks the matching cache tag stale.
 * The affected pages re-render for the next visitor; everything else stays
 * cached.
 *
 * The request is signed rather than carrying the secret as a bearer token, so
 * a request captured from a log cannot be replayed with a different body, and
 * the signed timestamp bounds how long it stays useful at all.
 *
 * Failure is deliberately quiet
 * -----------------------------
 * A save must never fail because the website could not be reached. If the post
 * fails, it is logged and the save stands: the site is then at most one day
 * stale, which is what the fallback window is for. Nothing here is awaited by
 * Payload's response path either, so the office never waits on it.
 */

import { createHmac } from 'crypto'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/** Where the website lives. Falls back to the dev server. */
function webUrl(): string | null {
  const raw =
    process.env.WEB_URL ||
    process.env.NEXT_PUBLIC_WEB_URL ||
    // CORS_ORIGIN already lists the frontend; its first entry is the site.
    process.env.CORS_ORIGIN?.split(',')[0]?.trim() ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : '')

  if (!raw) return null
  try {
    return new URL(raw).origin
  } catch {
    return null
  }
}

/** How long to wait for the site before giving up and letting ISR cover it. */
const TIMEOUT_MS = 5_000

/**
 * Posts the changed slugs to the website. Never throws and never rejects:
 * callers deliberately do not await it.
 */
export async function revalidateSite(slugs: string[]): Promise<void> {
  const secret = process.env.REVALIDATE_SECRET
  const origin = webUrl()

  if (!secret || !origin) {
    // Said once per save, and only when something is actually missing, so the
    // logs point at the cause rather than filling up with noise.
    console.warn(
      `Revalidate skipped (${slugs.join(', ')}): ${
        !secret ? 'REVALIDATE_SECRET not set' : 'no WEB_URL / CORS_ORIGIN'
      }`,
    )
    return
  }

  const timestamp = String(Date.now())
  const body = JSON.stringify({ slugs })
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')

  try {
    // The trailing slash matters: the site sets `trailingSlash: true`, so
    // `/api/revalidate` answers with a 308 and a POST body does not survive it.
    const res = await fetch(`${origin}/api/revalidate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-timestamp': timestamp,
        'x-revalidate-signature': signature,
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!res.ok) {
      console.error(`Revalidate failed (${slugs.join(', ')}): HTTP ${res.status}`)
      return
    }

    console.log(`Revalidated on site: ${slugs.join(', ')}`)
  } catch (error) {
    console.error(
      `Revalidate failed (${slugs.join(', ')}):`,
      error instanceof Error ? error.message : 'unknown error',
    )
  }
}

/**
 * Fired without awaiting, so a slow or sleeping website cannot hold up the
 * admin panel. `void` is the point, not an oversight.
 */
function fireAndForget(slugs: string[]): void {
  void revalidateSite(slugs)
}

/** `afterChange` for a collection: refreshes that collection's pages. */
export function revalidateCollection(slug: string): CollectionAfterChangeHook {
  return () => {
    fireAndForget([slug])
  }
}

/** `afterDelete` for a collection — a removed document changes pages too. */
export function revalidateCollectionDelete(slug: string): CollectionAfterDeleteHook {
  return () => {
    fireAndForget([slug])
  }
}

/** `afterChange` for a global. */
export function revalidateGlobal(slug: string): GlobalAfterChangeHook {
  return () => {
    fireAndForget([slug])
  }
}
