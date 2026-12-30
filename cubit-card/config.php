<?php
/**
 * Admin credentials. Set CUBIT_ADMIN_EMAIL and CUBIT_ADMIN_PASSWORD_HASH as
 * environment variables in production; the fallbacks below are for local use only.
 * Generate a hash with: php -r "echo password_hash('your-password', PASSWORD_BCRYPT);"
 */
define('ADMIN_EMAIL', strtolower(getenv('CUBIT_ADMIN_EMAIL') ?: 'admin@gmail.com'));
define('ADMIN_PASSWORD_HASH', getenv('CUBIT_ADMIN_PASSWORD_HASH') ?: '$2y$10$dvXoI8QO.AmBHwWMVfpAzuM7Yz.XXQlb1ZZFF4BIT0yOHS./B3Coe');
