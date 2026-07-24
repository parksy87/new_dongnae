<?php

require_once __DIR__ . '/init.php';
require_once __DIR__ . '/notice_helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    dn_json_error('Method not allowed', 405);
}

dn_require_auth();

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($id > 0) {
    $post = dn_fetch_notice_post($id);
    if (!$post) {
        dn_json_error('공지를 찾을 수 없습니다.', 404);
    }
    dn_json(['ok' => true, 'post' => $post]);
}

dn_json(['ok' => true, 'posts' => dn_list_notice_posts()]);
