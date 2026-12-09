<?php
declare(strict_types=1);

require_once __DIR__ . '/app/config.php';
require_once __DIR__ . '/app/database.php';
require_once __DIR__ . '/app/auth.php';

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$requestPath = is_string($requestPath) ? $requestPath : '/';
$requestPath = rawurldecode($requestPath);

if (preg_match('#^/(?:app|storage|\.git)(?:/|$)#i', $requestPath) === 1
    || preg_match('#^/\.(?!well-known(?:/|$))#i', $requestPath) === 1
    || preg_match('#^/(?:\.env(?:\..*)?|securecheck-config\.php)$#i', $requestPath) === 1
    || preg_match('#\.(?:sqlite|sqlite3|db)$#i', $requestPath) === 1) {
    http_response_code(404);
    exit;
}

if (PHP_SAPI === 'cli-server' && $requestPath !== '/') {
    $candidate = realpath(__DIR__ . DIRECTORY_SEPARATOR . ltrim(str_replace('/', DIRECTORY_SEPARATOR, $requestPath), DIRECTORY_SEPARATOR));
    $projectRoot = realpath(__DIR__);
    if ($candidate !== false && $projectRoot !== false
        && str_starts_with($candidate, $projectRoot . DIRECTORY_SEPARATOR)
        && is_file($candidate)) {
        return false;
    }
}

$scriptDirectory = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
if ($scriptDirectory !== '/' && $scriptDirectory !== '.' && str_starts_with($requestPath, $scriptDirectory . '/')) {
    $requestPath = substr($requestPath, strlen($scriptDirectory));
}
$route = '/' . trim($requestPath, '/');
$route = $route === '/' ? '/' : rtrim($route, '/');
if ($route === '/index.php') {
    $route = '/';
}

switch ($route) {
    case '/':
        header('Content-Type: text/html; charset=utf-8');
        require __DIR__ . '/app/pages/home-page.php';
        break;

    case '/submissions':
        header('Content-Type: text/html; charset=utf-8');
        header('Cache-Control: private, no-store, max-age=0');
        require __DIR__ . '/app/pages/submissions-page.php';
        break;

    case '/api/admin/login':
        require __DIR__ . '/app/routes/admin-login.php';
        break;

    case '/api/submissions':
        require __DIR__ . '/app/routes/submissions-api.php';
        break;

    default:
        http_response_code(404);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found</title><body><h1>Page not found</h1><p><a href="/">Return to SecureCheck</a></p></body></html>';
}
