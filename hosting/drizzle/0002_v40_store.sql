CREATE TABLE `store_purchases` (
	`id` text PRIMARY KEY NOT NULL,
	`player` text NOT NULL,
	`pack` text NOT NULL,
	`amount` integer NOT NULL,
	`sandbox` integer NOT NULL,
	`created` integer NOT NULL
);
