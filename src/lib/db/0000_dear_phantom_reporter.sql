CREATE TABLE "cards" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"type_line" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cards_id_unique" UNIQUE("id")
);
--> statement-breakpoint
CREATE TABLE "sets" (
	"id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"set_type" text NOT NULL,
	CONSTRAINT "sets_id_unique" UNIQUE("id"),
	CONSTRAINT "sets_name_unique" UNIQUE("name"),
	CONSTRAINT "sets_code_unique" UNIQUE("code")
);
