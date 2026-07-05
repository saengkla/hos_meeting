import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ login: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.login || !form.password) { toast.error('กรุณากรอกข้อมูลให้ครบ'); return; }
    setLoading(true);
    try {
      const res = await authApi.login(form);
      const { token, user } = res.data.data;
      login(token, user);
      toast.success('เข้าสู่ระบบสำเร็จ');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-900 via-purple-800 to-violet-600 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">

        {/* Header with logo */}
        <div className="bg-gradient-to-b from-violet-800 to-purple-700 px-8 pt-8 pb-6 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-3">
            <div className="w-24 h-24 rounded-full bg-white p-1.5 shadow-lg overflow-hidden flex items-center justify-center">
              <img
                src="/logosiri.png"
                alt="โรงพยาบาลสิรินธร"
                className="w-full h-full object-contain"
                onError={e => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling!.classList.remove('hidden');
                }}
              />
              <span className="hidden text-3xl text-primary-600">✚</span>
            </div>
          </div>
          <h1 className="text-white font-semibold text-lg leading-snug">
            ระบบวาระการประชุม
          </h1>
          <p className="text-white/70 text-sm mt-1">
            โรงพยาบาลสิรินธร อำเภอสิรินธร จังหวัดอุบลราชธานี
          </p>
        </div>

        {/* Form */}
        <div className="px-8 py-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                รหัสพนักงาน หรือ อีเมล
              </label>
              <input
                type="text"
                value={form.login}
                onChange={e => setForm(p => ({ ...p, login: e.target.value }))}
                className="input-field"
                placeholder="เช่น EMP001 หรือ name@sirindhorn.go.th"
                autoComplete="username"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base mt-2 disabled:opacity-60"
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-5">
            ลืมรหัสผ่าน? ติดต่อผู้ดูแลระบบ
          </p>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-8 py-3 text-center border-t border-gray-100">
          <p className="text-xs text-gray-400">
            © 2026 โรงพยาบาลสิรินธร · Dev By{' '}
            <a href="mailto:varawut-sirin@moph.go.th"
              className="text-primary-500 hover:underline">
              varawut-sirin@moph.go.th
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
