<?php

require_once __DIR__ . '/init.php';

global $g5;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    dn_json_error('POST only', 405);
}

$mb = dn_require_auth();
$body = dn_read_json_body();
$action = (string) ($body['action'] ?? '');

if ($action !== 'update') {
    dn_json_error('Unknown action', 400);
}

$nickname = trim((string) ($body['nickname'] ?? ''));
$profileImage = trim((string) ($body['profileImage'] ?? ''));

if ($nickname === '') {
    dn_json_error('닉네임을 입력하세요.', 400);
}

if ($profileImage !== '' && !preg_match('#^/avatars/#', $profileImage)) {
    dn_json_error('프로필 이미지 경로가 올바르지 않습니다.', 400);
}

$mb_id = sql_real_escape_string((string) $mb['mb_id']);
$nick = sql_real_escape_string($nickname);
$avatar = sql_real_escape_string($profileImage);

$sql = "UPDATE {$g5['member_table']} SET
        mb_nick = '{$nick}',
        mb_7 = '{$avatar}'
        WHERE mb_id = '{$mb_id}'";

sql_query($sql);

$fresh = get_member($mb['mb_id']);
dn_json(['ok' => true, 'user' => dn_map_member($fresh)]);
