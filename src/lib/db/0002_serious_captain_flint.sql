ALTER TABLE "cards" ALTER COLUMN "type_line" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD COLUMN "oracle_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD COLUMN "set_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_set_id_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."sets"("id") ON DELETE no action ON UPDATE no action;