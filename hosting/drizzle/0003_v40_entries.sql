ALTER TABLE `scores` ADD `name` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `scores` ADD `banner` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `scores` ADD `icon` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `scores` ADD `icon_level` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `scores` ADD `assistance` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `scores` ADD `ranked` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
CREATE INDEX `scores_rank` ON `scores` (`mode`,`ranked`,`score`);--> statement-breakpoint
UPDATE `scores` SET `name`=(SELECT `name` FROM `players` WHERE `players`.`id`=`scores`.`player`);
