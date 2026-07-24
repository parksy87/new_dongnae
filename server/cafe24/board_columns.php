<?php
header('Content-Type: application/json; charset=utf-8');
$key = $_GET['key'] ?? '';
if ($key !== 'dn_setup_7x9k2m') exit('Forbidden');
$bbs_dir = dirname(__DIR__);
chdir($bbs_dir);
include_once './_common.php';
$r = sql_query("SHOW COLUMNS FROM {$g5['board_table']}");
$cols = [];
while ($c = sql_fetch_array($r)) $cols[] = $c['Field'];
echo json_encode($cols, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
