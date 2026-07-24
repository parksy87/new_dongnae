<?php
error_reporting(E_ALL);
ini_set('display_errors', '1');
header('Content-Type: application/json; charset=utf-8');

$key = $_GET['key'] ?? '';
if ($key !== 'dn_setup_7x9k2m') {
    http_response_code(403);
    exit('Forbidden');
}

$bbs_dir = dirname(__DIR__);
chdir($bbs_dir);
include_once './_common.php';

$rows = [];
$result = sql_query("SELECT bo_table, bo_subject FROM {$g5['board_table']} ORDER BY bo_table");
while ($row = sql_fetch_array($result)) {
    $rows[] = $row;
}

echo json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
