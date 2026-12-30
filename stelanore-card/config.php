<?php
/**
 * Stelanore Stela Care - Admin Credentials & Configuration
 *
 * Set STELANORE_ADMIN_EMAIL and STELANORE_ADMIN_PASSWORD_HASH as environment
 * variables in production; the fallbacks below are for local/default use.
 *
 * Default login:
 *   Email: admin@gmail.com  (or admin@stelanore.com)
 *   Password: admin123
 */
define('ADMIN_EMAIL', strtolower(getenv('STELANORE_ADMIN_EMAIL') ?: 'admin@gmail.com'));
define('ADMIN_EMAIL_ALT', strtolower(getenv('STELANORE_ADMIN_EMAIL_ALT') ?: 'admin@stelanore.com'));

// Password hash for 'admin123'
define('ADMIN_PASSWORD_HASH', getenv('STELANORE_ADMIN_PASSWORD_HASH') ?: '$2y$10$0rw34/0Nq9XnDgdQuOpntemsoHOzlbdvxTHWCMAblT8S7FLaru0/W');

/**
 * Where leads/analytics JSON is stored. Some hosts serve static files without
 * honouring .htaccess, so when the card lives under public_html the data goes
 * into a private folder in the account home instead (one folder per card).
 * Override with the CARD_DATA_DIR environment variable.
 */
define('CARD_DATA_DIR', getenv('CARD_DATA_DIR') ?: (
    basename(dirname(__DIR__)) === 'public_html'
        ? dirname(__DIR__, 2) . '/card-data/' . basename(__DIR__)
        : __DIR__ . '/data'
));


