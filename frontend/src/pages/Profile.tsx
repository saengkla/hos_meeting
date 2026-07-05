import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import { getRoleThai, formatDate } from '../utils/helpers';

const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

const Profile: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileRef  = useRef<HTMLInputElement>(null);

  const [form, setForm]     = useState({ full_name: '', department: '', phone: '' });
  const [passForm, setPass] = useState({ current_password: '', new_password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [uploading, setUploading]   = useState(false);
  const [preview, setPreview]   = useState<string | null>(null);
  const [tab, setTab]           = useState<'info'|'password'>('info');

  useEffect(() => {
    if (user) setForm({ full_name: user.full_name, department: user.department||'', phone: user.phone||'' });
  }, [user]);

  const avatarSrc = preview
    ? preview
    : user?.avatar_url ? `${API_BASE}${user.avatar_url}` : null;

  const initials = user?.full_name
    ? user.full_name.trim().split(' ').map(p => p[0]||'').slice(0,2).join('').toUpperCase()
    : 'U';

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5*1024*1024) { toast.error('รูปภาพต้องไม่เกิน 5MB'); return; }
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const res = await authApi.uploadAvatar(fd);
      updateUser({ ...user!, avatar_url: res.data.data.avatar_url });
      toast.success('อัปโหลดรูปโปรไฟล์สำเร็จ');
    } catch { toast.error('อัปโหลดล้มเหลว'); setPreview(null); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) { toast.error('กรุณาระบุชื่อ'); return; }
    setSaving(true);
    try {
      const res = await authApi.updateProfile(form);
      updateUser({ ...user!, ...res.data.data });
      toast.success('บันทึกข้อมูลสำเร็จ');
    } catch { toast.error('บันทึกล้มเหลว'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passForm.new_password.length < 6) { toast.error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return; }
    if (passForm.new_password !== passForm.confirm) { toast.error('รหัสผ่านไม่ตรงกัน'); return; }
    setSavingPass(true);
    try {
      await authApi.changePassword({ current_password: passForm.current_password, new_password: passForm.new_password });
      toast.success('เปลี่ยนรหัสผ่านสำเร็จ');
      setPass({ current_password: '', new_password: '', confirm: '' });
    } catch (err: any) { toast.error(err.response?.data?.message || 'ล้มเหลว'); }
    finally { setSavingPass(false); }
  };

  const handleLogout = () => { logout(); toast.success('ออกจากระบบแล้ว'); navigate('/login'); };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="page-header">โปรไฟล์ของฉัน</h1><p className="page-sub">จัดการข้อมูลส่วนตัว</p></div>
        <button onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium transition-colors">
          🚪 ออกจากระบบ
        </button>
      </div>

      {/* Avatar + info */}
      <div className="card p-6 mb-5 flex flex-col sm:flex-row items-center gap-5">
        <div className="relative flex-shrink-0">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary-100 shadow-md bg-primary-100">
            {avatarSrc
              ? <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-primary-700 text-3xl font-bold">{initials}</div>
            }
          </div>
          <button onClick={() => fileRef.current?.click()} disabled={uploading}
            className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-primary-700 transition-colors disabled:opacity-50 text-sm"
            title="เปลี่ยนรูปโปรไฟล์">
            {uploading ? '⏳' : '📷'}
          </button>
          <input ref={fileRef} type="file" className="hidden"
            accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleAvatarChange} />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-xl font-bold text-gray-800">{user?.full_name}</h2>
          <p className="text-gray-500 mt-0.5">{user?.email}</p>
          <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
            <span className={`badge ${user?.role==='admin'?'badge-red':user?.role==='secretary'?'badge-blue':'badge-gray'}`}>
              {getRoleThai(user?.role||'')}
            </span>
            {user?.department && <span className="badge badge-gray">{user.department}</span>}
            <span className="badge badge-gray">รหัส: {user?.employee_id}</span>
          </div>
          <p className="text-xs text-gray-400 mt-2">สมาชิกตั้งแต่ {formatDate(user?.created_at)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5">
        {[{key:'info',label:'ข้อมูลส่วนตัว'},{key:'password',label:'เปลี่ยนรหัสผ่าน'}].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`px-5 py-2.5 text-sm border-b-2 transition-colors ${
              tab===t.key ? 'border-primary-600 text-primary-700 font-semibold' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>{t.label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <form onSubmit={handleSaveProfile} className="card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล *</label>
            <input type="text" value={form.full_name} onChange={e => setForm(p=>({...p,full_name:e.target.value}))}
              className="input-field" placeholder="ชื่อ-นามสกุล" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">แผนก</label>
              <input type="text" value={form.department} onChange={e => setForm(p=>({...p,department:e.target.value}))}
                className="input-field" placeholder="ฝ่ายการพยาบาล" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทร</label>
              <input type="text" value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))}
                className="input-field" placeholder="0xx-xxx-xxxx" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
              <input type="text" value={user?.email||''} disabled className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">รหัสพนักงาน</label>
              <input type="text" value={user?.employee_id||''} disabled className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" />
            </div>
          </div>
          <div className="pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'กำลังบันทึก...' : '💾 บันทึกข้อมูล'}
            </button>
          </div>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handleChangePassword} className="card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่านปัจจุบัน *</label>
            <div className="relative">
              <input type={showPass?'text':'password'} value={passForm.current_password}
                onChange={e => setPass(p=>({...p,current_password:e.target.value}))}
                className="input-field pr-10" placeholder="รหัสผ่านปัจจุบัน" />
              <button type="button" onClick={() => setShowPass(s=>!s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showPass?'🙈':'👁️'}</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่านใหม่ * (อย่างน้อย 6 ตัว)</label>
            <input type={showPass?'text':'password'} value={passForm.new_password}
              onChange={e => setPass(p=>({...p,new_password:e.target.value}))}
              className="input-field" placeholder="รหัสผ่านใหม่" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ยืนยันรหัสผ่านใหม่ *</label>
            <input type={showPass?'text':'password'} value={passForm.confirm}
              onChange={e => setPass(p=>({...p,confirm:e.target.value}))}
              className={`input-field ${passForm.confirm&&passForm.new_password!==passForm.confirm?'border-red-400':''}`}
              placeholder="ยืนยันรหัสผ่านใหม่" />
            {passForm.confirm && passForm.new_password !== passForm.confirm && (
              <p className="text-xs text-red-500 mt-1">รหัสผ่านไม่ตรงกัน</p>
            )}
          </div>
          <div className="pt-2 border-t border-gray-100">
            <button type="submit"
              disabled={savingPass||!passForm.current_password||passForm.new_password!==passForm.confirm}
              className="btn-primary disabled:opacity-50">
              {savingPass ? 'กำลังเปลี่ยน...' : '🔑 เปลี่ยนรหัสผ่าน'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Profile;
