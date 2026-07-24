<?php

function dn_inquiry_board(): string
{
    return dn_config()['board_inquiry'] ?? 'dn_inquiry';
}

function dn_inquiry_table(): string
{
    return dn_board_table(dn_inquiry_board());
}

function dn_inquiry_category_label(string $key): string
{
    $map = [
        'bug' => '오류·버그',
        'improvement' => '개선·제안',
        'usage' => '이용 문의',
        'other' => '기타',
    ];
    return $map[$key] ?? '기타';
}

function dn_inquiry_category_key(string $label): string
{
    $map = [
        '오류·버그' => 'bug',
        '개선·제안' => 'improvement',
        '이용 문의' => 'usage',
        '기타' => 'other',
    ];
    return $map[$label] ?? 'other';
}

function dn_map_inquiry_row(array $row): array
{
    $status = (string) ($row['wr_3'] ?: 'pending');
    if (!in_array($status, ['pending', 'answered'], true)) {
        $status = 'pending';
    }

    $category = (string) ($row['wr_1'] ?: '');
    if ($category === '' && !empty($row['ca_name'])) {
        $category = dn_inquiry_category_key((string) $row['ca_name']);
    }

    $post = [
        'id' => (string) $row['wr_id'],
        'userId' => (string) $row['mb_id'],
        'nickname' => (string) ($row['wr_name'] ?: $row['mb_id']),
        'email' => (string) ($row['wr_2'] ?: ''),
        'category' => $category ?: 'other',
        'title' => (string) $row['wr_subject'],
        'content' => (string) $row['wr_content'],
        'status' => $status,
        'createdAt' => date('c', strtotime((string) $row['wr_datetime'])),
    ];

    if ($status === 'answered') {
        if (!empty($row['wr_4'])) {
            $post['answer'] = (string) $row['wr_4'];
        }
        if (!empty($row['wr_5'])) {
            $post['answeredAt'] = date('c', strtotime((string) $row['wr_5']));
        }
    }

    return $post;
}

function dn_insert_inquiry_post(array $mb, array $data): int
{
    global $g5;

    $bo_table = dn_inquiry_board();
    $write_table = dn_inquiry_table();

    $min = sql_fetch("SELECT MIN(wr_num) AS min_wr_num FROM {$write_table}");
    $wr_num = (int) ($min['min_wr_num'] ?? 0) - 1;

    $subject = sql_real_escape_string((string) $data['title']);
    $content = sql_real_escape_string((string) $data['content']);
    $category = (string) ($data['category'] ?? 'other');
    $ca_name = sql_real_escape_string(dn_inquiry_category_label($category));
    $mb_id = sql_real_escape_string((string) $mb['mb_id']);
    $wr_name = sql_real_escape_string((string) ($mb['mb_nick'] ?: $mb['mb_name'] ?: $mb['mb_id']));
    $wr_email = sql_real_escape_string((string) ($data['email'] ?? $mb['mb_email'] ?? ''));
    $wr_ip = sql_real_escape_string((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
    $now = G5_TIME_YMDHIS;

    $wr_1 = sql_real_escape_string($category);
    $wr_2 = sql_real_escape_string($wr_email);
    $wr_3 = 'pending';

    $sql = "INSERT INTO {$write_table} SET
        wr_num = '{$wr_num}',
        wr_reply = '',
        wr_comment = 0,
        wr_parent = 0,
        wr_is_comment = 0,
        ca_name = '{$ca_name}',
        wr_option = 'secret',
        wr_subject = '{$subject}',
        wr_content = '{$content}',
        wr_link1 = '',
        wr_link2 = '',
        wr_link1_hit = 0,
        wr_link2_hit = 0,
        wr_hit = 0,
        wr_good = 0,
        wr_nogood = 0,
        mb_id = '{$mb_id}',
        wr_password = '',
        wr_name = '{$wr_name}',
        wr_email = '{$wr_email}',
        wr_homepage = '',
        wr_datetime = '{$now}',
        wr_file = 0,
        wr_last = '{$now}',
        wr_ip = '{$wr_ip}',
        wr_1 = '{$wr_1}',
        wr_2 = '{$wr_2}',
        wr_3 = '{$wr_3}',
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

    return $wr_id;
}

function dn_fetch_inquiry_post(int $wr_id): ?array
{
    $write_table = dn_inquiry_table();
    $row = sql_fetch("SELECT * FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return null;
    }
    return dn_map_inquiry_row($row);
}

function dn_delete_inquiry_post(int $wr_id, array $mb): bool
{
    global $g5;

    $write_table = dn_inquiry_table();
    $bo_table = dn_inquiry_board();
    $row = sql_fetch("SELECT wr_id, mb_id, wr_3 FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return false;
    }
    if ((string) $row['mb_id'] !== (string) $mb['mb_id']) {
        return false;
    }
    if ((string) ($row['wr_3'] ?: 'pending') !== 'pending') {
        return false;
    }

    sql_query("DELETE FROM {$write_table} WHERE wr_id = '{$wr_id}'");
    sql_query("UPDATE {$g5['board_table']} SET bo_count_write = GREATEST(bo_count_write - 1, 0) WHERE bo_table = '{$bo_table}'");

    return true;
}

function dn_answer_inquiry_post(int $wr_id, string $answer): bool
{
    $write_table = dn_inquiry_table();
    $row = sql_fetch("SELECT wr_id FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return false;
    }

    $now = G5_TIME_YMDHIS;
    $wr_4 = sql_real_escape_string($answer);
    $wr_5 = sql_real_escape_string($now);

    $sql = "UPDATE {$write_table} SET
        wr_3 = 'answered',
        wr_4 = '{$wr_4}',
        wr_5 = '{$wr_5}',
        wr_last = '{$now}'
        WHERE wr_id = '{$wr_id}'";

    sql_query($sql);
    return true;
}
