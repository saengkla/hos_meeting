import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { actionItemsApi, usersApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import type { ActionItem, ActionStatus } from '../types';
import { formatDate, getPriorityThai, getActionStatusThai } from '../utils/helpers';

interface EditForm {
  description: string;
  assigned_to: string;
  due_date: string;
  priority: string;
  status: string;
}

const BLANK_FORM: EditForm = {
  description: '', assigned_to: '', due_date: '', priority: 'medium', status: 'open'
};

const ActionItems: React.FC = () => {
  const { user } = useAuth();
  const canEdit = user?.role === 'admin' || user?.role === 'secretary';

  const [items, setItems]       = useState<ActionItem[]>([]);
  const [users, setUsers]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<ActionStatus | ''>(
    (searchParams.get('status') as ActionStatus) || ''
  );
  const [editItem, setEditItem] = useState<ActionItem | null>(null);
  const [form, setForm]         = useState<EditForm>(BLANK_FORM);
  const [saving, setSaving]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter) params.status = filter;
      const res = await actionItemsApi.getAll(params);
      setItems(res.data.data || []);
    } catch { toast.error('โหลดข้อมูลล้มเหลว'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  useEffect(() => {
    if (canEdit) {
      usersApi.getList().then(r => setUsers(r.data.data || [])).catch(() => {});
    }
  }, [canEdit]);

  const openEdit = (ai: ActionItem) => {
    setEditItem(ai);
    setForm({
      description:  ai.description,
      assigned_to:  ai.assigned_to ? String(ai.assigned_to) : '',
      due_date:     ai.due_date    ? ai.due_date.slice(0, 10) : '',
      priority:     ai.priority,
      status:       ai.status,
    });
  };

  const handleSave = async () => {
    if (!editItem || !form.description.trim()) { toast.error('กรุณาระบุภารกิจ'); return; }
    setSaving(true);
    try {
      await actionItemsApi.update(editItem.id, {
        description:  form.description,
        assigned_to:  form.assigned_to  ? parseInt(form.assigned_to)  : null,
        due_date:     form.due_date     || null,
        priority:     form.priority,
        status:       form.status,
        agenda_id:    editItem.agenda_id || null,
      });
      toast.success('บันทึกสำเร็จ');
      setEditItem(null);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'บันทึกล้มเหลว');
    } finally { setSaving(false); }
  };

  const handleStatus = async (id: number, status: string) => {
    try {
      await actionItemsApi.updateStatus(id, status);
      setItems(prev => prev.map(a => a.id === id ? { ...a, status: status as ActionStatus } : a));
      toast.success('อัปเดตสถานะสำเร็จ');
    } catch { toast.error('ล้มเหลว'); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('ยืนยันการลบ?')) return;
    try {
      await actionItemsApi.remove(id);
      setItems(prev => prev.filter(a => a.id !== id));
      toast.success('ลบสำเร็จ');
    } catch { toast.error('ลบไม่สำเร็จ'); }
  };

  const open       = items.filter(a => a.status === 'open').length;
  const inProgress = items.filter(a => a.status === 'in_progress').length;
  const done       = items.filter(a => a.status === 'done').length;
  const overdue    = items.filter(a =>
    a.due_date && new Date(a.due_date) < new Date()
    && a.status !== 'done' && a.status !== 'cancelled'
  ).length;

  const set = (k: keyof EditForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-header">Action Items</h1>
        <p className="page-sub">ภารกิจและมติทั้งหมดจากการประชุม</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'เปิดอยู่',       value: open,       color: 'text-blue-600' },
          { label: 'กำลังดำเนินการ', value: inProgress, color: 'text-amber-600' },
          { label: 'เสร็จแล้ว',      value: done,       color: 'text-green-600' },
          { label: 'เกินกำหนด',      value: overdue,    color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <div className="text-sm text-gray-500 mb-1">{s.label}</div>
            <div className={`text-2xl font-semibold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="card p-4 mb-4">
        <select value={filter} onChange={e => setFilter(e.target.value as any)} className="input-field w-48">
          <option value="">ทุกสถานะ</option>
          <option value="open">เปิด</option>
          <option value="in_progress">กำลังทำ</option>
          <option value="done">เสร็จแล้ว</option>
          <option value="cancelled">ยกเลิก</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400">กำลังโหลด...</div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-3xl mb-2">📋</p>
            <p className="text-gray-500 font-medium">ไม่พบ Action Items</p>
            <p className="text-sm text-gray-400 mt-1">เลขาฯ หรือ Admin สร้างได้ในหน้ารายละเอียดการประชุม</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">ภารกิจ / มติ</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden sm:table-cell">การประชุม</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden md:table-cell">ผู้รับผิดชอบ</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden lg:table-cell">ครบกำหนด</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden sm:table-cell">ความสำคัญ</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">สถานะ</th>
                  <th className="px-4 py-3 w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map(ai => {
                  const isOverdue = ai.due_date
                    && new Date(ai.due_date) < new Date()
                    && ai.status !== 'done' && ai.status !== 'cancelled';
                  return (
                    <tr key={ai.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-gray-800 font-medium leading-snug">{ai.description}</p>
                        {ai.agenda_title && (
                          <p className="text-xs text-gray-400 mt-0.5">วาระ: {ai.agenda_title}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell max-w-[160px]">
                        <p className="truncate">{ai.meeting_title || '-'}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                        {ai.assigned_to_name
                          ? <span className="flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                                {ai.assigned_to_name.charAt(0)}
                              </span>
                              <span className="truncate max-w-[100px]">{ai.assigned_to_name}</span>
                            </span>
                          : <span className="text-gray-300">ไม่ระบุ</span>
                        }
                      </td>
                      <td className={`px-4 py-3 text-sm hidden lg:table-cell font-medium ${isOverdue ? 'text-red-500' : 'text-gray-600'}`}>
                        {ai.due_date
                          ? <span className="flex items-center gap-1">
                              {isOverdue && '⚠️'} {formatDate(ai.due_date)}
                            </span>
                          : <span className="text-gray-300">ไม่ระบุ</span>
                        }
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={`badge ${
                          ai.priority === 'urgent' ? 'badge-red'   :
                          ai.priority === 'high'   ? 'badge-amber' :
                          ai.priority === 'medium' ? 'badge-blue'  : 'badge-gray'
                        }`}>{getPriorityThai(ai.priority)}</span>
                      </td>
                      <td className="px-4 py-3">
                        {canEdit ? (
                          <select
                            value={ai.status}
                            onChange={e => handleStatus(ai.id, e.target.value)}
                            className={`text-sm border rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-400 ${
                              ai.status === 'done'        ? 'bg-green-50 border-green-200 text-green-700' :
                              ai.status === 'in_progress' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                              ai.status === 'cancelled'   ? 'bg-gray-100 border-gray-200 text-gray-500'  :
                                                            'bg-white border-gray-200 text-gray-700'
                            }`}
                          >
                            <option value="open">เปิด</option>
                            <option value="in_progress">กำลังทำ</option>
                            <option value="done">เสร็จแล้ว</option>
                            <option value="cancelled">ยกเลิก</option>
                          </select>
                        ) : (
                          <span className={`badge ${
                            ai.status === 'done'        ? 'badge-green' :
                            ai.status === 'in_progress' ? 'badge-amber' :
                            ai.status === 'cancelled'   ? 'badge-gray'  : 'badge-blue'
                          }`}>
                            {ai.status === 'open'        ? 'เปิด'        :
                             ai.status === 'in_progress' ? 'กำลังทำ'    :
                             ai.status === 'done'        ? 'เสร็จแล้ว'  : 'ยกเลิก'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {canEdit && (
                            <button
                              onClick={() => openEdit(ai)}
                              className="text-sm text-primary-600 hover:text-primary-800 hover:underline transition-colors"
                            >แก้ไข</button>
                          )}
                          {canEdit && (
                            <button
                              onClick={() => handleDelete(ai.id)}
                              className="text-sm text-red-400 hover:text-red-600 hover:underline transition-colors"
                            >ลบ</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setEditItem(null)}
          />
          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-lg">แก้ไข Action Item</h2>
              <button
                onClick={() => setEditItem(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-xl"
              >×</button>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-4">
              {/* ภารกิจ */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ภารกิจ / มติ <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={set('description')}
                  className="input-field"
                  placeholder="รายละเอียดภารกิจ..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* ผู้รับผิดชอบ */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ผู้รับผิดชอบ</label>
                  <select value={form.assigned_to} onChange={set('assigned_to')} className="input-field">
                    <option value="">-- ไม่ระบุ --</option>
                    {users.map((u: any) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name}{u.department ? ` (${u.department})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ความสำคัญ */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ความสำคัญ</label>
                  <select value={form.priority} onChange={set('priority')} className="input-field">
                    <option value="low">ต่ำ</option>
                    <option value="medium">กลาง</option>
                    <option value="high">สูง</option>
                    <option value="urgent">เร่งด่วน</option>
                  </select>
                </div>

                {/* ครบกำหนด */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ครบกำหนด</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={set('due_date')}
                    className="input-field"
                  />
                </div>

                {/* สถานะ */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                  <select value={form.status} onChange={set('status')} className="input-field">
                    <option value="open">เปิด</option>
                    <option value="in_progress">กำลังทำ</option>
                    <option value="done">เสร็จแล้ว</option>
                    <option value="cancelled">ยกเลิก</option>
                  </select>
                </div>
              </div>

              {/* Meeting info (read-only) */}
              {editItem.meeting_title && (
                <div className="bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-500">
                  📅 การประชุม: <span className="text-gray-700 font-medium">{editItem.meeting_title}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex-1 justify-center"
              >
                {saving ? 'กำลังบันทึก...' : '💾 บันทึกการแก้ไข'}
              </button>
              <button
                onClick={() => setEditItem(null)}
                className="btn-secondary px-6"
              >ยกเลิก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionItems;
