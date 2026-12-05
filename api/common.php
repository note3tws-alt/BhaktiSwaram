<?php
/**
 * Shared helpers for BhaktiSwaram's PHP endpoints on Hostinger. Not reachable directly
 * (.htaccess forbids /api/common.php). All data lives in bhaktiswaram-data/ OUTSIDE
 * public_html, so it is never downloadable and survives Git redeploys.
 */
if (!defined('BS_API')) { http_response_code(403); exit; }
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

const FEEDBACK_RETENTION_DAYS = 365;
const COMPLAINT_RETENTION_DAYS = 1095; // counted from the date a complaint was closed

function out($body, $status = 200) { http_response_code($status); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }
function clean($v, $max) {
    if (!is_string($v)) return '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}
function data_dir() {
    $d = dirname(__DIR__, 2) . '/bhaktiswaram-data';
    if (!is_dir($d) && !@mkdir($d, 0750, true)) out(['error' => 'storage'], 500);
    return $d;
}
function read_body($max) {
    $raw = file_get_contents('php://input', false, null, 0, $max + 1);
    if (strlen($raw) > $max) out(['error' => 'too large'], 413);
    $d = json_decode($raw, true);
    if (!is_array($d)) out(['error' => 'bad json'], 400);
    return $d;
}
/** Read-modify-write a JSON file under an exclusive lock. $fn receives the decoded value and returns the new one. */
function with_json($name, $default, callable $fn) {
    $path = data_dir() . '/' . $name;
    $fh = fopen($path, 'c+');
    if (!$fh) out(['error' => 'storage'], 500);
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $val = $raw ? json_decode($raw, true) : $default;
    if (!is_array($val)) $val = $default;
    $new = $fn($val);
    ftruncate($fh, 0); rewind($fh);
    fwrite($fh, json_encode($new, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    return $new;
}
function read_json($name, $default) {
    $path = data_dir() . '/' . $name;
    if (!is_file($path)) return $default;
    $v = json_decode(file_get_contents($path), true);
    return is_array($v) ? $v : $default;
}
/** Deletes expired messages and closed complaints (privacy policy retention periods). */
function purge_expired() {
    $now = time();
    // one-time migration from the earlier append-only feedback.jsonl
    $old = data_dir() . '/feedback.jsonl';
    if (is_file($old)) {
        $rows = array_values(array_filter(array_map(fn($l) => json_decode($l, true), file($old, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES))));
        with_json('feedback.json', [], function ($all) use ($rows) {
            foreach ($rows as $r) { $r['key'] = $r['key'] ?? substr($r['receivedAt'] ?? gmdate('c'), 0, 10) . '/' . ($r['type'] ?? 'general') . '/' . bin2hex(random_bytes(6)); $all[] = $r; }
            return $all;
        });
        @rename($old, $old . '.migrated-' . gmdate('Ymd'));
        @unlink($old . '.migrated-' . gmdate('Ymd'));
    }
    with_json('feedback.json', [], function ($all) use ($now) {
        return array_values(array_filter($all, fn($m) => $now - strtotime($m['receivedAt'] ?? 'now') <= FEEDBACK_RETENTION_DAYS * 86400));
    });
    with_json('complaints.json', [], function ($all) use ($now) {
        return array_filter($all, fn($c) => empty($c['closedAt']) || $now - strtotime($c['closedAt']) <= COMPLAINT_RETENTION_DAYS * 86400);
    });
}
/** Admin token: put a random string of 24+ characters in bhaktiswaram-data/admin-token.txt. */
function require_admin() {
    $file = data_dir() . '/admin-token.txt';
    $token = is_file($file) ? trim(file_get_contents($file)) : '';
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    $got = preg_replace('/^Bearer\s+/i', '', $hdr);
    if (strlen($token) < 24 || !hash_equals($token, $got)) out(['error' => 'forbidden'], 403);
}
function admin_log($action, $detail) {
    @file_put_contents(data_dir() . '/admin-log.jsonl', json_encode(['at' => gmdate('c'), 'action' => $action] + $detail, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
}
