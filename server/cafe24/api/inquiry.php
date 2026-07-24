<?php

require_once __DIR__ . '/init.php';
require_once __DIR__ . '/inquiry_helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $mb = dn_require_auth();
    $write_table = dn_inquiry_table();
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

    if ($id > 0) {
        $post = dn_fetch_inquiry_post($id);
        if (!$post) {
            dn_json_error('문의를 찾을 수 없습니다.', 404);
        }
        $is_owner = $post['userId'] === $mb['mb_id'];
        if (!$is_owner && !dn_is_admin($mb)) {
            dn_json_error('접근 권한이 없습니다.', 403);
        }
        dn_json(['ok' => true, 'post' => $post]);
    }

    $mb_id = sql_real_escape_string((string) $mb['mb_id']);
    $where = "wr_is_comment = 0 AND mb_id = '{$mb_id}'";

    $sql = "SELECT wr_id, wr_subject, wr_content, mb_id, wr_name, wr_2, wr_1, wr_3, wr_4, wr_5, wr_datetime, ca_name
            FROM {$write_table}
            WHERE {$where}
            ORDER BY wr_id DESC
            LIMIT 200";
    $result = sql_query($sql);
    $posts = [];
    while ($row = sql_fetch_array($result)) {
        $posts[] = dn_map_inquiry_row($row);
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
    $content = trim((string) ($body['content'] ?? ''));
    $category = (string) ($body['category'] ?? 'other');
    $email = trim((string) ($body['email'] ?? ($mb['mb_email'] ?? '')));

    if ($title === '' || $content === '') {
        dn_json_error('제목과 내용을 입력하세요.', 400);
    }

    $allowed = ['bug', 'improvement', 'usage', 'other'];
    if (!in_array($category, $allowed, true)) {
        $category = 'other';
    }

    $wr_id = dn_insert_inquiry_post($mb, [
        'title' => $title,
        'content' => $content,
        'category' => $category,
        'email' => $email,
    ]);

    dn_json(['ok' => true, 'post' => dn_fetch_inquiry_post($wr_id)], 201);
}

if ($action === 'delete') {
    $id = (int) ($body['id'] ?? 0);
    if ($id <= 0 || !dn_delete_inquiry_post($id, $mb)) {
        dn_json_error('삭제할 수 없습니다.', 400);
    }
    dn_json(['ok' => true]);
}

if ($action === 'answer') {
    if (!dn_is_admin($mb)) {
        dn_json_error('관리자만 답변할 수 있습니다.', 403);
    }
    $id = (int) ($body['id'] ?? 0);
    $answer = trim((string) ($body['answer'] ?? ''));
    if ($id <= 0 || $answer === '') {
        dn_json_error('답변 내용을 입력하세요.', 400);
    }
    if (!dn_answer_inquiry_post($id, $answer)) {
        dn_json_error('답변 처리에 실패했습니다.', 400);
    }
    dn_json(['ok' => true, 'post' => dn_fetch_inquiry_post($id)]);
}

dn_json_error('Unknown action', 400);
