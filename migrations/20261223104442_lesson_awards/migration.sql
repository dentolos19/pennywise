CREATE TABLE `awards` (
	`user_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`awarded_on` text NOT NULL,
	`points` real NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	CONSTRAINT `awards_pk` PRIMARY KEY(`user_id`, `lesson_id`, `awarded_on`),
	CONSTRAINT `fk_awards_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
