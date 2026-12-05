<?php
/** GET /api/content-status -> {"disabled": [songId, ...]}  Only song ids, never complaint details. */
define('BS_API', 1);
require __DIR__ . '/common.php';
header('Cache-Control: public, max-age=30');
$list = read_json('disabled.json', []);
out(['disabled' => array_values(array_map(fn($x) => $x['songId'], $list))]);
