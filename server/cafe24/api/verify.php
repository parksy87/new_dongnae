<?php

require_once __DIR__ . '/init.php';
require_once __DIR__ . '/verify_helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $mb = dn_require_auth();
    $write_table = dn_verify_table();
    $scope = $_GET['scope'] ?? 'mine';
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

    if ($id > 0) {
        $post = dn_fetch_verify_post($id, true);
        if (!$post) {
            dn_json_error('인증 글을 찾을 수 없습니다.', 404);
        }
        $is_owner = $post['userId'] === $mb['mb_id'];
        if (!$is_owner && !dn_is_admin($mb)) {
            dn_json_error('접근 권한이 없습니다.', 403);
        }
        dn_json(['ok' => true, 'post' => $post]);
    }

    $where = "wr_is_comment = 0";
    if ($scope === 'pending') {
        if (!dn_is_admin($mb)) {
            dn_json_error('관리자만 조회할 수 있습니다.', 403);
        }
        $where .= " AND wr_6 = 'pending'";
    } elseif ($scope === 'mine') {
        $mb_id = sql_real_escape_string((string) $mb['mb_id']);
        $where .= " AND mb_id = '{$mb_id}'";
    } elseif ($scope === 'all' && dn_is_admin($mb)) {
        // admin list all
    } else {
        $mb_id = sql_real_escape_string((string) $mb['mb_id']);
        $where .= " AND mb_id = '{$mb_id}'";
    }

    $sql = "SELECT wr_id, wr_subject, mb_id, wr_name, wr_datetime, wr_last, wr_1, wr_2, wr_3, wr_4, wr_5, wr_6, wr_7, wr_8, ca_name
            FROM {$write_table}
            WHERE {$where}
            ORDER BY wr_id DESC
            LIMIT 200";
    $result = sql_query($sql);
    $posts = [];
    while ($row = sql_fetch_array($result)) {
        $posts[] = dn_map_verify_row($row, false);
    }

    dn_json(['ok' => true, 'posts' => $posts]);
}

if ($method !== 'POST') {
    dn_json_error('Method not allowed', 405);
}

$mb = dn_require_auth();
$body = dn_read_json_body();
$action = (string) ($body['action'] ?? 'create');

if ($action === 'create') {
    $title = trim((string) ($body['title'] ?? ''));
    $category = (string) ($body['category'] ?? 'walking');
    $date = (string) ($body['date'] ?? '');
    $distance = (int) ($body['distance'] ?? 0);
    $startTime = (string) ($body['startTime'] ?? '');
    $endTime = (string) ($body['endTime'] ?? '');
    $photos = $body['photos'] ?? [];

    if ($title === '' || $date === '' || $distance <= 0 || $startTime === '' || $endTime === '') {
        dn_json_error('필수 항목을 입력하세요.', 400);
    }
    if (!is_array($photos) || count($photos) === 0) {
        dn_json_error('사진을 1장 이상 첨부하세요.', 400);
    }

    $wr_id = dn_insert_verify_post($mb, [
        'title' => $title,
        'category' => $category,
        'date' => $date,
        'distance' => $distance,
        'startTime' => $startTime,
        'endTime' => $endTime,
        'photos' => $photos,
    ]);

    $post = dn_fetch_verify_post($wr_id, true);
    dn_json(['ok' => true, 'post' => $post], 201);
}

if ($action === 'update') {
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0) {
        dn_json_error('글 ID가 필요합니다.', 400);
    }

    $ok = dn_update_verify_post($id, $mb, [
        'title' => trim((string) ($body['title'] ?? '')),
        'category' => (string) ($body['category'] ?? 'walking'),
        'date' => (string) ($body['date'] ?? ''),
        'distance' => (int) ($body['distance'] ?? 0),
        'startTime' => (string) ($body['startTime'] ?? ''),
        'endTime' => (string) ($body['endTime'] ?? ''),
        'photos' => is_array($body['photos'] ?? null) ? $body['photos'] : [],
    ]);

    if (!$ok) {
        dn_json_error('수정할 수 없습니다.', 400);
    }

    dn_json(['ok' => true, 'post' => dn_fetch_verify_post($id, true)]);
}

if ($action === 'approve') {
    if (!dn_is_admin($mb)) {
        dn_json_error('관리자만 승인할 수 있습니다.', 403);
    }
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0 || !dn_moderate_verify_post($id, 'approved')) {
        dn_json_error('승인 처리에 실패했습니다.', 400);
    }
    dn_json(['ok' => true, 'post' => dn_fetch_verify_post($id, true)]);
}

if ($action === 'reject') {
    if (!dn_is_admin($mb)) {
        dn_json_error('관리자만 반려할 수 있습니다.', 403);
    }
    $id = (int) ($body['id'] ?? 0);
    $reason = trim((string) ($body['reason'] ?? '승인 기준에 맞지 않습니다.'));
    if ($id <= 0 || !dn_moderate_verify_post($id, 'rejected', $reason)) {
        dn_json_error('반려 처리에 실패했습니다.', 400);
    }
    dn_json(['ok' => true, 'post' => dn_fetch_verify_post($id, true)]);
}

dn_json_error('Unknown action', 400);
