CREATE TABLE `projectColors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`hex` varchar(7) NOT NULL,
	`label` varchar(80),
	`position` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `projectColors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text,
	`template` varchar(32) NOT NULL DEFAULT 'login',
	`primaryColor` varchar(7) NOT NULL DEFAULT '#7257FF',
	`paletteJson` text NOT NULL,
	`elementsJson` text NOT NULL,
	`isPublic` tinyint NOT NULL DEFAULT 0,
	`shareToken` varchar(48),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `projects_shareToken_unique` UNIQUE(`shareToken`)
);
