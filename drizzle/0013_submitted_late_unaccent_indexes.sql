-- Accent-insensitive search (classes, curriculums) calls unaccent(). Indexes may already exist on
-- databases that were migrated from tutor/prisma.
CREATE EXTENSION IF NOT EXISTS unaccent;--> statement-breakpoint
ALTER TABLE "exercises" ADD COLUMN IF NOT EXISTS "submitted_late" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "class_students_student_id_idx" ON "class_students" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "classes_tutor_id_idx" ON "classes" USING btree ("tutor_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "exercises_tutor_id_idx" ON "exercises" USING btree ("tutor_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "exercises_student_id_idx" ON "exercises" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "exercises_issue_urls_idx" ON "exercises" USING gin ("issue_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "exercises_exercise_urls_idx" ON "exercises" USING gin ("exercise_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "exercises_answer_key_urls_idx" ON "exercises" USING gin ("answer_key_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lessons_theory_urls_idx" ON "lessons" USING gin ("theory_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lessons_exercise_urls_idx" ON "lessons" USING gin ("exercise_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notifications_user_id_created_at_idx" ON "notifications" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notifications_sender_id_idx" ON "notifications" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "schedules_class_id_idx" ON "schedules" USING btree ("class_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "class_sessions_class_id_idx" ON "class_sessions" USING btree ("class_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "class_sessions_theory_urls_idx" ON "class_sessions" USING gin ("theory_urls" jsonb_path_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "class_sessions_exercise_urls_idx" ON "class_sessions" USING gin ("exercise_urls" jsonb_path_ops);