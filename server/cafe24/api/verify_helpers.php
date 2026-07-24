<?php

function dn_verify_board(): string
{
    return dn_config()['board_verify'] ?? 'dn_verify';
}

function dn_verify_table(): string
{
    global $g5;
    return $g5['write_prefix'] . dn_verify_board();
}

function dn_category_label(string $key): string
{
    $map = [
        'walking' => '걷기',
        'running' => '달리기',
        'strolling' => '산책',
    ];
    return $map[$key] ?? '걷기';
}

function dn_category_key(string $label): string
{
    $map = [
        '걷기' => 'walking',
        '달리기' => 'running',
        '산책' => 'strolling',
    ];
    return $map[$label] ?? 'walking';
}

function dn_map_verify_row(array $row, bool $include_photos = false): array
{
    $payload = [];
    if (!empty($row['wr_content'])) {
        $decoded = json_decode($row['wr_content'], true);
        if (is_array($decoded)) {
            $payload = $decoded;
        }
    }

    $status = (string) ($row['wr_6'] ?: 'pending');
    if (!in_array($status, ['pending', 'approved', 'rejected'], true)) {
        $status = 'pending';
    }

    $category = (string) ($row['wr_1'] ?: '');
    if ($category === '' && !empty($row['ca_name'])) {
        $category = dn_category_key((string) $row['ca_name']);
    }

    $post = [
        'id' => (string) $row['wr_id'],
        'userId' => (string) $row['mb_id'],
        'nickname' => (string) ($row['wr_name'] ?: $row['mb_id']),
        'title' => (string) $row['wr_subject'],
        'category' => $category ?: 'walking',
        'date' => (string) ($row['wr_2'] ?: substr((string) $row['wr_datetime'], 0, 10)),
        'distance' => (int) ($row['wr_3'] ?: 0),
        'startTime' => (string) ($row['wr_4'] ?: '09:00'),
        'endTime' => (string) ($row['wr_5'] ?: '10:00'),
        'photos' => $include_photos ? ($payload['photos'] ?? []) : [],
        'status' => $status,
        'createdAt' => date('c', strtotime((string) $row['wr_datetime'])),
        'updatedAt' => date('c', strtotime((string) ($row['wr_last'] ?: $row['wr_datetime']))),
    ];

    if ($status === 'approved' && !empty($row['wr_8'])) {
        $post['approvedAt'] = date('c', strtotime((string) $row['wr_8']));
    }
    if ($status === 'rejected' && !empty($row['wr_7'])) {
        $post['rejectedReason'] = (string) $row['wr_7'];
    }

    return $post;
}

function dn_encode_verify_content(array $photos): string
{
    return json_encode(['photos' => array_values($photos)], JSON_UNESCAPED_UNICODE);
}

