<?php
/**
 * 테스트 공지 1건 생성 (브라우저에서 1회 실행 후 삭제)
 * https://psyr7805db.mycafe24.com/bbs/api/seed_notice.php
 */
require_once __DIR__ . '/init.php';
require_once __DIR__ . '/notice_helpers.php';

$write_table = dn_notice_table();
$bo_table = dn_notice_board();
$exists = sql_fetch("SELECT wr_id FROM {$write_table} WHERE wr_is_comment = 0 LIMIT 1");
if ($exists) {
    dn_json(['ok' => true, 'message' => '이미 공지가 있습니다.', 'wr_id' => (int) $exists['wr_id']]);
}

$min = sql_fetch("SELECT MIN(wr_num) AS min_wr_num FROM {$write_table}");
$wr_num = (int) ($min['min_wr_num'] ?? 0) - 1;
$now = G5_TIME_YMDHIS;
$subject = sql_real_escape_string('동네한바퀴 서비스 오픈 안내');
$content = sql_real_escape_string("동네한바퀴 앱에 오신 것을 환영합니다.\n운동 인증 후 출석과 랭킹에 참여해 보세요.");

$sql = "INSERT INTO {$write_table} SET
    wr_num = '{$wr_num}',
    wr_reply = '',
    wr_comment = 0,
    wr_parent = 0,
    wr_is_comment = 0,
    ca_name = '',
    wr_option = '',
    wr_subject = '{$subject}',
    wr_content = '{$content}',
    wr_link1 = '',
    wr_link2 = '',
    wr_link1_hit = 0,
    wr_link2_hit = 0,
    wr_hit = 0,
    wr_good = 0,
    wr_nogood = 0,
    mb_id = 'admin',
    wr_password = '',
    wr_name = '관리자',
    wr_email = '',
    wr_homepage = '',
    wr_datetime = '{$now}',
    wr_file = 0,
    wr_last = '{$now}',
    wr_ip = '',
    wr_1 = '1',
    wr_2 = '',
    wr_3 = '',
    wr_4 = '',
    wr_5 = '',
    wr_6 = '',
    wr_7 = '',
    wr_8 = '',
    wr_9 = '',
    wr_10 = ''";

sql_query($sql);
$wr_id = (int) sql_insert_id();
sql_query("UPDATE {$write_table} SET wr_parent = '{$wr_id}' WHERE wr_id = '{$wr_id}'");
sql_query("UPDATE {$g5['board_table']} SET bo_count_write = bo_count_write + 1 WHERE bo_table = '{$bo_table}'");

dn_json(['ok' => true, 'message' => '테스트 공지 생성 완료', 'wr_id' => $wr_id]);
