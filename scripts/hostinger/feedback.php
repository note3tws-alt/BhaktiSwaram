<?php
/**
 * Contact / suggestion / copyright-request messages for BhaktiSwaram on Hostinger.
 *
 *   POST /api/feedback {type, name?, email?, link?, message, page?, locale?} -> {"ok": true}
 *
 * Messages are appended, one JSON object per line, to bhaktiswaram-data/feedback.jsonl
 * OUTSIDE public_html (never downloadable, kept across Git redeploys). Read it in
 * hPanel → File Manager. .htaccess routes /api/feedback here.
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out($body, $status = 200) { http_response_code($status); echo json_encode($body); exit; }
function clean($v, $max) {
    if (!is_string($v)) return '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); out(['error' => 'method'], 405); }
$raw = file_get_contents('php://input', false, null, 0, 12001);
if (strlen($raw) > 12000) out(['error' => 'too large'], 413);
$data = json_decode($raw, true);
if (!is_array($data)) out(['error' => 'bad json'], 400);

$types = ['general', 'correction', 'suggestion', 'copyright', 'not-playing'];
$type = clean($data['type'] ?? '', 20);
$message = clean($data['message'] ?? '', 5000);
$email = clean($data['email'] ?? '', 200);
if (!in_array($type, $types, true) || mb_strlen($message) < 5) out(['error' => 'invalid'], 400);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) out(['error' => 'email'], 400);

$dataDir = dirname(__DIR__, 2) . '/bhaktiswaram-data';
if (!is_dir($dataDir) && !@mkdir($dataDir, 0750, true)) out(['error' => 'storage'], 500);
$record = [
    'receivedAt' => gmdate('c'), 'type' => $type, 'message' => $message, 'email' => $email,
    'name' => clean($data['name'] ?? '', 120), 'link' => clean($data['link'] ?? '', 500),
    'page' => clean($data['page'] ?? '', 300), 'locale' => clean($data['locale'] ?? '', 5),
];
$ok = @file_put_contents($dataDir . '/feedback.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
if ($ok === false) out(['error' => 'storage'], 500);
out(['ok' => true]);
