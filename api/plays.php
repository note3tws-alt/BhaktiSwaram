<?php
/**
 * Play counter for BhaktiSwaram on Hostinger (PHP shared hosting).
 *
 *   GET  /api/plays          -> {"counts": {"songId": n, ...}}
 *   POST /api/plays {"id"}   -> {"id": "...", "count": n}
 *
 * Counts are kept in one JSON file OUTSIDE public_html (so a Git redeploy never wipes it),
 * written under an exclusive file lock. Only ids listed in song-ids.txt (written at build
 * time next to this file) are accepted. .htaccess routes /api/plays here.
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$dataDir = dirname(__DIR__, 2) . '/bhaktiswaram-data';
if (!is_dir($dataDir) && !@mkdir($dataDir, 0750, true)) { $dataDir = __DIR__ . '/../../bhaktiswaram-data'; }
$file = $dataDir . '/plays.json';

function out($body, $status = 200) { http_response_code($status); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET') {
    header('Cache-Control: public, max-age=60');
    $raw = is_file($file) ? file_get_contents($file) : '';
    $counts = $raw ? json_decode($raw, true) : [];
    out(['counts' => (object) ($counts ?: [])]);
}
if ($method !== 'POST') { header('Allow: GET, POST'); out(['error' => 'method'], 405); }

header('Cache-Control: no-store');
$body = file_get_contents('php://input', false, null, 0, 201);
if (strlen($body) > 200) out(['error' => 'too large'], 413);
$data = json_decode($body, true);
$id = is_array($data) && isset($data['id']) ? (string) $data['id'] : '';
if (!preg_match('/^[a-z0-9-]{1,120}$/', $id)) out(['error' => 'bad id'], 400);

$ids = array_flip(preg_split('/\R/', trim((string) @file_get_contents(__DIR__ . '/song-ids.txt'))));
if (!isset($ids[$id])) out(['error' => 'unknown song'], 404);

$fp = @fopen($file, 'c+');
if (!$fp) out(['error' => 'storage'], 500);
flock($fp, LOCK_EX);
$raw = stream_get_contents($fp);
$counts = $raw ? (json_decode($raw, true) ?: []) : [];
$counts[$id] = ($counts[$id] ?? 0) + 1;
ftruncate($fp, 0); rewind($fp);
fwrite($fp, json_encode($counts));
fflush($fp); flock($fp, LOCK_UN); fclose($fp);
out(['id' => $id, 'count' => $counts[$id]]);
