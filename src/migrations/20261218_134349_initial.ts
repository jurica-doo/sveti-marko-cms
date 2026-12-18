import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."_locales" AS ENUM('hr', 'en', 'it', 'pl');
  CREATE TYPE "payload"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "payload"."enum_news_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__news_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__news_v_published_locale" AS ENUM('hr', 'en', 'it', 'pl');
  CREATE TYPE "payload"."enum_useful_links_group" AS ENUM('crkva', 'duhovnost', 'zajednica');
  CREATE TYPE "payload"."enum_settings_social_platform" AS ENUM('facebook', 'instagram', 'youtube', 'whatsapp');
  CREATE TYPE "payload"."enum_schedule_activities_group" AS ENUM('vjeronauk', 'zborovi', 'zajednice');
  CREATE TABLE "payload"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "payload"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "payload"."enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"enable_a_p_i_key" boolean,
  	"api_key" varchar,
  	"api_key_index" varchar,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."media_images" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT 'images',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "payload"."media_images_locales" (
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."media_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT 'videos',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "payload"."media_videos_locales" (
  	"title" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."news_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "payload"."news" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"published_at" timestamp(3) with time zone,
  	"category_id" integer,
  	"featured" boolean DEFAULT false,
  	"cover_image_id" integer,
  	"author" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_news_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."news_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_news_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_news_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_category_id" integer,
  	"version_featured" boolean DEFAULT false,
  	"version_cover_image_id" integer,
  	"version_author" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__news_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "payload"."enum__news_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_news_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."news_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."news_categories_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."useful_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"group" "payload"."enum_useful_links_group" DEFAULT 'crkva',
  	"featured_on_home" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."useful_links_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_images_id" integer,
  	"media_videos_id" integer,
  	"news_id" integer,
  	"news_categories_id" integer,
  	"useful_links_id" integer
  );
  
  CREATE TABLE "payload"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."settings_navigation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings_navigation_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings_footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings_footer_columns_links_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings_footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."settings_footer_columns_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "payload"."enum_settings_social_platform" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"header_cta_href" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."settings_locales" (
  	"site_name" varchar NOT NULL,
  	"short_name" varchar,
  	"tagline" varchar,
  	"diocese" varchar DEFAULT 'Splitsko-makarska nadbiskupija',
  	"header_cta_label" varchar,
  	"footer_intro" varchar,
  	"copyright" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_masses" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlight" boolean DEFAULT true
  );
  
  CREATE TABLE "payload"."schedule_masses_locales" (
  	"day" varchar NOT NULL,
  	"times" varchar NOT NULL,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_confessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlight" boolean DEFAULT true
  );
  
  CREATE TABLE "payload"."schedule_confessions_locales" (
  	"day" varchar NOT NULL,
  	"times" varchar NOT NULL,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_devotions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_devotions_locales" (
  	"title" varchar NOT NULL,
  	"day" varchar,
  	"times" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_special_schedule_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_special_schedule_entries_locales" (
  	"day" varchar NOT NULL,
  	"times" varchar NOT NULL,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_special_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"active" boolean DEFAULT true
  );
  
  CREATE TABLE "payload"."schedule_special_schedule_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"group" "payload"."enum_schedule_activities_group" DEFAULT 'vjeronauk' NOT NULL,
  	"active" boolean DEFAULT true
  );
  
  CREATE TABLE "payload"."schedule_activities_locales" (
  	"title" varchar NOT NULL,
  	"day" varchar,
  	"times" varchar,
  	"place" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_office_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_office_hours_locales" (
  	"day" varchar NOT NULL,
  	"hours" varchar NOT NULL,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_office_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_office_notes_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."schedule" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."schedule_locales" (
  	"masses_note" varchar,
  	"confessions_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."home_page_office_section_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar
  );
  
  CREATE TABLE "payload"."home_page_office_section_cards_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"hero_primary_cta_href" varchar,
  	"hero_secondary_cta_href" varchar,
  	"hero_show_schedule" boolean DEFAULT true,
  	"news_section_count" numeric DEFAULT 3,
  	"quote_enabled" boolean DEFAULT true,
  	"quote_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."home_page_locales" (
  	"hero_eyebrow" varchar,
  	"hero_title" varchar NOT NULL,
  	"hero_subtitle" varchar,
  	"hero_primary_cta_label" varchar,
  	"hero_secondary_cta_label" varchar,
  	"hero_masses_title" varchar DEFAULT 'Svete mise',
  	"hero_confessions_title" varchar DEFAULT 'Ispovijed',
  	"office_section_eyebrow" varchar,
  	"office_section_title" varchar,
  	"office_section_intro" varchar,
  	"news_section_eyebrow" varchar,
  	"news_section_title" varchar,
  	"news_section_intro" varchar,
  	"news_section_cta_label" varchar DEFAULT 'Sve vijesti',
  	"quote_text" varchar,
  	"quote_source" varchar,
  	"links_section_eyebrow" varchar,
  	"links_section_title" varchar,
  	"links_section_intro" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."schedule_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."schedule_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"intro" varchar,
  	"liturgy_eyebrow" varchar,
  	"liturgy_title" varchar,
  	"liturgy_intro" varchar,
  	"groups_vjeronauk_title" varchar,
  	"groups_vjeronauk_intro" varchar,
  	"groups_zborovi_title" varchar,
  	"groups_zborovi_intro" varchar,
  	"groups_zajednice_title" varchar,
  	"groups_zajednice_intro" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."news_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"per_page" numeric DEFAULT 9,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."news_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"intro" varchar,
  	"empty_message" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"parish_image_id" integer,
  	"church_image_id" integer,
  	"patron_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."about_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"intro" varchar,
  	"parish_title" varchar,
  	"parish_body" jsonb,
  	"church_title" varchar,
  	"church_body" jsonb,
  	"patron_title" varchar,
  	"patron_feast_day" varchar,
  	"patron_body" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."contact_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"contact_street" varchar NOT NULL,
  	"contact_postal_code" varchar NOT NULL,
  	"contact_city" varchar NOT NULL,
  	"contact_phone" varchar,
  	"contact_mobile" varchar,
  	"contact_email" varchar,
  	"contact_iban" varchar,
  	"contact_oib" varchar,
  	"map_embed_url" varchar,
  	"map_directions_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."contact_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"intro" varchar,
  	"contact_parish_office_name" varchar DEFAULT 'Župni ured',
  	"contact_country" varchar DEFAULT 'Hrvatska',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."privacy_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."privacy_page_locales" (
  	"eyebrow" varchar,
  	"title" varchar NOT NULL,
  	"intro" varchar,
  	"body" jsonb,
  	"updated_at_label" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."media_images_locales" ADD CONSTRAINT "media_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."media_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."media_videos_locales" ADD CONSTRAINT "media_videos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."media_videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."news_gallery" ADD CONSTRAINT "news_gallery_image_id_media_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."news_gallery" ADD CONSTRAINT "news_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."news" ADD CONSTRAINT "news_category_id_news_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "payload"."news_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."news" ADD CONSTRAINT "news_cover_image_id_media_images_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."news_locales" ADD CONSTRAINT "news_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_news_v_version_gallery" ADD CONSTRAINT "_news_v_version_gallery_image_id_media_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_news_v_version_gallery" ADD CONSTRAINT "_news_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_news_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_news_v" ADD CONSTRAINT "_news_v_parent_id_news_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."news"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_news_v" ADD CONSTRAINT "_news_v_version_category_id_news_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "payload"."news_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_news_v" ADD CONSTRAINT "_news_v_version_cover_image_id_media_images_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_news_v_locales" ADD CONSTRAINT "_news_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_news_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."news_categories_locales" ADD CONSTRAINT "news_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."news_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."useful_links_locales" ADD CONSTRAINT "useful_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."useful_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_images_fk" FOREIGN KEY ("media_images_id") REFERENCES "payload"."media_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_videos_fk" FOREIGN KEY ("media_videos_id") REFERENCES "payload"."media_videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "payload"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_categories_fk" FOREIGN KEY ("news_categories_id") REFERENCES "payload"."news_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_useful_links_fk" FOREIGN KEY ("useful_links_id") REFERENCES "payload"."useful_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_navigation" ADD CONSTRAINT "settings_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_navigation_locales" ADD CONSTRAINT "settings_navigation_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_footer_columns_links" ADD CONSTRAINT "settings_footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_footer_columns_links_locales" ADD CONSTRAINT "settings_footer_columns_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings_footer_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_footer_columns" ADD CONSTRAINT "settings_footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_footer_columns_locales" ADD CONSTRAINT "settings_footer_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings_social" ADD CONSTRAINT "settings_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."settings" ADD CONSTRAINT "settings_logo_id_media_images_id_fk" FOREIGN KEY ("logo_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."settings_locales" ADD CONSTRAINT "settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_masses" ADD CONSTRAINT "schedule_masses_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_masses_locales" ADD CONSTRAINT "schedule_masses_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_masses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_confessions" ADD CONSTRAINT "schedule_confessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_confessions_locales" ADD CONSTRAINT "schedule_confessions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_confessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_devotions" ADD CONSTRAINT "schedule_devotions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_devotions_locales" ADD CONSTRAINT "schedule_devotions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_devotions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_special_schedule_entries" ADD CONSTRAINT "schedule_special_schedule_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_special_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_special_schedule_entries_locales" ADD CONSTRAINT "schedule_special_schedule_entries_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_special_schedule_entries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_special_schedule" ADD CONSTRAINT "schedule_special_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_special_schedule_locales" ADD CONSTRAINT "schedule_special_schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_special_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_activities" ADD CONSTRAINT "schedule_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_activities_locales" ADD CONSTRAINT "schedule_activities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_office_hours" ADD CONSTRAINT "schedule_office_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_office_hours_locales" ADD CONSTRAINT "schedule_office_hours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_office_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_office_notes" ADD CONSTRAINT "schedule_office_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_office_notes_locales" ADD CONSTRAINT "schedule_office_notes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_office_notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_locales" ADD CONSTRAINT "schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."home_page_office_section_cards" ADD CONSTRAINT "home_page_office_section_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."home_page_office_section_cards_locales" ADD CONSTRAINT "home_page_office_section_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page_office_section_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_hero_image_id_media_images_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."home_page" ADD CONSTRAINT "home_page_quote_image_id_media_images_id_fk" FOREIGN KEY ("quote_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."home_page_locales" ADD CONSTRAINT "home_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."schedule_page" ADD CONSTRAINT "schedule_page_hero_image_id_media_images_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."schedule_page_locales" ADD CONSTRAINT "schedule_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."schedule_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."news_page" ADD CONSTRAINT "news_page_hero_image_id_media_images_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."news_page_locales" ADD CONSTRAINT "news_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."news_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_hero_image_id_media_images_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_parish_image_id_media_images_id_fk" FOREIGN KEY ("parish_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_church_image_id_media_images_id_fk" FOREIGN KEY ("church_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."about_page" ADD CONSTRAINT "about_page_patron_image_id_media_images_id_fk" FOREIGN KEY ("patron_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."about_page_locales" ADD CONSTRAINT "about_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."contact_page" ADD CONSTRAINT "contact_page_hero_image_id_media_images_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media_images"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."contact_page_locales" ADD CONSTRAINT "contact_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."privacy_page_locales" ADD CONSTRAINT "privacy_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."privacy_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "payload"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "payload"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "payload"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "payload"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "payload"."users" USING btree ("email");
  CREATE INDEX "media_images_updated_at_idx" ON "payload"."media_images" USING btree ("updated_at");
  CREATE INDEX "media_images_created_at_idx" ON "payload"."media_images" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_images_filename_idx" ON "payload"."media_images" USING btree ("filename");
  CREATE UNIQUE INDEX "media_images_locales_locale_parent_id_unique" ON "payload"."media_images_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_images_locales_parent_id_idx" ON "payload"."media_images_locales" USING btree ("_parent_id");
  CREATE INDEX "media_videos_updated_at_idx" ON "payload"."media_videos" USING btree ("updated_at");
  CREATE INDEX "media_videos_created_at_idx" ON "payload"."media_videos" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_videos_filename_idx" ON "payload"."media_videos" USING btree ("filename");
  CREATE UNIQUE INDEX "media_videos_locales_locale_parent_id_unique" ON "payload"."media_videos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_videos_locales_parent_id_idx" ON "payload"."media_videos_locales" USING btree ("_parent_id");
  CREATE INDEX "news_gallery_order_idx" ON "payload"."news_gallery" USING btree ("_order");
  CREATE INDEX "news_gallery_parent_id_idx" ON "payload"."news_gallery" USING btree ("_parent_id");
  CREATE INDEX "news_gallery_image_idx" ON "payload"."news_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "news_slug_idx" ON "payload"."news" USING btree ("slug");
  CREATE INDEX "news_category_idx" ON "payload"."news" USING btree ("category_id");
  CREATE INDEX "news_cover_image_idx" ON "payload"."news" USING btree ("cover_image_id");
  CREATE INDEX "news_updated_at_idx" ON "payload"."news" USING btree ("updated_at");
  CREATE INDEX "news_created_at_idx" ON "payload"."news" USING btree ("created_at");
  CREATE INDEX "news__status_idx" ON "payload"."news" USING btree ("_status");
  CREATE UNIQUE INDEX "news_locales_locale_parent_id_unique" ON "payload"."news_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "news_locales_parent_id_idx" ON "payload"."news_locales" USING btree ("_parent_id");
  CREATE INDEX "_news_v_version_gallery_order_idx" ON "payload"."_news_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_news_v_version_gallery_parent_id_idx" ON "payload"."_news_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_news_v_version_gallery_image_idx" ON "payload"."_news_v_version_gallery" USING btree ("image_id");
  CREATE INDEX "_news_v_parent_idx" ON "payload"."_news_v" USING btree ("parent_id");
  CREATE INDEX "_news_v_version_version_slug_idx" ON "payload"."_news_v" USING btree ("version_slug");
  CREATE INDEX "_news_v_version_version_category_idx" ON "payload"."_news_v" USING btree ("version_category_id");
  CREATE INDEX "_news_v_version_version_cover_image_idx" ON "payload"."_news_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_news_v_version_version_updated_at_idx" ON "payload"."_news_v" USING btree ("version_updated_at");
  CREATE INDEX "_news_v_version_version_created_at_idx" ON "payload"."_news_v" USING btree ("version_created_at");
  CREATE INDEX "_news_v_version_version__status_idx" ON "payload"."_news_v" USING btree ("version__status");
  CREATE INDEX "_news_v_created_at_idx" ON "payload"."_news_v" USING btree ("created_at");
  CREATE INDEX "_news_v_updated_at_idx" ON "payload"."_news_v" USING btree ("updated_at");
  CREATE INDEX "_news_v_snapshot_idx" ON "payload"."_news_v" USING btree ("snapshot");
  CREATE INDEX "_news_v_published_locale_idx" ON "payload"."_news_v" USING btree ("published_locale");
  CREATE INDEX "_news_v_latest_idx" ON "payload"."_news_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_news_v_locales_locale_parent_id_unique" ON "payload"."_news_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_news_v_locales_parent_id_idx" ON "payload"."_news_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "news_categories_slug_idx" ON "payload"."news_categories" USING btree ("slug");
  CREATE INDEX "news_categories_updated_at_idx" ON "payload"."news_categories" USING btree ("updated_at");
  CREATE INDEX "news_categories_created_at_idx" ON "payload"."news_categories" USING btree ("created_at");
  CREATE UNIQUE INDEX "news_categories_locales_locale_parent_id_unique" ON "payload"."news_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "news_categories_locales_parent_id_idx" ON "payload"."news_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "useful_links_updated_at_idx" ON "payload"."useful_links" USING btree ("updated_at");
  CREATE INDEX "useful_links_created_at_idx" ON "payload"."useful_links" USING btree ("created_at");
  CREATE UNIQUE INDEX "useful_links_locales_locale_parent_id_unique" ON "payload"."useful_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "useful_links_locales_parent_id_idx" ON "payload"."useful_links_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_images_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("media_images_id");
  CREATE INDEX "payload_locked_documents_rels_media_videos_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("media_videos_id");
  CREATE INDEX "payload_locked_documents_rels_news_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("news_id");
  CREATE INDEX "payload_locked_documents_rels_news_categories_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("news_categories_id");
  CREATE INDEX "payload_locked_documents_rels_useful_links_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("useful_links_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "settings_navigation_order_idx" ON "payload"."settings_navigation" USING btree ("_order");
  CREATE INDEX "settings_navigation_parent_id_idx" ON "payload"."settings_navigation" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "settings_navigation_locales_locale_parent_id_unique" ON "payload"."settings_navigation_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "settings_navigation_locales_parent_id_idx" ON "payload"."settings_navigation_locales" USING btree ("_parent_id");
  CREATE INDEX "settings_footer_columns_links_order_idx" ON "payload"."settings_footer_columns_links" USING btree ("_order");
  CREATE INDEX "settings_footer_columns_links_parent_id_idx" ON "payload"."settings_footer_columns_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "settings_footer_columns_links_locales_locale_parent_id_uniqu" ON "payload"."settings_footer_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "settings_footer_columns_links_locales_parent_id_idx" ON "payload"."settings_footer_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "settings_footer_columns_order_idx" ON "payload"."settings_footer_columns" USING btree ("_order");
  CREATE INDEX "settings_footer_columns_parent_id_idx" ON "payload"."settings_footer_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "settings_footer_columns_locales_locale_parent_id_unique" ON "payload"."settings_footer_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "settings_footer_columns_locales_parent_id_idx" ON "payload"."settings_footer_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "settings_social_order_idx" ON "payload"."settings_social" USING btree ("_order");
  CREATE INDEX "settings_social_parent_id_idx" ON "payload"."settings_social" USING btree ("_parent_id");
  CREATE INDEX "settings_logo_idx" ON "payload"."settings" USING btree ("logo_id");
  CREATE UNIQUE INDEX "settings_locales_locale_parent_id_unique" ON "payload"."settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "settings_locales_parent_id_idx" ON "payload"."settings_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_masses_order_idx" ON "payload"."schedule_masses" USING btree ("_order");
  CREATE INDEX "schedule_masses_parent_id_idx" ON "payload"."schedule_masses" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_masses_locales_locale_parent_id_unique" ON "payload"."schedule_masses_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_masses_locales_parent_id_idx" ON "payload"."schedule_masses_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_confessions_order_idx" ON "payload"."schedule_confessions" USING btree ("_order");
  CREATE INDEX "schedule_confessions_parent_id_idx" ON "payload"."schedule_confessions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_confessions_locales_locale_parent_id_unique" ON "payload"."schedule_confessions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_confessions_locales_parent_id_idx" ON "payload"."schedule_confessions_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_devotions_order_idx" ON "payload"."schedule_devotions" USING btree ("_order");
  CREATE INDEX "schedule_devotions_parent_id_idx" ON "payload"."schedule_devotions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_devotions_locales_locale_parent_id_unique" ON "payload"."schedule_devotions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_devotions_locales_parent_id_idx" ON "payload"."schedule_devotions_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_special_schedule_entries_order_idx" ON "payload"."schedule_special_schedule_entries" USING btree ("_order");
  CREATE INDEX "schedule_special_schedule_entries_parent_id_idx" ON "payload"."schedule_special_schedule_entries" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_special_schedule_entries_locales_locale_parent_id_u" ON "payload"."schedule_special_schedule_entries_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_special_schedule_entries_locales_parent_id_idx" ON "payload"."schedule_special_schedule_entries_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_special_schedule_order_idx" ON "payload"."schedule_special_schedule" USING btree ("_order");
  CREATE INDEX "schedule_special_schedule_parent_id_idx" ON "payload"."schedule_special_schedule" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_special_schedule_locales_locale_parent_id_unique" ON "payload"."schedule_special_schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_special_schedule_locales_parent_id_idx" ON "payload"."schedule_special_schedule_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_activities_order_idx" ON "payload"."schedule_activities" USING btree ("_order");
  CREATE INDEX "schedule_activities_parent_id_idx" ON "payload"."schedule_activities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_activities_locales_locale_parent_id_unique" ON "payload"."schedule_activities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_activities_locales_parent_id_idx" ON "payload"."schedule_activities_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_office_hours_order_idx" ON "payload"."schedule_office_hours" USING btree ("_order");
  CREATE INDEX "schedule_office_hours_parent_id_idx" ON "payload"."schedule_office_hours" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_office_hours_locales_locale_parent_id_unique" ON "payload"."schedule_office_hours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_office_hours_locales_parent_id_idx" ON "payload"."schedule_office_hours_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_office_notes_order_idx" ON "payload"."schedule_office_notes" USING btree ("_order");
  CREATE INDEX "schedule_office_notes_parent_id_idx" ON "payload"."schedule_office_notes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_office_notes_locales_locale_parent_id_unique" ON "payload"."schedule_office_notes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_office_notes_locales_parent_id_idx" ON "payload"."schedule_office_notes_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "schedule_locales_locale_parent_id_unique" ON "payload"."schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_locales_parent_id_idx" ON "payload"."schedule_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_office_section_cards_order_idx" ON "payload"."home_page_office_section_cards" USING btree ("_order");
  CREATE INDEX "home_page_office_section_cards_parent_id_idx" ON "payload"."home_page_office_section_cards" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "home_page_office_section_cards_locales_locale_parent_id_uniq" ON "payload"."home_page_office_section_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_office_section_cards_locales_parent_id_idx" ON "payload"."home_page_office_section_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_hero_hero_image_idx" ON "payload"."home_page" USING btree ("hero_image_id");
  CREATE INDEX "home_page_quote_quote_image_idx" ON "payload"."home_page" USING btree ("quote_image_id");
  CREATE UNIQUE INDEX "home_page_locales_locale_parent_id_unique" ON "payload"."home_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_locales_parent_id_idx" ON "payload"."home_page_locales" USING btree ("_parent_id");
  CREATE INDEX "schedule_page_hero_image_idx" ON "payload"."schedule_page" USING btree ("hero_image_id");
  CREATE UNIQUE INDEX "schedule_page_locales_locale_parent_id_unique" ON "payload"."schedule_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "schedule_page_locales_parent_id_idx" ON "payload"."schedule_page_locales" USING btree ("_parent_id");
  CREATE INDEX "news_page_hero_image_idx" ON "payload"."news_page" USING btree ("hero_image_id");
  CREATE UNIQUE INDEX "news_page_locales_locale_parent_id_unique" ON "payload"."news_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "news_page_locales_parent_id_idx" ON "payload"."news_page_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_hero_image_idx" ON "payload"."about_page" USING btree ("hero_image_id");
  CREATE INDEX "about_page_parish_parish_image_idx" ON "payload"."about_page" USING btree ("parish_image_id");
  CREATE INDEX "about_page_church_church_image_idx" ON "payload"."about_page" USING btree ("church_image_id");
  CREATE INDEX "about_page_patron_patron_image_idx" ON "payload"."about_page" USING btree ("patron_image_id");
  CREATE UNIQUE INDEX "about_page_locales_locale_parent_id_unique" ON "payload"."about_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_page_locales_parent_id_idx" ON "payload"."about_page_locales" USING btree ("_parent_id");
  CREATE INDEX "contact_page_hero_image_idx" ON "payload"."contact_page" USING btree ("hero_image_id");
  CREATE UNIQUE INDEX "contact_page_locales_locale_parent_id_unique" ON "payload"."contact_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "contact_page_locales_parent_id_idx" ON "payload"."contact_page_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "privacy_page_locales_locale_parent_id_unique" ON "payload"."privacy_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "privacy_page_locales_parent_id_idx" ON "payload"."privacy_page_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."users_sessions" CASCADE;
  DROP TABLE "payload"."users" CASCADE;
  DROP TABLE "payload"."media_images" CASCADE;
  DROP TABLE "payload"."media_images_locales" CASCADE;
  DROP TABLE "payload"."media_videos" CASCADE;
  DROP TABLE "payload"."media_videos_locales" CASCADE;
  DROP TABLE "payload"."news_gallery" CASCADE;
  DROP TABLE "payload"."news" CASCADE;
  DROP TABLE "payload"."news_locales" CASCADE;
  DROP TABLE "payload"."_news_v_version_gallery" CASCADE;
  DROP TABLE "payload"."_news_v" CASCADE;
  DROP TABLE "payload"."_news_v_locales" CASCADE;
  DROP TABLE "payload"."news_categories" CASCADE;
  DROP TABLE "payload"."news_categories_locales" CASCADE;
  DROP TABLE "payload"."useful_links" CASCADE;
  DROP TABLE "payload"."useful_links_locales" CASCADE;
  DROP TABLE "payload"."payload_kv" CASCADE;
  DROP TABLE "payload"."payload_locked_documents" CASCADE;
  DROP TABLE "payload"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload"."payload_preferences" CASCADE;
  DROP TABLE "payload"."payload_preferences_rels" CASCADE;
  DROP TABLE "payload"."payload_migrations" CASCADE;
  DROP TABLE "payload"."settings_navigation" CASCADE;
  DROP TABLE "payload"."settings_navigation_locales" CASCADE;
  DROP TABLE "payload"."settings_footer_columns_links" CASCADE;
  DROP TABLE "payload"."settings_footer_columns_links_locales" CASCADE;
  DROP TABLE "payload"."settings_footer_columns" CASCADE;
  DROP TABLE "payload"."settings_footer_columns_locales" CASCADE;
  DROP TABLE "payload"."settings_social" CASCADE;
  DROP TABLE "payload"."settings" CASCADE;
  DROP TABLE "payload"."settings_locales" CASCADE;
  DROP TABLE "payload"."schedule_masses" CASCADE;
  DROP TABLE "payload"."schedule_masses_locales" CASCADE;
  DROP TABLE "payload"."schedule_confessions" CASCADE;
  DROP TABLE "payload"."schedule_confessions_locales" CASCADE;
  DROP TABLE "payload"."schedule_devotions" CASCADE;
  DROP TABLE "payload"."schedule_devotions_locales" CASCADE;
  DROP TABLE "payload"."schedule_special_schedule_entries" CASCADE;
  DROP TABLE "payload"."schedule_special_schedule_entries_locales" CASCADE;
  DROP TABLE "payload"."schedule_special_schedule" CASCADE;
  DROP TABLE "payload"."schedule_special_schedule_locales" CASCADE;
  DROP TABLE "payload"."schedule_activities" CASCADE;
  DROP TABLE "payload"."schedule_activities_locales" CASCADE;
  DROP TABLE "payload"."schedule_office_hours" CASCADE;
  DROP TABLE "payload"."schedule_office_hours_locales" CASCADE;
  DROP TABLE "payload"."schedule_office_notes" CASCADE;
  DROP TABLE "payload"."schedule_office_notes_locales" CASCADE;
  DROP TABLE "payload"."schedule" CASCADE;
  DROP TABLE "payload"."schedule_locales" CASCADE;
  DROP TABLE "payload"."home_page_office_section_cards" CASCADE;
  DROP TABLE "payload"."home_page_office_section_cards_locales" CASCADE;
  DROP TABLE "payload"."home_page" CASCADE;
  DROP TABLE "payload"."home_page_locales" CASCADE;
  DROP TABLE "payload"."schedule_page" CASCADE;
  DROP TABLE "payload"."schedule_page_locales" CASCADE;
  DROP TABLE "payload"."news_page" CASCADE;
  DROP TABLE "payload"."news_page_locales" CASCADE;
  DROP TABLE "payload"."about_page" CASCADE;
  DROP TABLE "payload"."about_page_locales" CASCADE;
  DROP TABLE "payload"."contact_page" CASCADE;
  DROP TABLE "payload"."contact_page_locales" CASCADE;
  DROP TABLE "payload"."privacy_page" CASCADE;
  DROP TABLE "payload"."privacy_page_locales" CASCADE;
  DROP TYPE "payload"."_locales";
  DROP TYPE "payload"."enum_users_role";
  DROP TYPE "payload"."enum_news_status";
  DROP TYPE "payload"."enum__news_v_version_status";
  DROP TYPE "payload"."enum__news_v_published_locale";
  DROP TYPE "payload"."enum_useful_links_group";
  DROP TYPE "payload"."enum_settings_social_platform";
  DROP TYPE "payload"."enum_schedule_activities_group";`)
}
