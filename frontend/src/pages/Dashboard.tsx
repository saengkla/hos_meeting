import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { meetingsApi, actionItemsApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import type { Meeting, ActionItem } from '../types';
import {
  formatDate, formatDateTime,
  getMeetingStatusThai, getMeetingTypeThai,
  getPriorityThai, getActionStatusThai
} from '../utils/helpers';

/* ── Mini Calendar ─────────────────────────────────────────── */
const MiniCalendar: React.FC<{ meetings: Meeting[] }> = ({ meetings }) => {
  const [cur, setCur] = useState(new Date());
  const year  = cur.getFullYear();
  const month = cur.getMonth();
  const today = new Date();

  const firstDay   = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const meetDays = new Set(
    meetings
      .filter(m => {
        const md = new Date(m.meeting_date);
        return md.getFullYear() === year && md.getMonth() === month;
      })
      .map(m => new Date(m.meeting_date).getDate())
  );

  const thMonth = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                   'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  const dayLabels = ['อา','จ','อ','พ','พฤ','ศ','ส'];

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-gray-800">{thMonth[month]} {year + 543}</span>
        <div className="flex gap-1">
          <button onClick={() => setCur(new Date(year, month-1, 1))}
            className="w-7 h-7 rounded-full hover:bg-purple-100 flex items-center justify-center text-gray-500 hover:text-purple-700 transition-colors">‹</button>
          <button onClick={() => setCur(new Date(year, month+1, 1))}
            className="w-7 h-7 rounded-full hover:bg-purple-100 flex items-center justify-center text-gray-500 hover:text-purple-700 transition-colors">›</button>
        </div>
      </div>
      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {dayLabels.map(d => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
        ))}
      </div>
      {/* Dates */}
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((d, i) => {
          if (!d) return <div key={`e-${i}`} />;
          const isToday   = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const hasMeeting = meetDays.has(d);
          return (
            <div key={d} className="flex flex-col items-center">
              <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors
                ${isToday ? 'bg-purple-600 text-white shadow' : 'text-gray-700 hover:bg-purple-50'}`}>
                {d}
              </div>
              {hasMeeting && (
                <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isToday ? 'bg-white' : 'bg-purple-400'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── Stat Card ─────────────────────────────────────────────── */
const StatCard: React.FC<{
  label: string; value: number; sub: string;
  icon: string; color: string; bg: string; onClick?: () => void;
}> = ({ label, value, sub, icon, color, bg, onClick }) => (
  <div onClick={onClick}
    className={`rounded-2xl p-5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg ${bg}`}>
    <div className="flex items-start justify-between mb-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-sm ${color}`}>
        {icon}
      </div>
      <div className="w-8 h-8 rounded-full bg-white/40 flex items-center justify-center">
        <span className="text-xs font-bold text-current">↗</span>
      </div>
    </div>
    <div className="text-3xl font-bold text-white mb-1">{value.toLocaleString()}</div>
    <div className="text-white/90 font-semibold text-sm">{label}</div>
    <div className="text-white/70 text-xs mt-0.5">{sub}</div>
  </div>
);

/* ── Main Dashboard ────────────────────────────────────────── */
const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [meetings, setMeetings]       = useState<Meeting[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [meetingTab, setMeetingTab]   = useState<'upcoming'|'all'>('upcoming');

  useEffect(() => {
    (async () => {
      try {
        const [mRes, aRes] = await Promise.all([
          meetingsApi.getAll(),
          actionItemsApi.getAll(),
        ]);
        setMeetings(mRes.data.data   || []);
        setActionItems(aRes.data.data || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    })();
  }, []);

  const scheduled  = meetings.filter(m => m.status === 'scheduled');
  const ongoing    = meetings.filter(m => m.status === 'ongoing');
  const completed  = meetings.filter(m => m.status === 'completed');
  const openAI     = actionItems.filter(a => a.status === 'open');
  const inProgAI   = actionItems.filter(a => a.status === 'in_progress');
  const overdueAI  = actionItems.filter(a =>
    a.due_date && new Date(a.due_date) < new Date()
    && a.status !== 'done' && a.status !== 'cancelled'
  );
  const myAI = actionItems.filter(a => a.assigned_to === user?.id && a.status !== 'done').slice(0, 5);

  const upcomingMeetings = [...scheduled, ...ongoing]
    .sort((a, b) => new Date(a.meeting_date).getTime() - new Date(b.meeting_date).getTime())
    .slice(0, 5);

  const displayMeetings = meetingTab === 'upcoming' ? upcomingMeetings : meetings.slice(0, 8);

  const typeColor: Record<string, string> = {
    regular: 'bg-purple-100 text-purple-700',
    urgent:  'bg-orange-100 text-orange-700',
    special: 'bg-blue-100   text-blue-700',
  };
  const statusColor: Record<string, string> = {
    draft:     'bg-gray-100   text-gray-500',
    scheduled: 'bg-purple-100 text-purple-700',
    ongoing:   'bg-green-100  text-green-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100    text-red-600',
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
        <p className="text-gray-400 text-sm">กำลังโหลด...</p>
      </div>
    </div>
  );

  return (
    <div className="flex gap-5 min-h-full">

      {/* ── LEFT MAIN CONTENT ── */}
      <div className="flex-1 min-w-0 space-y-5">

        {/* Welcome */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              ยินดีต้อนรับ, <span className="text-purple-600 font-medium">{user?.full_name}</span> ·{' '}
              {new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="การประชุมทั้งหมด" value={meetings.length}
            sub={`เสร็จสิ้น ${completed.length} รายการ`}
            icon="📅" color="bg-white/30" bg="bg-gradient-to-br from-violet-500 to-purple-600"
            onClick={() => navigate('/meetings')} />
          <StatCard label="กำหนดการ" value={scheduled.length}
            sub={`กำลังประชุม ${ongoing.length} รายการ`}
            icon="⏰" color="bg-white/30" bg="bg-gradient-to-br from-blue-400 to-blue-600"
            onClick={() => navigate('/meetings?status=scheduled')} />
          <StatCard label="Action Items เปิด" value={openAI.length + inProgAI.length}
            sub={`กำลังทำ ${inProgAI.length} รายการ`}
            icon="✅" color="bg-white/30" bg="bg-gradient-to-br from-amber-400 to-orange-500"
            onClick={() => navigate('/action-items?status=open')} />
          <StatCard label="เกินกำหนด" value={overdueAI.length}
            sub="Action Items ค้างนาน"
            icon="⚠️" color="bg-white/30"
            bg={overdueAI.length > 0 ? "bg-gradient-to-br from-red-400 to-rose-600" : "bg-gradient-to-br from-gray-400 to-gray-500"}
            onClick={() => navigate('/action-items')} />
        </div>

        {/* ── Meeting Status Mini Cards ── */}
        <div className="grid grid-cols-5 gap-3">
          {[
            { key: 'draft',     label: 'ร่าง',         icon: '📝', color: 'text-gray-500',   bg: 'bg-gray-50   border-gray-200'   },
            { key: 'scheduled', label: 'กำหนดการ',     icon: '📅', color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
            { key: 'ongoing',   label: 'กำลังประชุม',  icon: '🔴', color: 'text-green-600',  bg: 'bg-green-50  border-green-200'  },
            { key: 'completed', label: 'เสร็จสิ้น',    icon: '✅', color: 'text-emerald-600',bg: 'bg-emerald-50 border-emerald-200'},
            { key: 'cancelled', label: 'ยกเลิก',       icon: '❌', color: 'text-red-500',    bg: 'bg-red-50    border-red-200'    },
          ].map(s => {
            const count = meetings.filter(m => m.status === s.key).length;
            return (
              <button key={s.key} onClick={() => navigate(`/meetings?status=${s.key}`)}
                className={`rounded-xl px-3 py-3 border text-center transition-all hover:shadow-md hover:-translate-y-0.5 ${s.bg}`}>
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className={`text-2xl font-bold ${s.color}`}>{count}</div>
                <div className={`text-xs font-medium mt-0.5 ${s.color}`}>{s.label}</div>
              </button>
            );
          })}
        </div>

        {/* ── Meeting Table ── */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-5 pt-4 pb-0">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800">รายการการประชุม</h2>
              <Link to="/meetings" className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1">
                ดูทั้งหมด <span>→</span>
              </Link>
            </div>
            <div className="flex gap-0 border-b border-gray-100">
              {[
                { key: 'upcoming', label: `กำหนดการ (${upcomingMeetings.length})` },
                { key: 'all',      label: `ทั้งหมด (${meetings.length})` },
              ].map(t => (
                <button key={t.key} onClick={() => setMeetingTab(t.key as any)}
                  className={`px-4 py-2.5 text-sm border-b-2 transition-colors -mb-px ${
                    meetingTab === t.key
                      ? 'border-purple-600 text-purple-700 font-semibold'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}>{t.label}</button>
              ))}
            </div>
          </div>

          {/* Rows */}
          {displayMeetings.length === 0 ? (
            <div className="py-14 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-400 font-medium">ไม่มีการประชุม</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {displayMeetings.map(m => (
                <Link key={m.id} to={`/meetings/${m.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-purple-50/50 transition-colors group">
                  {/* วันที่ */}
                  <div className="w-12 h-12 rounded-xl bg-purple-600 flex flex-col items-center justify-center flex-shrink-0 shadow-sm group-hover:bg-purple-700 transition-colors">
                    <span className="text-white font-bold text-lg leading-none">{formatDate(m.meeting_date,'dd')}</span>
                    <span className="text-purple-200 text-xs">{formatDate(m.meeting_date,'MMM')}</span>
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate group-hover:text-purple-700 transition-colors">
                      {m.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-sm text-gray-400">
                      <span>🕐 {formatDate(m.meeting_date,'HH:mm')} น.</span>
                      {m.location && <span>· 📍 {m.location}</span>}
                      {m.participant_count ? <span>· 👥 {m.participant_count}</span> : null}
                    </div>
                  </div>
                  {/* Badges */}
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className={`badge text-xs ${statusColor[m.status] || 'bg-gray-100 text-gray-500'}`}>
                      {getMeetingStatusThai(m.status)}
                    </span>
                    <span className={`badge text-xs ${typeColor[m.meeting_type] || 'bg-gray-100 text-gray-500'}`}>
                      {getMeetingTypeThai(m.meeting_type)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── Overdue Alert ── */}
        {overdueAI.length > 0 && (
          <div className="bg-white rounded-2xl border border-red-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-red-50 border-b border-red-100">
              <h3 className="font-bold text-red-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
                Action Items เกินกำหนด ({overdueAI.length})
              </h3>
              <Link to="/action-items" className="text-sm text-red-500 hover:underline font-medium">ดูทั้งหมด →</Link>
            </div>
            <div className="divide-y divide-red-50">
              {overdueAI.slice(0, 3).map(ai => (
                <div key={ai.id} className="flex items-center gap-3 px-5 py-3 hover:bg-red-50 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{ai.description}</p>
                    <p className="text-xs text-gray-400">{ai.meeting_title} · {ai.assigned_to_name || 'ไม่ระบุ'}</p>
                  </div>
                  <span className="text-xs text-red-600 font-bold flex-shrink-0">ครบ {formatDate(ai.due_date)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── RIGHT SIDEBAR ── */}
      <div className="w-72 flex-shrink-0 space-y-5">

        {/* Calendar */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-5">
          <MiniCalendar meetings={meetings} />
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-800">การประชุมที่จะมาถึง</h3>
            <Link to="/meetings" className="text-xs text-purple-600 hover:underline">ดูทั้งหมด</Link>
          </div>
          <div className="px-4 py-3 space-y-3">
            {upcomingMeetings.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">ไม่มีการประชุม</p>
            ) : upcomingMeetings.slice(0, 4).map(m => (
              <Link key={m.id} to={`/meetings/${m.id}`}
                className="flex gap-3 p-3 rounded-xl hover:bg-purple-50 transition-colors group">
                <div className="w-10 flex-shrink-0">
                  <div className="text-center">
                    <div className="text-lg font-bold text-purple-600 leading-none">
                      {formatDate(m.meeting_date,'dd')}
                    </div>
                    <div className="text-xs text-gray-400">{formatDate(m.meeting_date,'MMM')}</div>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-700 truncate group-hover:text-purple-700 leading-snug">
                    {m.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDate(m.meeting_date,'HH:mm')} น.{m.location ? ` · ${m.location}` : ''}
                  </p>
                  <span className={`badge text-xs mt-1 ${typeColor[m.meeting_type] || 'bg-gray-100 text-gray-500'}`}>
                    {getMeetingTypeThai(m.meeting_type)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* My Action Items */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-800">Action Items ของฉัน</h3>
            <Link to="/action-items" className="text-xs text-purple-600 hover:underline">ดูทั้งหมด</Link>
          </div>

          {/* Summary pills */}
          <div className="flex gap-2 px-4 pt-3">
            <button onClick={() => navigate('/action-items?status=open')}
              className="flex-1 bg-amber-50 border border-amber-200 rounded-lg py-2 text-center hover:bg-amber-100 transition-colors">
              <div className="text-xl font-bold text-amber-600">{openAI.length}</div>
              <div className="text-xs text-amber-500">เปิด</div>
            </button>
            <button onClick={() => navigate('/action-items?status=in_progress')}
              className="flex-1 bg-blue-50 border border-blue-200 rounded-lg py-2 text-center hover:bg-blue-100 transition-colors">
              <div className="text-xl font-bold text-blue-600">{inProgAI.length}</div>
              <div className="text-xs text-blue-500">กำลังทำ</div>
            </button>
            <div className={`flex-1 rounded-lg py-2 text-center border ${
              overdueAI.length > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
            }`}>
              <div className={`text-xl font-bold ${overdueAI.length > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                {overdueAI.length}
              </div>
              <div className={`text-xs ${overdueAI.length > 0 ? 'text-red-400' : 'text-gray-400'}`}>เกินกำหนด</div>
            </div>
          </div>

          <div className="px-4 pb-3 mt-2 space-y-2">
            {myAI.length === 0 ? (
              <div className="text-center py-5">
                <div className="text-2xl mb-1">🎉</div>
                <p className="text-xs text-gray-400">
                  {actionItems.length === 0 ? 'ยังไม่มี Action Items' : 'ไม่มีภารกิจที่มอบหมาย'}
                </p>
              </div>
            ) : myAI.map(ai => {
              const isOverdue = ai.due_date && new Date(ai.due_date) < new Date();
              return (
                <div key={ai.id} className="flex gap-2.5 p-2.5 rounded-lg hover:bg-purple-50 transition-colors">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                    ai.priority === 'urgent' ? 'bg-red-500' :
                    ai.priority === 'high'   ? 'bg-orange-400' :
                    ai.priority === 'medium' ? 'bg-amber-400' : 'bg-green-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 line-clamp-2 leading-snug">{ai.description}</p>
                    <p className={`text-xs mt-0.5 font-medium ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                      {isOverdue ? '⚠️ ' : ''}ครบ {formatDate(ai.due_date)}
                    </p>
                  </div>
                  <span className={`badge text-xs self-start flex-shrink-0 ${
                    ai.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                    ai.status === 'done'        ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>{getActionStatusThai(ai.status)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-800">กิจกรรมล่าสุด</h3>
          </div>
          <div className="px-4 py-3 space-y-3">
            {meetings.slice(0, 4).map((m, i) => (
              <div key={m.id} className="flex gap-3 items-start">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                  m.status === 'completed' ? 'bg-emerald-400' :
                  m.status === 'ongoing'   ? 'bg-green-400' :
                  m.status === 'scheduled' ? 'bg-purple-400' : 'bg-gray-300'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 truncate">{m.title}</p>
                  <p className="text-xs text-gray-400">{formatDate(m.meeting_date, 'dd MMM yyyy HH:mm')} น.</p>
                </div>
              </div>
            ))}
            {meetings.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-3">ยังไม่มีกิจกรรม</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
