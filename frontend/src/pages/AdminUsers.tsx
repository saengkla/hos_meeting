import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { usersApi } from '../api/services';
import type { User, Role } from '../types';
import { formatDate, getRoleThai } from '../utils/helpers';

const BLANK = {
  employee_id: '', full_name: '', email: '', password: '',
  role: 'user' as Role, department: '', phone: ''
};

// ── Edit Modal ──────────────────────────────────────────────
const EditModal: React.FC<{
  user: User;
  onClose: () => void;
  onSaved: () => void;
}> = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({
    full_name:   user.full_name,
    email:       user.email,
    role:        user.role as string,
    department:  user.department || '',
    phone:       user.phone      || '',
    is_active:   String(user.is_active),
  });
  const [saving, setSaving] = useState(false);

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await usersApi.update(user.id, {
        ...form,
        is_active: parseInt(form.is_active),
      });
      toast.success('บันทึกข้อมูลสำเร็จ');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'บันทึกล้มเหลว');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-lg">แก้ไขข้อมูลผู้ใช้งาน</h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 text-xl">×</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล *</label>
              <input type="text" value={form.full_name} onChange={set('full_name')} className="input-field" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล *</label>
              <input type="email" value={form.email} onChange={set('email')} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">แผนก</label>
              <input type="text" value={form.department} onChange={set('department')} className="input-field" placeholder="เช่น ฝ่ายการพยาบาล" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทร</label>
              <input type="text" value={form.phone} onChange={set('phone')} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">บทบาท</label>
              <select value={form.role} onChange={set('role')} className="input-field">
                <option value="user">ผู้ใช้ทั่วไป</option>
                <option value="secretary">ผู้ประสานงาน</option>
                <option value="admin">ผู้ดูแลระบบ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">สถานะบัญชี</label>
              <select value={form.is_active} onChange={set('is_active')} className="input-field">
                <option value="1">ใช้งาน</option>
                <option value="0">ระงับ</option>
              </select>
            </div>
          </div>
          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
            รหัสพนักงาน: <strong>{user.employee_id}</strong> · สร้างเมื่อ: {formatDate(user.created_at)}
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? 'กำลังบันทึก...' : '💾 บันทึก'}
          </button>
          <button onClick={onClose} className="btn-secondary px-5">ยกเลิก</button>
        </div>
      </div>
    </div>
  );
};

