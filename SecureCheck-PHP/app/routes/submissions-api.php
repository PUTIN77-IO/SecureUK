<?php
declare(strict_types=1);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    securecheck_json_response(['error' => 'Method not allowed.'], 405);
}

$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body) || ($body['consent'] ?? false) !== true) {
    securecheck_json_response(['error' => 'Submission consent is required.'], 400);
}

try {
    securecheck_save_submission($body);
    securecheck_json_response(['ok' => true]);
} catch (Throwable $error) {
    error_log('SecureCheck submission save failed: ' . $error->getMessage());
    securecheck_json_response(['error' => 'Unable to save the submission.'], 502);
}
