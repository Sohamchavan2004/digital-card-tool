<?php
/**
 * Admin credentials. Set CUBIT_ADMIN_EMAIL and CUBIT_ADMIN_PASSWORD_HASH as
 * environment variables in production; the fallbacks below are for local use only.
 * Generate a hash with: php -r "echo password_hash('your-password', PASSWORD_BCRYPT);"
 */
define('ADMIN_EMAIL', strtolower(getenv('CUBIT_ADMIN_EMAIL') ?: 'admin@gmail.com'));
define('ADMIN_PASSWORD_HASH', getenv('CUBIT_ADMIN_PASSWORD_HASH') ?: '$2y$10$dvXoI8QO.AmBHwWMVfpAzuM7Yz.XXQlb1ZZFF4BIT0yOHS./B3Coe');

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
