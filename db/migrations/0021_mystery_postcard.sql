CREATE TABLE "games" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" text NOT NULL,
	"day" date NOT NULL,
	"name" text NOT NULL,
	"deck" jsonb NOT NULL,
	"step" integer DEFAULT 0 NOT NULL,
	"cleared" integer DEFAULT 0 NOT NULL,
	"lives" integer DEFAULT 3 NOT NULL,
	"stamps" text[] DEFAULT '{}'::text[] NOT NULL,
	"phone" text,
	"coupon_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "games_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
ALTER TABLE "games" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "games_player_day_idx" ON "games" USING btree ("player_id","day");