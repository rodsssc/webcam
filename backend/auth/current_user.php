<?php
declare(strict_types=1);

require __DIR__ . '/guard.php';
require __DIR__ . '/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'message' => 'Use GET to check the current session.']);
}

start_webcam_session();
respond(200, ['success' => true, 'user' => public_session_user()]);
