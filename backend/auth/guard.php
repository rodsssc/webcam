<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_request_data(): array
{
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));

    if ($contentType === 'application/json') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw ?: '', true);

        if (!is_array($data)) {
            respond(400, ['success' => false, 'message' => 'Request body must be valid JSON.']);
        }
        return $data;
    }

    if ($contentType === 'application/x-www-form-urlencoded' || $contentType === 'multipart/form-data') {
        return $_POST;
    }

    respond(415, ['success' => false, 'message' => 'Send JSON or form data.']);
}
