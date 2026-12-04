CREATE TABLE "couple_agreements" (
	"couple_id" uuid PRIMARY KEY NOT NULL,
	"top5_a" text[] DEFAULT '{}' NOT NULL,
	"top5_b" text[] DEFAULT '{}' NOT NULL,
	"drit_a" text[] DEFAULT '{}' NOT NULL,
	"drit_b" text[] DEFAULT '{}' NOT NULL,
	"rencya" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "couple_checkins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"couple_id" uuid NOT NULL,
	"month" text NOT NULL,
	"author_user_id" text NOT NULL,
	"ratings" integer[] NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "couple_lessons_done" (
	"couple_id" uuid NOT NULL,
	"lesson" integer NOT NULL,
	"done_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "couple_reflections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"couple_id" uuid NOT NULL,
	"lesson" integer NOT NULL,
	"author_user_id" text NOT NULL,
	"text" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "couples" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coach_user_id" text NOT NULL,
	"partner_a_client_id" uuid NOT NULL,
	"partner_b_client_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "couples_partner_a_client_id_unique" UNIQUE("partner_a_client_id"),
	CONSTRAINT "couples_partner_b_client_id_unique" UNIQUE("partner_b_client_id")
);
--> statement-breakpoint
ALTER TABLE "couple_agreements" ADD CONSTRAINT "couple_agreements_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_checkins" ADD CONSTRAINT "couple_checkins_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_lessons_done" ADD CONSTRAINT "couple_lessons_done_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_reflections" ADD CONSTRAINT "couple_reflections_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couples" ADD CONSTRAINT "couples_partner_a_client_id_clients_id_fk" FOREIGN KEY ("partner_a_client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couples" ADD CONSTRAINT "couples_partner_b_client_id_clients_id_fk" FOREIGN KEY ("partner_b_client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "couple_checkins_uq" ON "couple_checkins" USING btree ("couple_id","month","author_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "couple_lessons_done_uq" ON "couple_lessons_done" USING btree ("couple_id","lesson");--> statement-breakpoint
CREATE UNIQUE INDEX "couple_reflections_uq" ON "couple_reflections" USING btree ("couple_id","lesson","author_user_id");