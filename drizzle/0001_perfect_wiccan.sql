PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_score` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`homeName` text DEFAULT 'Home' NOT NULL,
	`guestName` text DEFAULT 'Guest' NOT NULL,
	`homeScore` integer DEFAULT 0 NOT NULL,
	`guestScore` integer DEFAULT 0 NOT NULL,
	`houseSets` integer DEFAULT 0 NOT NULL,
	`guestSets` integer DEFAULT 0 NOT NULL,
	`name` text DEFAULT 'NextScoreboard' NOT NULL,
	`image` text DEFAULT '/icon.ico' NOT NULL,
	`sides` integer DEFAULT 0
);
--> statement-breakpoint
INSERT INTO `__new_score`("id", "homeName", "guestName", "homeScore", "guestScore", "houseSets", "guestSets", "name", "image", "sides") SELECT "id", "homeName", "guestName", "homeScore", "guestScore", "houseSets", "guestSets", "name", "image", "sides" FROM `score`;--> statement-breakpoint
DROP TABLE `score`;--> statement-breakpoint
ALTER TABLE `__new_score` RENAME TO `score`;--> statement-breakpoint
PRAGMA foreign_keys=ON;