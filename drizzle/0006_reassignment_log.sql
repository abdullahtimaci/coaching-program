CREATE TABLE "reassignment_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"client_name" text NOT NULL,
	"admin_user_id" text NOT NULL,
	"from_coach_user_id" text NOT NULL,
	"to_coach_user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "reassignment_log_created_idx" ON "reassignment_log" USING btree ("created_at");