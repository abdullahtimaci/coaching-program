CREATE TABLE "coach_growth" (
	"coach_user_id" text PRIMARY KEY NOT NULL,
	"headline" text DEFAULT '' NOT NULL,
	"niche" text DEFAULT '' NOT NULL,
	"story" text DEFAULT '' NOT NULL,
	"packages" jsonb NOT NULL,
	"playbook_done" integer[] DEFAULT '{}' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
