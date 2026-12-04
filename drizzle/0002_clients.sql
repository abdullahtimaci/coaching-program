CREATE TYPE "public"."client_identity" AS ENUM('Ready', 'Believer');--> statement-breakpoint
CREATE TYPE "public"."client_stage" AS ENUM('Single', 'Dating', 'Couple');--> statement-breakpoint
CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coach_user_id" text NOT NULL,
	"client_user_id" text,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"stage" "client_stage" DEFAULT 'Single' NOT NULL,
	"current_lesson" integer DEFAULT 1 NOT NULL,
	"identity" "client_identity" DEFAULT 'Ready' NOT NULL,
	"note" text,
	"invitation_id" text,
	"invited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"joined_at" timestamp with time zone,
	CONSTRAINT "clients_client_user_id_unique" UNIQUE("client_user_id"),
	CONSTRAINT "clients_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE INDEX "clients_coach_idx" ON "clients" USING btree ("coach_user_id");