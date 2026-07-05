import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getInitials, getRoleThai } from '../../utils/helpers';
import Footer from './Footer';

const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

const NavItem = ({ to, icon, label }: { to: string; icon: string; label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-150 ${
        isActive
          ? 'bg-white/15 text-white font-medium border-l-4 border-blue-300 pl-3 rounded-r-lg'
          : 'text-white/70 hover:bg-white/10 hover:text-white rounded-lg mx-2'
      }`
    }
  >
    <span className="text-base w-5 text-center">{icon}</span>
    <span>{label}</span>
  </NavLink>
);

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-56 bg-gradient-to-b from-violet-800 to-purple-900 flex flex-col transition-transform duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:flex`}>

        {/* Logo */}
        <div className="px-4 pt-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-md flex-shrink-0 overflow-hidden">
              <img
                src="/logosiri.png"
                alt="logo"
                className="w-full h-full object-contain rounded-full"
                onError={e => {
                  const t = e.target as HTMLImageElement;
                  t.style.display = 'none';
                  const parent = t.parentElement;
                  if (parent) {
                    parent.innerHTML = '<span style="display:flex;align-items:center;justify-content:center;height:100%;color:#7c3aed;font-size:18px;font-weight:700">✚</span>';
                  }
                }}
              />
            </div>
            <div className="min-w-0">
              <div className="text-white/60 text-xs uppercase tracking-wider leading-none truncate">โรงพยาบาลสิรินธร</div>
              <div className="text-white font-semibold text-sm leading-snug truncate">ระบบวาระการประชุม</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
          <NavItem to="/dashboard"    icon="□"  label="Dashboard" />
          <NavItem to="/meetings"     icon="▷"  label="การประชุม" />
          <NavItem to="/action-items" icon="○"  label="Action Items" />
          {(user?.role === 'admin' || user?.role === 'secretary') && (
            <NavItem to="/meetings/new" icon="+" label="สร้างการประชุม" />
          )}
          {user?.role === 'admin' && (
            <>
              <div className="px-4 pt-3 pb-1 text-xs text-white/40 uppercase tracking-wider">Admin</div>
              <NavItem to="/admin/users" icon="人" label="จัดการผู้ใช้งาน" />
            </>
          )}
        </nav>

        {/* User info + Profile/Logout */}
        <div className="border-t border-white/10 px-3 py-3 space-y-1">
          <NavLink to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-150 ${
                isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <div className="w-8 h-8 rounded-full bg-violet-400 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 overflow-hidden">
              {user?.avatar_url
                ? <img src={`${API_BASE}${user.avatar_url}`} alt="" className="w-full h-full object-cover" />
                : (user?.full_name ? getInitials(user.full_name) : 'U')
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate">{user?.full_name}</div>
              <div className="text-white/50 text-xs">{user?.role ? getRoleThai(user.role) : ''}</div>
            </div>
          </NavLink>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white/60 hover:bg-red-400/20 hover:text-red-300 transition-all text-sm">
            <span className="text-base w-5 text-center">🚪</span>
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-gray-600 text-xl">☰</button>
          <span className="font-semibold text-primary-700 text-sm">ระบบวาระการประชุม</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
