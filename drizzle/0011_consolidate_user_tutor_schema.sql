ALTER TYPE "public"."exercise_status" ADD VALUE 'ASSIGNED' BEFORE 'SUBMITTED';--> statement-breakpoint
CREATE TABLE "tutor_payment_settings" (
	"tutor_id" uuid PRIMARY KEY NOT NULL,
	"bank_name" varchar(100) DEFAULT '' NOT NULL,
	"account_holder" varchar(255) DEFAULT '' NOT NULL,
	"account_number" varchar(30) DEFAULT '' NOT NULL,
	"branch" varchar(255) DEFAULT '' NOT NULL,
	"auto_payment_reminder" boolean DEFAULT true NOT NULL,
	"electronic_receipt" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp (6) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tutor_settings" (
	"tutor_id" uuid PRIMARY KEY NOT NULL,
	"session_duration_minutes" integer DEFAULT 90 NOT NULL,
	"default_fee" numeric(14, 2) DEFAULT '250000' NOT NULL,
	"timezone" varchar(64) DEFAULT 'hanoi' NOT NULL,
	"work_hours_start" varchar(5) DEFAULT '08:00' NOT NULL,
	"work_hours_end" varchar(5) DEFAULT '21:00' NOT NULL,
	"remind_students" boolean DEFAULT true NOT NULL,
	"allow_online_booking" boolean DEFAULT true NOT NULL,
	"auto_invoice_monthly" boolean DEFAULT false NOT NULL,
	"break_between_sessions" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp (6) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "test_fixtures" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "test_runs" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "test_scenarios" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "test_fixtures" CASCADE;--> statement-breakpoint
DROP TABLE "test_runs" CASCADE;--> statement-breakpoint
DROP TABLE "test_scenarios" CASCADE;--> statement-breakpoint
ALTER TABLE "curriculums" ALTER COLUMN "code" SET DATA TYPE varchar(10);--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN "answer_key_urls" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "tutor_payment_settings" ADD CONSTRAINT "tutor_payment_settings_tutor_id_users_id_fk" FOREIGN KEY ("tutor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_settings" ADD CONSTRAINT "tutor_settings_tutor_id_users_id_fk" FOREIGN KEY ("tutor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "exercises_session_id_student_id_key" ON "exercises" USING btree ("session_id","student_id");--> statement-breakpoint
DROP TYPE "public"."test_auth_profile";--> statement-breakpoint
DROP TYPE "public"."test_scenario_category";