function dn_insert_verify_post(array $mb, array $data): int
{
    global $g5;

    $bo_table = dn_verify_board();
    $write_table = dn_verify_table();

    $min = sql_fetch("SELECT MIN(wr_num) AS min_wr_num FROM {$write_table}");
    $wr_num = (int) ($min['min_wr_num'] ?? 0) - 1;

    $subject = sql_real_escape_string((string) $data['title']);
    $content = sql_real_escape_string(dn_encode_verify_content($data['photos'] ?? []));
    $ca_name = sql_real_escape_string(dn_category_label((string) $data['category']));
    $mb_id = sql_real_escape_string((string) $mb['mb_id']);
    $wr_name = sql_real_escape_string((string) ($mb['mb_nick'] ?: $mb['mb_name'] ?: $mb['mb_id']));
    $wr_ip = sql_real_escape_string((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
    $now = G5_TIME_YMDHIS;

    $wr_1 = sql_real_escape_string((string) $data['category']);
    $wr_2 = sql_real_escape_string((string) $data['date']);
    $wr_3 = sql_real_escape_string((string) (int) $data['distance']);
    $wr_4 = sql_real_escape_string((string) $data['startTime']);
    $wr_5 = sql_real_escape_string((string) $data['endTime']);
    $wr_6 = 'pending';

    $sql = "INSERT INTO {$write_table} SET
        wr_num = '{$wr_num}',
        wr_reply = '',
        wr_comment = 0,
        wr_parent = 0,
        wr_is_comment = 0,
        ca_name = '{$ca_name}',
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
        mb_id = '{$mb_id}',
        wr_password = '',
        wr_name = '{$wr_name}',
        wr_email = '',
        wr_homepage = '',
        wr_datetime = '{$now}',
        wr_file = 0,
        wr_last = '{$now}',
        wr_ip = '{$wr_ip}',
        wr_1 = '{$wr_1}',
        wr_2 = '{$wr_2}',
        wr_3 = '{$wr_3}',
        wr_4 = '{$wr_4}',
        wr_5 = '{$wr_5}',
        wr_6 = '{$wr_6}',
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

function dn_fetch_verify_post(int $wr_id, bool $include_photos = true): ?array
{
    $write_table = dn_verify_table();
    $row = sql_fetch("SELECT * FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return null;
    }
    return dn_map_verify_row($row, $include_photos);
}

function dn_update_verify_post(int $wr_id, array $mb, array $data): bool
{
    $write_table = dn_verify_table();
    $row = sql_fetch("SELECT * FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return false;
    }
    if ((string) $row['mb_id'] !== (string) $mb['mb_id']) {
        return false;
    }
    if ((string) ($row['wr_6'] ?: 'pending') !== 'pending') {
        return false;
    }

    $subject = sql_real_escape_string((string) $data['title']);
    $content = sql_real_escape_string(dn_encode_verify_content($data['photos'] ?? []));
    $ca_name = sql_real_escape_string(dn_category_label((string) $data['category']));
    $wr_1 = sql_real_escape_string((string) $data['category']);
    $wr_2 = sql_real_escape_string((string) $data['date']);
    $wr_3 = sql_real_escape_string((string) (int) $data['distance']);
    $wr_4 = sql_real_escape_string((string) $data['startTime']);
    $wr_5 = sql_real_escape_string((string) $data['endTime']);
    $now = G5_TIME_YMDHIS;

    $sql = "UPDATE {$write_table} SET
        wr_subject = '{$subject}',
        wr_content = '{$content}',
        ca_name = '{$ca_name}',
        wr_1 = '{$wr_1}',
        wr_2 = '{$wr_2}',
        wr_3 = '{$wr_3}',
        wr_4 = '{$wr_4}',
        wr_5 = '{$wr_5}',
        wr_last = '{$now}'
        WHERE wr_id = '{$wr_id}'";

    sql_query($sql);
    return true;
}

function dn_duration_seconds(string $start, string $end): int
{
    if (!preg_match('/^(\d{1,2}):(\d{2})$/', $start, $sm) || !preg_match('/^(\d{1,2}):(\d{2})$/', $end, $em)) {
        return 0;
    }

    $start_sec = ((int) $sm[1]) * 3600 + ((int) $sm[2]) * 60;
    $end_sec = ((int) $em[1]) * 3600 + ((int) $em[2]) * 60;
    if ($end_sec < $start_sec) {
        $end_sec += 86400;
    }

    return max(0, $end_sec - $start_sec);
}

function dn_calc_streak(string $mb_id): int
{
    $write_table = dn_verify_table();
    $mb_id_esc = sql_real_escape_string($mb_id);
    $sql = "SELECT DISTINCT wr_2 AS d
            FROM {$write_table}
            WHERE mb_id = '{$mb_id_esc}'
              AND wr_is_comment = 0
              AND wr_6 = 'approved'
              AND wr_2 <> ''
            ORDER BY d DESC";
    $result = sql_query($sql);

    $dates = [];
    while ($row = sql_fetch_array($result)) {
        $dates[] = (string) $row['d'];
    }
    if (!$dates) {
        return 0;
    }

    $today = date('Y-m-d');
    $yesterday = date('Y-m-d', strtotime('-1 day'));
    $anchor = in_array($today, $dates, true)
        ? $today
        : (in_array($yesterday, $dates, true) ? $yesterday : '');

    if ($anchor === '') {
        return 0;
    }

    $set = array_flip($dates);
    $streak = 0;
    $cursor = $anchor;
    while (isset($set[$cursor])) {
        $streak++;
        $cursor = date('Y-m-d', strtotime($cursor . ' -1 day'));
    }

    return $streak;
}

function dn_apply_verify_approval(array $row): void
{
    global $g5;

    $mb_id = (string) ($row['mb_id'] ?? '');
    if ($mb_id === '') {
        return;
    }

    $distance = (int) ($row['wr_3'] ?? 0);
    $duration = dn_duration_seconds((string) ($row['wr_4'] ?? ''), (string) ($row['wr_5'] ?? ''));
    $streak = dn_calc_streak($mb_id);

    $mb_id_esc = sql_real_escape_string($mb_id);
    $sql = "UPDATE {$g5['member_table']} SET
            mb_2 = '{$streak}',
            mb_3 = mb_3 + {$distance},
            mb_4 = mb_4 + {$duration},
            mb_5 = mb_5 + 1
            WHERE mb_id = '{$mb_id_esc}'";
    sql_query($sql);
}

function dn_moderate_verify_post(int $wr_id, string $status, ?string $reason = null): bool
{
    $write_table = dn_verify_table();
    $row = sql_fetch("SELECT * FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return false;
    }

    $was_pending = ((string) ($row['wr_6'] ?: 'pending')) === 'pending';
    $now = G5_TIME_YMDHIS;
    $wr_6 = sql_real_escape_string($status);
    $wr_7 = sql_real_escape_string($reason ?: '');
    $wr_8 = $status === 'approved' ? "'{$now}'" : "''";

    $sql = "UPDATE {$write_table} SET
        wr_6 = '{$wr_6}',
        wr_7 = '{$wr_7}',
        wr_8 = {$wr_8},
        wr_last = '{$now}'
        WHERE wr_id = '{$wr_id}'";

    sql_query($sql);

    if ($status === 'approved' && $was_pending) {
        $row['wr_6'] = 'approved';
        dn_apply_verify_approval($row);
    }

    return true;
}
