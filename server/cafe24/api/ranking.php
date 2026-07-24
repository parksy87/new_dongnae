<?php

require_once __DIR__ . '/init.php';
require_once __DIR__ . '/verify_helpers.php';
require_once __DIR__ . '/ranking_helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    dn_json_error('GET only', 405);
}

dn_require_auth();

$metric = (string) ($_GET['metric'] ?? 'distance');
$period = (string) ($_GET['period'] ?? 'weekly');

if (!in_array($metric, ['distance', 'attendance'], true)) {
    $metric = 'distance';
}
if (!in_array($period, ['weekly', 'monthly'], true)) {
    $period = 'weekly';
}

dn_json([
    'ok' => true,
    'entries' => dn_fetch_ranking($metric, $period),
]);
