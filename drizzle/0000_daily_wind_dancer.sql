CREATE TABLE `score` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`houseScore` integer DEFAULT 0 NOT NULL,
	`guestScore` integer DEFAULT 0 NOT NULL,
	`houseSets` integer DEFAULT 0 NOT NULL,
	`guestSets` integer DEFAULT 0 NOT NULL,
	`name` integer DEFAULT 0 NOT NULL,
	`image` text DEFAULT '' NOT NULL
);
