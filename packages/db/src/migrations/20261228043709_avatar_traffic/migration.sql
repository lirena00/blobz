CREATE TABLE "avatar_traffic" (
	"origin" text PRIMARY KEY,
	"requests" bigint DEFAULT 0 NOT NULL,
	"blocked_requests" bigint DEFAULT 0 NOT NULL,
	"blocked" boolean DEFAULT false NOT NULL,
	"last_seen" timestamp with time zone DEFAULT now() NOT NULL
);
