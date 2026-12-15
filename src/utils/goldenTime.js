export function formatDateStr(yyyymmdd) {
  if (!yyyymmdd || String(yyyymmdd).length !== 8) return '-';
  const str = String(yyyymmdd);
  return `${str.slice(0, 4)}.${str.slice(4, 6)}.${str.slice(6, 8)}`;
}

export function getGoldenTimeInfo(noticeEdt) {
  if (!noticeEdt || String(noticeEdt).length !== 8) {
    return { isUrgent: false, diffDays: 999, label: '기한미정', level: 'normal' };
  }

  const str = String(noticeEdt);
  const year = Number(str.slice(0, 4));
  const month = Number(str.slice(4, 6)) - 1;
  const day = Number(str.slice(6, 8));

  const endDate = new Date(year, month, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffDays = Math.round((endDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { isUrgent: false, diffDays, label: '공고종료', level: 'expired' };
  }
  if (diffDays === 0) {
    return { isUrgent: true, diffDays: 0, label: '오늘 마감 (D-Day)', level: 'critical' };
  }
  if (diffDays === 1) {
    return { isUrgent: true, diffDays: 1, label: '긴급 D-1', level: 'critical' };
  }
  if (diffDays <= 3) {
    return { isUrgent: true, diffDays, label: `마감 D-${diffDays}`, level: 'warning' };
  }
  return { isUrgent: false, diffDays, label: `D-${diffDays}`, level: 'normal' };
}