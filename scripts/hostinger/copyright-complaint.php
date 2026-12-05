<?php
/**
 * Copyright complaints and counter-notices for BhaktiSwaram on Hostinger.
 *   POST /api/copyright-complaint {...} -> {"ok": true, "reference": "CR-..."}
 * Stored privately in bhaktiswaram-data/complaints.json with an action log. Never published.
 */
define('BS_API', 1);
require __DIR__ . '/common.php';
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); out(['error' => 'method'], 405); }
$d = read_body(20000);
$c = [
    'name' => clean($d['name'] ?? '', 160), 'organisation' => clean($d['organisation'] ?? '', 200),
    'email' => clean($d['email'] ?? '', 200), 'contentUrl' => clean($d['contentUrl'] ?? '', 500),
    'work' => clean($d['work'] ?? '', 3000), 'explanation' => clean($d['explanation'] ?? '', 6000),
    'goodFaith' => ($d['goodFaith'] ?? false) === true, 'authority' => ($d['authority'] ?? false) === true,
    'counterNotice' => ($d['counterNotice'] ?? false) === true, 'locale' => clean($d['locale'] ?? '', 5),
];
foreach (['name', 'email', 'contentUrl', 'work', 'explanation'] as $k) if (mb_strlen($c[$k]) < 2) out(['error' => 'invalid', 'missing' => [$k]], 400);
if (!$c['goodFaith'] || !$c['authority']) out(['error' => 'invalid'], 400);
if (!filter_var($c['email'], FILTER_VALIDATE_EMAIL)) out(['error' => 'email'], 400);

$ref = 'CR-' . gmdate('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
preg_match('~/song/([a-z0-9-]+)~', $c['contentUrl'], $m);
$record = ['reference' => $ref, 'receivedAt' => gmdate('c'), 'kind' => $c['counterNotice'] ? 'counter-notice' : 'complaint',
    'status' => 'received', 'songId' => $m[1] ?? null] + $c + ['actions' => [['at' => gmdate('c'), 'action' => 'received', 'note' => '']]];
with_json('complaints.json', [], function ($all) use ($ref, $record) { $all[$ref] = $record; return $all; });
out(['ok' => true, 'reference' => $ref]);
