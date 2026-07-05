import { format, parseISO, isValid } from 'date-fns';
import { th } from 'date-fns/locale';

export const formatDate = (
  dateStr: string | undefined | null,
  fmt = 'dd MMM yyyy'
): string => {
  if (!dateStr) return '-';
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr as any);
    return isValid(d) ? format(d, fmt, { locale: th }) : '-';
  } catch {
    return '-';
  }
};

export const formatDateTime = (dateStr: string | undefined | null): string =>
  formatDate(dateStr, 'dd MMM yyyy HH:mm น.');

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const getMeetingTypeThai = (type: string): string => {
  const map: Record<string, string> = { regular: 'ปกติ', urgent: 'ด่วน', special: 'พิเศษ' };
  return map[type] || type;
};

export const getMeetingStatusThai = (status: string): string => {
  const map: Record<string, string> = {
    draft: 'ร่าง', scheduled: 'กำหนดการ', ongoing: 'กำลังประชุม',
    completed: 'เสร็จสิ้น', cancelled: 'ยกเลิก',
  };
  return map[status] || status;
};

export const getMeetingStatusColor = (status: string): string => {
  const map: Record<string, string> = {
    draft: 'badge-gray', scheduled: 'badge-blue', ongoing: 'badge-purple',
    completed: 'badge-green', cancelled: 'badge-red',
  };
  return map[status] || 'badge-gray';
};

export const getPriorityThai = (p: string): string => {
  const map: Record<string, string> = { low: 'ต่ำ', medium: 'กลาง', high: 'สูง', urgent: 'เร่งด่วน' };
  return map[p] || p;
};

export const getActionStatusThai = (s: string): string => {
  const map: Record<string, string> = {
    open: 'เปิด', in_progress: 'กำลังทำ', done: 'เสร็จแล้ว', cancelled: 'ยกเลิก',
  };
  return map[s] || s;
};

export const getInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] || '') + (parts[1][0] || '');
  return name.substring(0, 2).toUpperCase();
};

export const getRoleThai = (role: string): string => {
  const map: Record<string, string> = {
    admin: 'ผู้ดูแลระบบ', secretary: 'ผู้ประสานงาน', user: 'ผู้ใช้ทั่วไป',
  };
  return map[role] || role;
};
