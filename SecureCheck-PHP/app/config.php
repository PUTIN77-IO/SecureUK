<?php
declare(strict_types=1);

function securecheck_config(): array
{
    static $config;
    if (isset($config)) {
        return $config;
    }

    $privateConfigPath = getenv('SECURECHECK_CONFIG_FILE');
    if (!is_string($privateConfigPath) || $privateConfigPath === '') {
        $privateConfigPath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'securecheck-config.php';
    }

    $privateConfig = [];
    if (is_file($privateConfigPath)) {
        $loadedConfig = require $privateConfigPath;
        if (!is_array($loadedConfig)) {
            throw new RuntimeException('The private SecureCheck configuration must return an array.');
        }
        $privateConfig = $loadedConfig;
    }

    $adminPassword = getenv('SECURECHECK_ADMIN_PASSWORD');
    if (!is_string($adminPassword) || $adminPassword === '') {
        $adminPassword = $privateConfig['admin_password'] ?? '';
    }
    if (!is_string($adminPassword)) {
        throw new RuntimeException('SECURECHECK_ADMIN_PASSWORD must be a string.');
    }

    $databasePath = getenv('SECURECHECK_DB_PATH');
    if (!is_string($databasePath) || $databasePath === '') {
        $databasePath = $privateConfig['database_path'] ?? (__DIR__ . '/../storage/securecheck.sqlite');
    }
    if (!is_string($databasePath) || $databasePath === '') {
        throw new RuntimeException('A SecureCheck database path is required.');
    }

    $config = [
        'admin_password' => $adminPassword,
        'database_path' => $databasePath,
    ];

    return $config;
}

function securecheck_escape(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function securecheck_json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
