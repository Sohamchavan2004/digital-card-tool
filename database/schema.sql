-- Digital Card Generator & Management Platform
-- Relational MySQL / MariaDB Schema

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `role` ENUM('admin', 'client') NOT NULL DEFAULT 'client',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `last_login_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `clients` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(120) NULL,
  `logo_url` VARCHAR(500) NULL,
  `contact_person` VARCHAR(150) NULL,
  `email` VARCHAR(190) NULL,
  `phone` VARCHAR(50) NULL,
  `website` VARCHAR(300) NULL,
  `address` TEXT NULL,
  `notes` TEXT NULL,
  `status` ENUM('active', 'inactive', 'archived') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_clients_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `client_users` (
  `client_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`client_id`, `user_id`),
  CONSTRAINT `fk_cu_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cu_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `client_permissions` (
  `client_id` INT UNSIGNED NOT NULL,
  `can_edit_content` TINYINT(1) NOT NULL DEFAULT 1,
  `can_edit_design` TINYINT(1) NOT NULL DEFAULT 1,
  `can_upload_media` TINYINT(1) NOT NULL DEFAULT 1,
  `can_add_elements` TINYINT(1) NOT NULL DEFAULT 1,
  `can_delete_sections` TINYINT(1) NOT NULL DEFAULT 0,
  `can_publish` TINYINT(1) NOT NULL DEFAULT 0,
  `can_export_leads` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`client_id`),
  CONSTRAINT `fk_cp_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `templates` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Business Services',
  `thumbnail_url` VARCHAR(500) NULL,
  `current_version` VARCHAR(20) NOT NULL DEFAULT '1.0',
  `status` ENUM('active', 'archived') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_templates_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `template_versions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `template_id` INT UNSIGNED NOT NULL,
  `version` VARCHAR(20) NOT NULL,
  `schema_version` VARCHAR(20) NOT NULL DEFAULT '1.0',
  `config_json` LONGTEXT NOT NULL,
  `notes` VARCHAR(500) NULL,
  `created_by` INT UNSIGNED NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tv_template` (`template_id`),
  CONSTRAINT `fk_tv_template` FOREIGN KEY (`template_id`) REFERENCES `templates` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `digital_cards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` INT UNSIGNED NOT NULL,
  `template_id` INT UNSIGNED NULL,
  `name` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `status` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  `draft_json` LONGTEXT NOT NULL,
  `published_json` LONGTEXT NULL,
  `settings_json` LONGTEXT NOT NULL,
  `published_version` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_cards_slug` (`slug`),
  KEY `idx_cards_client` (`client_id`),
  KEY `idx_cards_status` (`status`),
  CONSTRAINT `fk_cards_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cards_template` FOREIGN KEY (`template_id`) REFERENCES `templates` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `card_versions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `card_id` INT UNSIGNED NOT NULL,
  `version_number` INT UNSIGNED NOT NULL,
  `config_json` LONGTEXT NOT NULL,
  `settings_json` LONGTEXT NOT NULL,
  `created_by` INT UNSIGNED NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cv_card` (`card_id`),
  CONSTRAINT `fk_cv_card` FOREIGN KEY (`card_id`) REFERENCES `digital_cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` INT UNSIGNED NULL,
  `card_id` INT UNSIGNED NULL,
  `filename` VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(120) NOT NULL,
  `file_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `file_path` VARCHAR(500) NOT NULL,
  `asset_type` ENUM('image', 'pdf', 'favicon', 'other') NOT NULL DEFAULT 'image',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_media_client` (`client_id`),
  KEY `idx_media_card` (`card_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `leads` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` INT UNSIGNED NOT NULL,
  `card_id` INT UNSIGNED NOT NULL,
  `form_id` VARCHAR(100) NULL,
  `visitor_session_id` VARCHAR(120) NULL,
  `name` VARCHAR(180) NULL,
  `email` VARCHAR(190) NULL,
  `phone` VARCHAR(60) NULL,
  `interested_in` VARCHAR(255) NULL,
  `message` TEXT NULL,
  `submitted_data_json` LONGTEXT NULL,
  `status` ENUM('new', 'contacted', 'qualified', 'converted', 'lost', 'spam') NOT NULL DEFAULT 'new',
  `notes` TEXT NULL,
  `source` VARCHAR(120) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leads_client` (`client_id`),
  KEY `idx_leads_card` (`card_id`),
  KEY `idx_leads_status` (`status`),
  KEY `idx_leads_created` (`created_at`),
  CONSTRAINT `fk_leads_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_leads_card` FOREIGN KEY (`card_id`) REFERENCES `digital_cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `form_sessions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id` INT UNSIGNED NOT NULL,
  `card_id` INT UNSIGNED NOT NULL,
  `form_id` VARCHAR(100) NOT NULL DEFAULT 'main_enquiry',
  `form_name` VARCHAR(150) NOT NULL DEFAULT 'Enquiry Form',
  `visitor_session_id` VARCHAR(120) NOT NULL,
  `fields_interacted_json` TEXT NULL,
  `captured_fields_json` TEXT NULL,
  `status` ENUM('started', 'submitted', 'abandoned') NOT NULL DEFAULT 'started',
  `started_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_activity_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `abandoned_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_fs_session_form` (`card_id`, `visitor_session_id`, `form_id`),
  KEY `idx_fs_client` (`client_id`),
  KEY `idx_fs_status` (`status`),
  CONSTRAINT `fk_fs_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fs_card` FOREIGN KEY (`card_id`) REFERENCES `digital_cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `analytics_events` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `event_uid` VARCHAR(80) NOT NULL,
  `client_id` INT UNSIGNED NOT NULL,
  `card_id` INT UNSIGNED NOT NULL,
  `visitor_session_id` VARCHAR(120) NOT NULL,
  `event_type` VARCHAR(60) NOT NULL,
  `element_id` VARCHAR(100) NULL,
  `element_label` VARCHAR(200) NULL,
  `device` VARCHAR(40) NULL,
  `browser` VARCHAR(80) NULL,
  `referrer` VARCHAR(500) NULL,
  `source` VARCHAR(120) NULL,
  `metadata_json` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_evt_uid` (`event_uid`),
  KEY `idx_evt_client` (`client_id`),
  KEY `idx_evt_card` (`card_id`),
  KEY `idx_evt_type` (`event_type`),
  KEY `idx_evt_session` (`visitor_session_id`),
  KEY `idx_evt_created` (`created_at`),
  CONSTRAINT `fk_evt_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_evt_card` FOREIGN KEY (`card_id`) REFERENCES `digital_cards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `platform_settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` LONGTEXT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `client_id` INT UNSIGNED NULL,
  `action` VARCHAR(120) NOT NULL,
  `details_json` TEXT NULL,
  `ip_address` VARCHAR(64) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_log_user` (`user_id`),
  KEY `idx_log_client` (`client_id`),
  KEY `idx_log_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
