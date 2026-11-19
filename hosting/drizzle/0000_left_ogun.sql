CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `scores` (
	`session` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`board` text NOT NULL,
	`mode` text NOT NULL,
	`score` integer NOT NULL,
	`waves` integer NOT NULL,
	`kills` integer NOT NULL,
	`duration` integer NOT NULL,
	`outcome` text NOT NULL,
	`created` integer NOT NULL,
	`previous_best` integer,
	`previous_rank` integer,
	`receipt` text NOT NULL,
	FOREIGN KEY (`session`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`player`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `scores_board` ON `scores` (`board`,`mode`,`player`,`score`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`board` text NOT NULL,
	`mode` text NOT NULL,
	`created` integer NOT NULL,
	FOREIGN KEY (`player`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE no action
);
