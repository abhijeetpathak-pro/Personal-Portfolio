CREATE TABLE IF NOT EXISTS `call_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`callId` int NOT NULL,
	`type` varchar(32) NOT NULL,
	`actor` enum('visitor','owner') NOT NULL,
	`detail` text,
	`at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `call_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `calls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(40) NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`company` varchar(160) NOT NULL DEFAULT '',
	`hiringFor` varchar(160) NOT NULL DEFAULT '',
	`note` text,
	`slotStart` timestamp NOT NULL,
	`proposedStart` timestamp,
	`status` enum('requested','confirmed','proposed','declined','cancelled') NOT NULL DEFAULT 'requested',
	`meetingLink` varchar(500),
	`ownerMessage` text,
	`visitorTimeZone` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `calls_id` PRIMARY KEY(`id`),
	CONSTRAINT `calls_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `profile` (
	`id` int AUTO_INCREMENT NOT NULL,
	`status` enum('open','freelance','closed') NOT NULL DEFAULT 'open',
	`statusNote` varchar(200) NOT NULL DEFAULT '',
	`cvUrl` varchar(500) NOT NULL,
	`cvFileName` varchar(200) NOT NULL,
	`cvUpdatedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profile_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(160) NOT NULL,
	`tabLabel` varchar(40) NOT NULL,
	`type` varchar(40) NOT NULL,
	`client` varchar(120) NOT NULL DEFAULT '',
	`year` int NOT NULL,
	`role` varchar(160) NOT NULL DEFAULT '',
	`summary` text NOT NULL,
	`background` text NOT NULL,
	`roleDetail` text NOT NULL,
	`changes` json NOT NULL,
	`process` json NOT NULL,
	`results` json NOT NULL,
	`stack` json NOT NULL,
	`coverImage` varchar(500) NOT NULL,
	`repoUrl` varchar(500) NOT NULL DEFAULT '',
	`liveUrl` varchar(500) NOT NULL DEFAULT '',
	`featured` boolean NOT NULL DEFAULT false,
	`visible` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `projects_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `site_meta` (
	`key` varchar(64) NOT NULL,
	`value` text NOT NULL,
	CONSTRAINT `site_meta_key` PRIMARY KEY(`key`)
);
