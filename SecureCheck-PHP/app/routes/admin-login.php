<?php
declare(strict_types=1);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    securecheck_json_response(['error' => 'Method not allowed.'], 405);
}

$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
$body = [];
if (str_contains($contentType, 'application/json')) {
    $decoded = json_decode((string) file_get_contents('php://input'), true);
    $body = is_array($decoded) ? $decoded : [];
} else {
    $body = $_POST;
}

$configuredPassword = securecheck_config()['admin_password'];
$providedPassword = $body['password'] ?? null;
if ($configuredPassword === '') {
    securecheck_json_response(['error' => 'Admin sign-in is not configured.'], 503);
}
if (!is_string($providedPassword) || !hash_equals($configuredPassword, $providedPassword)) {
    securecheck_json_response(['error' => 'Invalid password.'], 401);
}

securecheck_set_admin_cookie($providedPassword);
if (str_contains($contentType, 'application/json')) {
    securecheck_json_response(['ok' => true]);
}

header('Location: /submissions', true, 303);
exit;
