<?php
header('Content-Type: application/json; charset=utf-8');
$key = $_GET['key'] ?? '';
if ($key !== 'dn_setup_7x9k2m') exit('Forbidden');

$bbs_dir = dirname(__DIR__);
chdir($bbs_dir);
include_once './_common.php';
global $connect_db;

$bo_table = 'dn_verify';
$exists = sql_fetch("SELECT bo_table FROM {$g5['board_table']} WHERE bo_table='{$bo_table}'");
if ($exists) {
    echo json_encode(['status' => 'exists']);
    @unlink(__FILE__);
    exit;
}

$template = sql_fetch("SELECT * FROM {$g5['board_table']} WHERE bo_table='gallery'");
$row = [];
foreach ($template as $col => $val) {
    if (!is_int($col)) {
        $row[$col] = $val;
    }
}

$row['bo_table'] = $bo_table;
$row['bo_subject'] = '운동인증';
$row['bo_mobile_subject'] = '운동인증';
$row['bo_skin'] = 'gallery';
$row['bo_mobile_skin'] = 'gallery';
$row['bo_use_category'] = 1;
$row['bo_category_list'] = '걷기|달리기|산책';
$row['bo_upload_count'] = 5;
$row['bo_upload_size'] = 10485760;
$row['bo_upload_level'] = 1;
$row['bo_count_write'] = 0;
$row['bo_count_comment'] = 0;
$row['bo_order'] = 10;

$sets = [];
foreach ($row as $col => $val) {
    if ($val === null) {
        $sets[] = "`{$col}` = NULL";
    } elseif (is_numeric($val) && !preg_match('/^0\d/', (string) $val)) {
        $sets[] = "`{$col}` = " . (0 + $val);
    } else {
        $sets[] = "`{$col}` = '" . sql_real_escape_string((string) $val) . "'";
    }
}

$sql = "INSERT INTO {$g5['board_table']} SET " . implode(', ', $sets);
$ok = sql_query($sql, false);

echo json_encode([
    'status' => $ok ? 'created' : 'error',
    'error' => $ok ? '' : mysqli_error($connect_db),
], JSON_UNESCAPED_UNICODE);

@unlink(__FILE__);
