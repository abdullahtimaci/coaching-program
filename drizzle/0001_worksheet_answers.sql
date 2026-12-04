CREATE TYPE "public"."worksheet_status" AS ENUM('todo', 'active', 'done');--> statement-breakpoint
CREATE TABLE "worksheet_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" text NOT NULL,
	"tool_id" text NOT NULL,
	"answers" jsonb NOT NULL,
	"status" "worksheet_status" NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "worksheet_answers_user_tool" ON "worksheet_answers" USING btree ("clerk_user_id","tool_id");