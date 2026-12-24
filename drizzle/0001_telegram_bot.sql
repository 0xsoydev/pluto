ALTER TABLE "drop" ADD COLUMN "telegram_message_id" integer;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "telegram_id" text;--> statement-breakpoint
ALTER TABLE "drop" ADD CONSTRAINT "drop_streamId_telegramMessageId_unique" UNIQUE("stream_id","telegram_message_id");--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_telegram_id_unique" UNIQUE("telegram_id");