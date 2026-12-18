import { getPayload } from 'payload'

import config from '@/payload.config'

/**
 * Keeps the Supabase project from being paused for inactivity.
 *
 * Supabase pauses a Free-plan project after roughly a week of too little
 * database activity. A paused project takes the admin panel down and stops the
 * parish site updating, so a Vercel cron job calls this once a day (see
 * `vercel.json`) and the project never looks idle.
 *
 * There is a second keepalive — a GitHub Action in `.github/workflows` — and
 * the two are deliberately not redundant. The Action emails when its ping
 * fails, which is the only monitoring this project has, but GitHub disables
 * scheduled workflows in a public repository after 60 days without activity,
 * and this repository can easily go that long quiet. This cron does not
 * expire, but Vercel's Hobby plan will not tell anyone when it fails. Each
 * covers the other's blind spot: the Action notices, this one endures.
 *
 * It reads a global through Payload's local API rather than pinging an HTTP
 * endpoint, so the query reaches Postgres directly with no round trip.
 *
 * Hobby runs a cron at most once a day and fires anywhere inside the
 * scheduled hour — which is ample against a threshold measured in days.
 */
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  // Vercel attaches `Authorization: Bearer $CRON_SECRET` when that variable is
  // set on the project. Without the check this is an open endpoint that opens
  // a database connection for anyone who finds it — and the path is in a
  // public repository.
  //
  // When the variable is absent the request is still served, so a preview or a
  // local run is not a 401 mystery; it says so in the response, and the daily
  // log line is what makes a forgotten secret visible rather than silent.
  const expected = process.env.CRON_SECRET
  const authorized = expected ? req.headers.get('authorization') === `Bearer ${expected}` : null

  if (authorized === false) {
    // Deliberately terse: an unauthenticated caller learns nothing about
    // whether the secret exists or what it looks like.
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const started = Date.now()

  try {
    const payload = await getPayload({ config: await config })

    // A global read is the cheapest query that still proves the whole path
    // works: connection, schema, and a row coming back.
    const settings = await payload.findGlobal({ slug: 'settings', depth: 0 })

    const ms = Date.now() - started
    console.log(`[keepalive] ok in ${ms}ms${authorized === null ? ' (CRON_SECRET not set)' : ''}`)

    return Response.json({
      ok: true,
      ms,
      // Proof a row was actually read, not just that a connection opened.
      read: Boolean(settings?.id),
      secretConfigured: authorized !== null,
      at: new Date().toISOString(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error'
    // Non-200 so the run is marked failed in Vercel's cron log rather than
    // looking like a success that happened to return an error in its body.
    console.error(`[keepalive] FAILED after ${Date.now() - started}ms: ${message}`)

    return Response.json({ ok: false, error: message }, { status: 500 })
  }
}
