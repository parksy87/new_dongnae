<?php
header('Content-Type: application/json; charset=utf-8');
$key = $_GET['key'] ?? '';
if ($key !== 'dn_setup_7x9k2m') exit('Forbidden');

$bbs_dir = dirname(__DIR__);
chdir($bbs_dir);
include_once './_common.php';

$board = sql_fetch("SELECT * FROM {$g5['board_table']} WHERE bo_table='dn_verify'");
$table = sql_fetch("SHOW TABLES LIKE '{$g5['write_prefix']}dn_verify'");

echo json_encode([
    'board_row' => $board ?: null,
    'write_table' => $table ?: null,
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
