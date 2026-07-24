<?php

function dn_ranking_period_start(string $period): string
{
    if ($period === 'monthly') {
        return date('Y-m-01');
    }

    $day = (int) date('N');
    return date('Y-m-d', strtotime('-' . ($day - 1) . ' days'));
}

function dn_member_profile_image(array $mb): string
{
    if (!empty($mb['mb_7'])) {
        return (string) $mb['mb_7'];
    }
    return '';
}

function dn_fetch_ranking(string $metric, string $period): array
{
    global $g5;

    $write_table = dn_verify_table();
    $member_table = $g5['member_table'];
    $start = sql_real_escape_string(dn_ranking_period_start($period));

    $order = $metric === 'attendance'
        ? 'attendance_count DESC, total_distance DESC'
        : 'total_distance DESC, attendance_count DESC';

    $sql = "SELECT mb_id,
                   MAX(wr_name) AS wr_name,
                   SUM(CAST(wr_3 AS UNSIGNED)) AS total_distance,
                   COUNT(DISTINCT wr_2) AS attendance_count
            FROM {$write_table}
            WHERE wr_is_comment = 0
              AND wr_6 = 'approved'
              AND wr_2 >= '{$start}'
            GROUP BY mb_id
            ORDER BY {$order}
            LIMIT 50";

    $result = sql_query($sql);
    $entries = [];
    $rank = 1;

    while ($row = sql_fetch_array($result)) {
        $mb_id = (string) $row['mb_id'];
        $mb = get_member($mb_id);
        $nickname = !empty($mb['mb_nick'])
            ? (string) $mb['mb_nick']
            : ((string) ($row['wr_name'] ?: $mb_id));
        $avatar = dn_member_profile_image(is_array($mb) ? $mb : []);

        $entries[] = [
            'userId' => $mb_id,
            'nickname' => $nickname,
            'profileImage' => $avatar,
            'totalDistance' => (int) ($row['total_distance'] ?: 0),
            'attendanceCount' => (int) ($row['attendance_count'] ?: 0),
            'rank' => $rank++,
        ];
    }

    return $entries;
}
