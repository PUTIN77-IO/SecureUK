<?php
declare(strict_types=1);

function securecheck_expected_admin_cookie(): string
{
    $password = securecheck_config()['admin_password'];
    if ($password === '') {
        return '';
    }

    return hash_hmac('sha256', 'securecheck-admin-session', $password);
}

function securecheck_is_admin_authenticated(): bool
{
    $expected = securecheck_expected_admin_cookie();
    $provided = $_COOKIE['securecheck_admin'] ?? '';

    return $expected !== ''
        && is_string($provided)
        && hash_equals($expected, $provided);
}

function securecheck_set_admin_cookie(string $password): void
{
    $isHttps = isset($_SERVER['HTTPS'])
        && $_SERVER['HTTPS'] !== ''
        && strtolower((string) $_SERVER['HTTPS']) !== 'off';

    setcookie('securecheck_admin', hash_hmac('sha256', 'securecheck-admin-session', $password), [
        'expires' => time() + (8 * 60 * 60),
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}
