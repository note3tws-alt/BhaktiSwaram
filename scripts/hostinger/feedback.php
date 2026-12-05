<?php
/**
 * Contact / suggestion / data-request messages for BhaktiSwaram on Hostinger.
 *   POST /api/feedback {type, name?, email?, link?, message, page?, locale?, adult} -> {"ok": true}
 * Stored privately in bhaktiswaram-data/feedback.json; deleted after 12 months. No IP address is stored.
 */
define('BS_API', 1);
require __DIR__ . '/common.php';
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); out(['error' => 'method'], 405); }
$data = read_body(12000);

$types = ['general', 'correction', 'suggestion', 'not-playing', 'deletion', 'copyright'];
$type = clean($data['type'] ?? '', 20);
$message = clean($data['message'] ?? '', 5000);
$email = clean($data['email'] ?? '', 200);
if (!in_array($type, $types, true) || mb_strlen($message) < 5) out(['error' => 'invalid'], 400);
if (($data['adult'] ?? false) !== true) out(['error' => 'adult'], 400);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) out(['error' => 'email'], 400);
if ($type === 'deletion' && $email === '') out(['error' => 'email'], 400);

$record = [
    'key' => gmdate('Y-m-d') . '/' . $type . '/' . bin2hex(random_bytes(6)),
    'receivedAt' => gmdate('c'), 'type' => $type, 'message' => $message, 'email' => $email,
    'name' => clean($data['name'] ?? '', 120), 'link' => clean($data['link'] ?? '', 500),
    'page' => clean($data['page'] ?? '', 300), 'locale' => clean($data['locale'] ?? '', 5),
];
with_json('feedback.json', [], function ($all) use ($record) { $all[] = $record; return $all; });
purge_expired();
out(['ok' => true]);