// ── Reset Password Modal ─────────────────────────────────────
const ResetPasswordModal: React.FC<{
  user: User;
  onClose: () => void;
}> = ({ user, onClose }) => {
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving]   = useState(false);
  const [show, setShow]       = useState(false);

  const handleReset = async () => {
    if (!newPass || newPass.length < 6) {
      toast.error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return;
    }
    if (newPass !== confirm) {
      toast.error('รหัสผ่านไม่ตรงกัน'); return;
    }
    setSaving(true);
    try {
      await usersApi.resetPassword(user.id, newPass);
      toast.success(`รีเซ็ตรหัสผ่านของ ${user.full_name} สำเร็จ`);
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'ล้มเหลว');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-lg">🔑 รีเซ็ตรหัสผ่าน</h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 text-xl">×</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
            กำลังรีเซ็ตรหัสผ่านของ: <strong>{user.full_name}</strong>
            <br/><span className="text-xs text-amber-600">รหัสพนักงาน: {user.employee_id}</span>
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่านใหม่ *</label>
            <input
              type={show ? 'text' : 'password'}
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              placeholder="อย่างน้อย 6 ตัวอักษร"
              className="input-field pr-10"
            />
            <button type="button" onClick={() => setShow(s => !s)}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600 text-sm">
              {show ? '🙈' : '👁️'}
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ยืนยันรหัสผ่าน *</label>
            <input
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              className={`input-field ${confirm && newPass !== confirm ? 'border-red-400' : ''}`}
            />
            {confirm && newPass !== confirm && (
              <p className="text-xs text-red-500 mt-1">รหัสผ่านไม่ตรงกัน</p>
            )}
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={handleReset}
            disabled={saving || !newPass || newPass !== confirm}
            className="btn-primary flex-1 justify-center disabled:opacity-50"
          >
            {saving ? 'กำลังรีเซ็ต...' : '🔑 รีเซ็ตรหัสผ่าน'}
          </button>
          <button onClick={onClose} className="btn-secondary px-5">ยกเลิก</button>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ────────────────────────────────────────────────
const AdminUsers: React.FC = () => {
  const [users, setUsers]         = useState<User[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser]   = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [form, setForm]           = useState(BLANK);
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await usersApi.getAll();
      setUsers(res.data.data || []);
    } catch { toast.error('โหลดข้อมูลล้มเหลว'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employee_id || !form.full_name || !form.email || !form.password) {
      toast.error('กรุณากรอกข้อมูลให้ครบ'); return;
    }
    setSaving(true);
    try {
      await usersApi.create(form);
      toast.success('สร้างบัญชีสำเร็จ');
      setForm(BLANK);
      setShowCreate(false);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'บันทึกล้มเหลว');
    } finally { setSaving(false); }
  };

  const handleDeactivate = async (u: User) => {
    const action = u.is_active ? 'ระงับ' : 'เปิดใช้งาน';
    if (!window.confirm(`ยืนยัน${action}บัญชี "${u.full_name}"?`)) return;
    try {
      await usersApi.update(u.id, { ...u, is_active: u.is_active ? 0 : 1 });
      toast.success(`${action}บัญชีสำเร็จ`);
      load();
    } catch { toast.error('ล้มเหลว'); }
  };

  const filtered = users.filter(u =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.employee_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-header">จัดการผู้ใช้งาน</h1>
          <p className="page-sub">{users.length} บัญชีในระบบ</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary">
          {showCreate ? 'ยกเลิก' : '+ เพิ่มผู้ใช้'}
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card p-5 mb-5 space-y-4">
          <h2 className="font-semibold text-gray-700">ข้อมูลผู้ใช้ใหม่</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">รหัสพนักงาน *</label>
              <input type="text" value={form.employee_id} onChange={set('employee_id')}
                className="input-field" placeholder="EMP001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อ-นามสกุล *</label>
              <input type="text" value={form.full_name} onChange={set('full_name')}
                className="input-field" placeholder="นพ.สมชาย ใจดี" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">อีเมล *</label>
              <input type="email" value={form.email} onChange={set('email')}
                className="input-field" placeholder="name@sirindhorn.go.th" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">รหัสผ่าน *</label>
              <input type="password" value={form.password} onChange={set('password')}
                className="input-field" placeholder="อย่างน้อย 6 ตัวอักษร" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">แผนก</label>
              <input type="text" value={form.department} onChange={set('department')}
                className="input-field" placeholder="ฝ่ายการพยาบาล" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">บทบาท</label>
              <select value={form.role} onChange={set('role')} className="input-field">
                <option value="user">ผู้ใช้ทั่วไป</option>
                <option value="secretary">ผู้ประสานงาน</option>
                <option value="admin">ผู้ดูแลระบบ</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'กำลังบันทึก...' : 'สร้างบัญชี'}
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
              ยกเลิก
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="card p-4 mb-4">
        <input type="text" placeholder="ค้นหาชื่อ อีเมล หรือรหัสพนักงาน..."
          value={search} onChange={e => setSearch(e.target.value)} className="input-field" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400">กำลังโหลด...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">รหัส</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">ชื่อ-นามสกุล</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden md:table-cell">อีเมล</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden sm:table-cell">แผนก</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">บทบาท</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">สถานะ</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(u => (
                  <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${!u.is_active ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3 text-sm text-gray-500 font-mono">{u.employee_id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{u.full_name}</p>
                      {u.phone && <p className="text-xs text-gray-400">{u.phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{u.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell">{u.department || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${
                        u.role === 'admin'     ? 'badge-red'  :
                        u.role === 'secretary' ? 'badge-blue' : 'badge-gray'
                      }`}>{getRoleThai(u.role)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.is_active ? 'badge-green' : 'badge-gray'}`}>
                        {u.is_active ? 'ใช้งาน' : 'ระงับ'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        {/* แก้ไข */}
                        <button
                          onClick={() => setEditUser(u)}
                          className="text-sm text-primary-600 hover:text-primary-800 hover:underline transition-colors"
                        >แก้ไข</button>
                        {/* รีเซ็ตรหัสผ่าน */}
                        <button
                          onClick={() => setResetUser(u)}
                          className="text-sm text-amber-500 hover:text-amber-700 hover:underline transition-colors"
                          title="รีเซ็ตรหัสผ่าน"
                        >🔑 รหัสผ่าน</button>
                        {/* ระงับ/เปิดใช้ */}
                        <button
                          onClick={() => handleDeactivate(u)}
                          className={`text-sm hover:underline transition-colors ${
                            u.is_active
                              ? 'text-red-400 hover:text-red-600'
                              : 'text-green-500 hover:text-green-700'
                          }`}
                        >{u.is_active ? 'ระงับ' : 'เปิดใช้'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editUser && (
        <EditModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSaved={load}
        />
      )}

      {/* Reset Password Modal */}
      {resetUser && (
        <ResetPasswordModal
          user={resetUser}
          onClose={() => setResetUser(null)}
        />
      )}
    </div>
  );
};

export default AdminUsers;
