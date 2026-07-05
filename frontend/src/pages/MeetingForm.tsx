import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { meetingsApi, usersApi } from '../api/services';
import type { User } from '../types';

interface FormState {
  title: string;
  description: string;
  meeting_date: string;
  location: string;
  meeting_type: string;
  status: string;
  chairman_id: string;
  secretary_id: string;
}

const INIT: FormState = {
  title: '', description: '', meeting_date: '', location: '',
  meeting_type: 'regular', status: 'scheduled',
  chairman_id: '', secretary_id: '',
};

const MEETING_ROOMS = [
  'ห้องประชุมเอราวัณ',
  'ห้องประชุมไอยรา',
  'ห้องประชุมกาสะลอง',
  'ห้องประชุม VIP',
];

const MeetingForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm]       = useState<FormState>(INIT);
  const [users, setUsers]     = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    // โหลด user list สำหรับ dropdown — ไม่ toast ถ้า fail
    usersApi.getList()
      .then(r => setUsers(r.data.data || []))
      .catch(() => setUsers([])); // ถ้าไม่มีสิทธิ์ก็แค่ dropdown ว่าง

    if (isEdit && id) {
      setLoading(true);
      meetingsApi.getById(parseInt(id))
        .then(r => {
          const m = r.data.data;
          if (!m) return;
          setForm({
            title:        m.title        || '',
            description:  m.description  || '',
            meeting_date: m.meeting_date ? m.meeting_date.slice(0, 16) : '',
            location:     m.location     || '',
            meeting_type: m.meeting_type || 'regular',
            status:       m.status       || 'scheduled',
            chairman_id:  m.chairman_id  ? String(m.chairman_id)  : '',
            secretary_id: m.secretary_id ? String(m.secretary_id) : '',
          });
        })
        .catch(() => toast.error('ไม่สามารถโหลดข้อมูลการประชุมได้'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const set = (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('กรุณาระบุชื่อการประชุม'); return; }
    if (!form.meeting_date)  { toast.error('กรุณาระบุวันและเวลาประชุม'); return; }

    setSaving(true);
    try {
      const payload = {
        ...form,
        chairman_id:  form.chairman_id  ? parseInt(form.chairman_id)  : null,
        secretary_id: form.secretary_id ? parseInt(form.secretary_id) : null,
      };

      if (isEdit && id) {
        await meetingsApi.update(parseInt(id), payload);
        toast.success('บันทึกการประชุมสำเร็จ');
        navigate(`/meetings/${id}`);
      } else {
        const res = await meetingsApi.create(payload);
        toast.success('สร้างการประชุมสำเร็จ');
        navigate(`/meetings/${res.data.data.id}`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message
        || err.response?.data?.errors?.[0]?.msg
        || 'บันทึกไม่สำเร็จ กรุณาลองใหม่';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-gray-400 text-sm">กำลังโหลด...</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="page-header">{isEdit ? 'แก้ไขการประชุม' : 'สร้างการประชุมใหม่'}</h1>
        <p className="page-sub">กรอกข้อมูลการประชุมให้ครบถ้วน</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">

        {/* ชื่อการประชุม */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ชื่อการประชุม <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={set('title')}
            className="input-field"
            placeholder="เช่น ประชุมคณะกรรมการบริหาร ครั้งที่ 1/2568"
          />
        </div>

        {/* วันที่ + ประเภท */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              วันที่และเวลา <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={form.meeting_date}
              onChange={set('meeting_date')}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ประเภท</label>
            <select value={form.meeting_type} onChange={set('meeting_type')} className="input-field">
              <option value="regular">ปกติ (Regular)</option>
              <option value="urgent">ด่วน (Urgent)</option>
              <option value="special">พิเศษ (Special)</option>
            </select>
          </div>
        </div>

        {/* สถานที่ + สถานะ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">สถานที่</label>
            <select
              value={MEETING_ROOMS.includes(form.location) ? form.location : (form.location ? 'other' : '')}
              onChange={e => {
                if (e.target.value === 'other') setForm(p => ({ ...p, location: '' }));
                else setForm(p => ({ ...p, location: e.target.value }));
              }}
              className="input-field mb-2"
            >
              <option value="">-- เลือกห้องประชุม --</option>
              {MEETING_ROOMS.map(r => <option key={r} value={r}>{r}</option>)}
              <option value="other">อื่นๆ (ระบุเอง)</option>
            </select>
            {(!MEETING_ROOMS.includes(form.location)) && (
              <input
                type="text"
                value={form.location}
                onChange={set('location')}
                className="input-field"
                placeholder="ระบุสถานที่..."
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
            <select value={form.status} onChange={set('status')} className="input-field">
              <option value="draft">ร่าง</option>
              <option value="scheduled">กำหนดการ</option>
              <option value="ongoing">กำลังประชุม</option>
              <option value="completed">เสร็จสิ้น</option>
              <option value="cancelled">ยกเลิก</option>
            </select>
          </div>
        </div>

        {/* ประธาน + เลขา */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ประธานการประชุม</label>
            <select value={form.chairman_id} onChange={set('chairman_id')} className="input-field">
              <option value="">-- ไม่ระบุ --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.full_name}{u.department ? ` (${u.department})` : ''}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">เลขานุการ</label>
            <select value={form.secretary_id} onChange={set('secretary_id')} className="input-field">
              <option value="">-- ไม่ระบุ --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.full_name}{u.department ? ` (${u.department})` : ''}</option>
              ))}
            </select>
          </div>
        </div>

        {/* รายละเอียด */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียด</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            rows={4}
            className="input-field"
            placeholder="วัตถุประสงค์ หรือรายละเอียดเพิ่มเติม..."
          />
        </div>

        {/* ปุ่ม */}
        <div className="flex gap-3 pt-2 border-t border-gray-100">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'กำลังบันทึก...' : isEdit ? 'บันทึกการเปลี่ยนแปลง' : 'สร้างการประชุม'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            ยกเลิก
          </button>
        </div>

      </form>
    </div>
  );
};

export default MeetingForm;
