<?php
/**
 * 동네한바퀴 전용 게시판 1회 생성 스크립트
 * 실행 후 자동 삭제됩니다.
 */
declare(strict_types=1);

const SETUP_KEY = 'dn_setup_7x9k2m';

$key = $_GET['key'] ?? '';
if ($key !== SETUP_KEY) {
    http_response_code(403);
    exit('Forbidden');
}

$bbs_dir = dirname(__DIR__);
if (!is_file($bbs_dir . '/_common.php')) {
    http_response_code(500);
    exit('Gnuboard _common.php not found');
}

chdir($bbs_dir);
include_once './_common.php';

header('Content-Type: application/json; charset=utf-8');

$boards = [
    'dn_verify' => [
        'bo_subject' => '운동인증',
        'bo_mobile_subject' => '운동인증',
        'bo_skin' => 'gallery',
        'bo_mobile_skin' => 'gallery',
        'bo_upload_count' => 5,
        'bo_upload_size' => 10485760,
        'bo_upload_level' => 1,
        'bo_write_level' => 1,
        'bo_list_level' => 1,
        'bo_read_level' => 1,
        'bo_reply_level' => 1,
        'bo_comment_level' => 1,
        'bo_use_category' => 1,
        'bo_category_list' => '걷기|달리기|산책',
        'bo_order' => 10,
    ],
    'dn_inquiry' => [
        'bo_subject' => '문의하기',
        'bo_mobile_subject' => '문의하기',
        'bo_skin' => 'basic',
        'bo_mobile_skin' => 'basic',
        'bo_use_secret' => 1,
        'bo_write_level' => 1,
        'bo_list_level' => 1,
        'bo_read_level' => 1,
        'bo_order' => 11,
    ],
    'dn_notice' => [
        'bo_subject' => '동네한바퀴 공지',
        'bo_mobile_subject' => '공지',
        'bo_skin' => 'basic',
        'bo_mobile_skin' => 'basic',
        'bo_write_level' => 10,
        'bo_list_level' => 1,
        'bo_read_level' => 1,
        'bo_order' => 12,
    ],
];

$results = [];
foreach ($boards as $bo_table => $overrides) {
    $results[$bo_table] = dn_create_board($bo_table, $overrides);
}

echo json_encode(
    ['ok' => true, 'boards' => $results],
    JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
);

@unlink(__FILE__);

function dn_create_board(string $bo_table, array $overrides): array
{
    global $g5;

    $bo_table = preg_replace('/[^a-z0-9_]/', '', $bo_table) ?? '';
    if ($bo_table === '') {
        return ['status' => 'error', 'message' => 'invalid bo_table'];
    }

    $board_table = $g5['board_table'];
    $exists = sql_fetch("SELECT bo_table FROM {$board_table} WHERE bo_table = '{$bo_table}'");
    if ($exists) {
        return ['status' => 'exists', 'message' => 'already registered'];
    }

    $template = sql_fetch("SELECT * FROM {$board_table} WHERE bo_table = 'free'");
    if (!$template) {
        $template = sql_fetch("SELECT * FROM {$board_table} ORDER BY bo_table LIMIT 1");
    }
    if (!$template) {
        return ['status' => 'error', 'message' => 'template board not found'];
    }

    $write_table = $g5['write_prefix'] . $bo_table;
    $src_write = $g5['write_prefix'] . 'free';

    $create_sql = "CREATE TABLE IF NOT EXISTS `{$write_table}` LIKE `{$src_write}`";
    if (!sql_query($create_sql, false)) {
        return ['status' => 'error', 'message' => 'write table create failed'];
    }

    $row = [];
    foreach ($template as $col => $val) {
        if (is_int($col)) {
            continue;
        }
        $row[$col] = $val;
    }

    $row['bo_table'] = $bo_table;
    $row['bo_count_write'] = 0;
    $row['bo_count_comment'] = 0;

    foreach ($overrides as $col => $val) {
        $row[$col] = $val;
    }

    $sets = [];
    foreach ($row as $col => $val) {
        if ($val === null || $val === '') {
            $sets[] = "`{$col}` = ''";
        } elseif (is_numeric($val) && !preg_match('/^0\d/', (string) $val)) {
            $sets[] = "`{$col}` = " . (0 + $val);
        } else {
            $sets[] = "`{$col}` = '" . sql_real_escape_string((string) $val) . "'";
        }
    }

    $insert = "INSERT INTO {$board_table} SET " . implode(', ', $sets);
    sql_query($insert);

    return [
        'status' => 'created',
        'url' => G5_BBS_URL . '/board.php?bo_table=' . $bo_table,
    ];
}
