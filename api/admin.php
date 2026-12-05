<?php
/**
 * Private administration (same operations as netlify/functions/admin.mts).
 *   POST /api/admin  (Authorization: Bearer <token from bhaktiswaram-data/admin-token.txt>)  {op, ...}
 */
define('BS_API', 1);
require __DIR__ . '/common.php';
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(['error' => 'method'], 405);
require_admin();
$d = read_body(20000);
$op = clean($d['op'] ?? '', 30);
$now = gmdate('c');
$statuses = ['received', 'investigating', 'content-disabled', 'removed', 'rejected', 'restored', 'closed'];
$closed = ['removed', 'rejected', 'restored', 'closed'];

switch ($op) {
    case 'list':
        purge_expired();
        $msgs = array_reverse(read_json('feedback.json', []));
        $comps = array_values(read_json('complaints.json', []));
        usort($comps, fn($a, $b) => strcmp($b['receivedAt'], $a['receivedAt']));
        out(['messages' => array_slice($msgs, 0, 300), 'complaints' => $comps, 'disabled' => read_json('disabled.json', [])]);
    case 'updateComplaint':
        $ref = clean($d['reference'] ?? '', 40); $st = clean($d['status'] ?? '', 30); $note = clean($d['note'] ?? '', 2000);
        if ($st !== '' && !in_array($st, $statuses, true)) out(['error' => 'status'], 400);
        $found = null;
        with_json('complaints.json', [], function ($all) use ($ref, $st, $note, $now, $closed, &$found) {
            if (!isset($all[$ref])) return $all;
            if ($st !== '') { $all[$ref]['status'] = $st; if (in_array($st, $closed, true)) $all[$ref]['closedAt'] = $now; }
            $all[$ref]['actions'][] = ['at' => $now, 'action' => $st !== '' ? "status: $st" : 'note', 'note' => $note];
            $found = $all[$ref];
            return $all;
        });
        if (!$found) out(['error' => 'not found'], 404);
        admin_log('updateComplaint', ['reference' => $ref, 'status' => $st]);
        out(['ok' => true, 'complaint' => $found]);
    case 'disable':
        $song = clean($d['songId'] ?? '', 120); $ref = clean($d['reference'] ?? '', 40); $note = clean($d['note'] ?? '', 500);
        if (!preg_match('/^[a-z0-9-]+$/', $song)) out(['error' => 'songId'], 400);
        $list = with_json('disabled.json', [], function ($all) use ($song, $ref, $note, $now) {
            $all = array_values(array_filter($all, fn($x) => $x['songId'] !== $song));
            $all[] = ['songId' => $song, 'reference' => $ref ?: null, 'since' => $now, 'note' => $note];
            return $all;
        });
        if ($ref !== '') with_json('complaints.json', [], function ($all) use ($ref, $song, $note, $now) {
            if (isset($all[$ref])) { $all[$ref]['status'] = 'content-disabled'; $all[$ref]['actions'][] = ['at' => $now, 'action' => "disabled $song", 'note' => $note]; }
            return $all;
        });
        admin_log('disable', ['songId' => $song, 'reference' => $ref]);
        out(['ok' => true, 'disabled' => $list]);
    case 'enable':
        $song = clean($d['songId'] ?? '', 120);
        $list = with_json('disabled.json', [], fn($all) => array_values(array_filter($all, fn($x) => $x['songId'] !== $song)));
        admin_log('enable', ['songId' => $song, 'note' => clean($d['note'] ?? '', 500)]);
        out(['ok' => true, 'disabled' => $list]);
    case 'deleteFeedback':
        $key = clean($d['key'] ?? '', 200);
        with_json('feedback.json', [], fn($all) => array_values(array_filter($all, fn($m) => ($m['key'] ?? '') !== $key)));
        admin_log('deleteFeedback', ['key' => $key]);
        out(['ok' => true]);
    case 'deleteComplaint':
        $ref = clean($d['reference'] ?? '', 40);
        with_json('complaints.json', [], function ($all) use ($ref) { unset($all[$ref]); return $all; });
        admin_log('deleteComplaint', ['reference' => $ref]);
        out(['ok' => true]);
    case 'findByEmail':
        $email = strtolower(clean($d['email'] ?? '', 200));
        if ($email === '') out(['error' => 'email'], 400);
        $msgs = array_values(array_filter(read_json('feedback.json', []), fn($m) => strtolower($m['email'] ?? '') === $email));
        $comps = array_values(array_filter(read_json('complaints.json', []), fn($c) => strtolower($c['email'] ?? '') === $email));
        out(['messages' => $msgs, 'complaints' => $comps]);
    default:
        out(['error' => 'op'], 400);
}
