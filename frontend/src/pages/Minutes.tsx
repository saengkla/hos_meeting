import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { minutesApi, meetingsApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import type { MeetingMinutes, Meeting } from '../types';
import { formatDateTime } from '../utils/helpers';

const Minutes: React.FC = () => {
  const { meetingId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [meeting, setMeeting]   = useState<Meeting | null>(null);
  const [minutes, setMinutes]   = useState<MeetingMinutes | null>(null);
  const [content, setContent]   = useState('');
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    if (!meetingId) return;
    const id = parseInt(meetingId);
    Promise.all([
      meetingsApi.getById(id),
      minutesApi.getByMeeting(id),
    ]).then(([mRes, minRes]) => {
      setMeeting(mRes.data.data);
      const m = minRes.data.data;
      setMinutes(m);
      setContent(m?.content || '');
    }).catch(() => toast.error('โหลดข้อมูลล้มเหลว'))
      .finally(() => setLoading(false));
  }, [meetingId]);

  const handleSave = async (status = 'draft') => {
    if (!meetingId) return;
    setSaving(true);
    try {
      if (minutes) {
        await minutesApi.update(parseInt(meetingId), { content, status });
        toast.success('บันทึกรายงานสำเร็จ');
      } else {
        const res = await minutesApi.create(parseInt(meetingId), { content });
        toast.success('สร้างรายงานสำเร็จ');
        const minRes = await minutesApi.getByMeeting(parseInt(meetingId));
        setMinutes(minRes.data.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'บันทึกล้มเหลว');
    } finally { setSaving(false); }
  };

  const handleApprove = async () => {
    if (!meetingId || !window.confirm('ยืนยันการอนุมัติรายงาน?')) return;
    try {
      await minutesApi.approve(parseInt(meetingId));
      toast.success('อนุมัติรายงานสำเร็จ');
      const minRes = await minutesApi.getByMeeting(parseInt(meetingId));
      setMinutes(minRes.data.data);
    } catch { toast.error('ล้มเหลว'); }
  };

  if (loading) return <div className="text-center py-16 text-gray-400 text-sm">กำลังโหลด...</div>;

  const canEdit = user?.role === 'admin' || user?.role === 'secretary';
  const isApproved = minutes?.status === 'approved';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="page-header">รายงานการประชุม</h1>
          {meeting && (
            <p className="page-sub">{meeting.title} · {formatDateTime(meeting.meeting_date)}</p>
          )}
        </div>
        <button onClick={() => navigate(`/meetings/${meetingId}`)} className="btn-secondary text-sm">
          ← กลับ
        </button>
      </div>

      {/* Status bar */}
      {minutes && (
        <div className={`card p-3 mb-4 flex items-center justify-between text-sm ${
          isApproved ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'
        }`}>
          <span className={isApproved ? 'text-green-700' : 'text-amber-700'}>
            {isApproved
              ? `✓ อนุมัติแล้ว โดย ${minutes.approved_by_name} เมื่อ ${formatDateTime(minutes.approved_at)}`
              : `สถานะ: ${minutes.status === 'draft' ? 'ร่าง' : 'รอการอนุมัติ'}`}
          </span>
          {canEdit && !isApproved && minutes.status !== 'approved' && (
            <button onClick={handleApprove} className="btn-primary text-xs py-1 px-3">
              อนุมัติรายงาน
            </button>
          )}
        </div>
      )}

      {/* Editor */}
      <div className="card p-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          เนื้อหารายงานการประชุม
          {isApproved && <span className="text-xs text-gray-400 ml-2">(อนุมัติแล้ว ไม่สามารถแก้ไข)</span>}
        </label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          disabled={!canEdit || isApproved}
          rows={20}
          placeholder={`รายงานการประชุม\n\nการประชุม: ${meeting?.title || ''}\nวันที่: ...\nสถานที่: ...\n\nผู้เข้าร่วม:\n1. ...\n\nวาระที่ 1: ...\n\nมติที่ประชุม:\n- ...\n\nปิดประชุม: ...`}
          className="input-field font-mono text-xs leading-relaxed resize-y disabled:bg-gray-50 disabled:text-gray-500"
        />

        {canEdit && !isApproved && (
          <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
            <button onClick={() => handleSave('draft')} disabled={saving} className="btn-secondary text-sm">
              {saving ? 'กำลังบันทึก...' : 'บันทึกร่าง'}
            </button>
            <button onClick={() => handleSave('pending_approval')} disabled={saving} className="btn-primary text-sm">
              ส่งอนุมัติ
            </button>
          </div>
        )}
      </div>

      {/* Metadata */}
      {minutes && (
        <div className="mt-4 text-xs text-gray-400 text-right">
          สร้างโดย {minutes.created_by_name} · อัปเดต {formatDateTime(minutes.updated_at)}
        </div>
      )}
    </div>
  );
};

export default Minutes;
