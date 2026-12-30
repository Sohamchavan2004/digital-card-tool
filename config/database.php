<?php
declare(strict_types=1);

if (is_file(__DIR__ . '/database.prod.php')) {
    require_once __DIR__ . '/database.prod.php';
}

if (!defined('DB_HOST')) define('DB_HOST', getenv('DCT_DB_HOST') ?: '127.0.0.1');
if (!defined('DB_PORT')) define('DB_PORT', getenv('DCT_DB_PORT') ?: '3306');
if (!defined('DB_NAME')) define('DB_NAME', getenv('DCT_DB_NAME') ?: 'digital_card_tool');
if (!defined('DB_USER')) define('DB_USER', getenv('DCT_DB_USER') ?: 'root');
if (!defined('DB_PASS')) define('DB_PASS', getenv('DCT_DB_PASS') ?: '');
if (!defined('DB_CHARSET')) define('DB_CHARSET', 'utf8mb4');

function get_pdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    try {
        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=%s', DB_HOST, DB_PORT, DB_NAME, DB_CHARSET);
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        // Attempt to create the database if it does not exist (1049)
        if ((int)$e->getCode() === 1049 || str_contains($e->getMessage(), 'Unknown database')) {
            $serverDsn = sprintf('mysql:host=%s;port=%s;charset=%s', DB_HOST, DB_PORT, DB_CHARSET);
            $tmp = new PDO($serverDsn, DB_USER, DB_PASS, $options);
            $safeDb = preg_replace('/[^a-zA-Z0-9_]/', '', DB_NAME);
            $tmp->exec("CREATE DATABASE IF NOT EXISTS `{$safeDb}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=%s', DB_HOST, DB_PORT, DB_NAME, DB_CHARSET);
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } else {
            throw $e;
        }
    }

    return $pdo;
}

function ensure_database_schema(PDO $pdo): void
{
    $stmt = $pdo->query("SHOW TABLES LIKE 'users'");
    if ($stmt->fetchColumn() !== false) {
        return;
    }
    $schemaPath = dirname(__DIR__) . '/database/schema.sql';
    if (!is_file($schemaPath)) {
        throw new RuntimeException('Schema file missing.');
    }
    $sql = file_get_contents($schemaPath);
    // Remove SQL line comments before splitting statements
    $sql = preg_replace('/^--.*$/m', '', $sql);
    $statements = array_filter(array_map('trim', preg_split('/;\s*[\r\n]+/', $sql)));
    foreach ($statements as $statement) {
        if ($statement !== '') {
            $pdo->exec($statement);
        }
    }
}
