import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { meetingsApi, actionItemsApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import type { Meeting, ActionItem } from '../types';
import {
  formatDate,
  getMeetingStatusColor, getMeetingStatusThai, getMeetingTypeThai,
  getPriorityThai, getActionStatusThai
} from '../utils/helpers';

/* ── Stat Card ─────────────────────────────────────────────── */
const StatCard = ({
  label, value, sub, color, onClick
}: {
  label: string;
  value: number | string;
  sub?: string;
  color?: string;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className={`card p-5 transition-all duration-150 ${
      onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0' : ''
    }`}
  >
    <div className="text-sm text-gray-500 mb-1">{label}</div>
    <div className={`text-3xl font-bold ${color || 'text-gray-900'}`}>{value}</div>
    {sub && <div className="text-sm text-gray-400 mt-1">{sub}</div>}
    {onClick && (
      <div className="text-xs text-primary-500 mt-2 font-medium">คลิกเพื่อดูรายการ →</div>
    )}
  </div>
);

/* ── Meeting Type Badge ────────────────────────────────────── */
const TypeBadge = ({ type }: { type: string }) => {
  const map: Record<string, string> = {
    regular: 'badge-gray', urgent: 'badge-amber', special: 'badge-purple'
  };
  return (
    <span className={`badge text-xs ${map[type] || 'badge-gray'}`}>
      {getMeetingTypeThai(type)}
    </span>
  );
};

/* ── Main ──────────────────────────────────────────────────── */
const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [meetings, setMeetings]       = useState<Meeting[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [meetingTab, setMeetingTab]   = useState<'upcoming' | 'all'>('upcoming');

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

  // ── คำนวณ ──────────────────────────────────────────────────
  const scheduled  = meetings.filter(m => m.status === 'scheduled');
  const ongoing    = meetings.filter(m => m.status === 'ongoing');
  const completed  = meetings.filter(m => m.status === 'completed');

  const openAI       = actionItems.filter(a => a.status === 'open');
  const inProgressAI = actionItems.filter(a => a.status === 'in_progress');
  const overdueAI    = actionItems.filter(
    a => a.due_date && new Date(a.due_date) < new Date()
      && a.status !== 'done' && a.status !== 'cancelled'
  );
  const myAI = actionItems.filter(
    a => a.assigned_to === user?.id
      && a.status !== 'done' && a.status !== 'cancelled'
  ).slice(0, 6);

  // ── การประชุมที่แสดงในตาราง ──────────────────────────────
  const displayMeetings = meetingTab === 'upcoming'
    ? scheduled.concat(ongoing).slice(0, 6)
    : meetings.slice(0, 8);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">กำลังโหลด...</div>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── Welcome ── */}
      <div>
        <h1 className="page-header">สวัสดี, {user?.full_name}</h1>
        <p className="page-sub">ภาพรวมวาระการประชุมและภารกิจ · {new Date().toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="การประชุมทั้งหมด"
          value={meetings.length}
          sub={`เสร็จสิ้น ${completed.length} · กำลังดำเนินการ ${ongoing.length}`}
          onClick={() => navigate('/meetings')}
        />
        <StatCard
          label="กำหนดการ"
          value={scheduled.length}
          sub="การประชุมที่จะมาถึง"
          color="text-blue-600"
          onClick={() => navigate('/meetings?status=scheduled')}
        />
        <StatCard
          label="Action Items เปิด"
          value={openAI.length + inProgressAI.length}
          sub={`เปิด ${openAI.length} · กำลังทำ ${inProgressAI.length}`}
          color="text-amber-600"
          onClick={() => navigate('/action-items?status=open')}
        />
        <StatCard
          label="เกินกำหนด"
          value={overdueAI.length}
          sub="Action Items ที่เลยวันครบ"
          color={overdueAI.length > 0 ? 'text-red-600' : 'text-gray-400'}
          onClick={() => navigate('/action-items')}
        />
      </div>

      {/* ── Meeting Status Summary ── */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {[
          { label: 'ร่าง',          key: 'draft',     color: 'bg-gray-100 text-gray-600',   icon: '📝' },
          { label: 'กำหนดการ',      key: 'scheduled', color: 'bg-blue-50 text-blue-700',    icon: '📅' },
          { label: 'กำลังประชุม',   key: 'ongoing',   color: 'bg-purple-50 text-purple-700',icon: '🔴' },
          { label: 'เสร็จสิ้น',     key: 'completed', color: 'bg-green-50 text-green-700',  icon: '✅' },
          { label: 'ยกเลิก',        key: 'cancelled', color: 'bg-red-50 text-red-600',      icon: '❌' },
        ].map(s => {
          const count = meetings.filter(m => m.status === s.key).length;
          return (
            <button
              key={s.key}
              onClick={() => navigate(`/meetings?status=${s.key}`)}
              className={`rounded-xl px-3 py-3 text-center transition-all hover:shadow-sm hover:-translate-y-0.5 ${s.color}`}
            >
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-xl font-bold">{count}</div>
              <div className="text-xs font-medium mt-0.5">{s.label}</div>
            </button>
          );
        })}
      </div>

      {/* ── Main Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* การประชุม — 2/3 width */}
        <div className="lg:col-span-2 card overflow-hidden">
          {/* Header + Tabs */}
          <div className="px-5 pt-4 pb-0 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800">รายการการประชุม</h2>
              <Link to="/meetings" className="text-sm text-primary-600 hover:underline font-medium">
                ดูทั้งหมด ({meetings.length}) →
              </Link>
            </div>
            <div className="flex gap-0">
              {[
                { key: 'upcoming', label: `กำหนดการ (${scheduled.length + ongoing.length})` },
                { key: 'all',      label: `ทั้งหมด (${meetings.length})` },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setMeetingTab(t.key as any)}
                  className={`px-4 py-2 text-sm border-b-2 transition-colors ${
                    meetingTab === t.key
                      ? 'border-primary-600 text-primary-700 font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >{t.label}</button>
              ))}
            </div>
          </div>

          {/* Meeting rows */}
          <div className="divide-y divide-gray-50">
            {displayMeetings.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-2xl mb-2">📭</p>
                <p className="text-gray-500">ไม่มีการประชุม{meetingTab === 'upcoming' ? 'ที่กำหนดไว้' : ''}</p>
              </div>
            ) : displayMeetings.map(m => (
              <Link
                key={m.id}
                to={`/meetings/${m.id}`}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors group"
              >
                {/* วันที่ */}
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex flex-col items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                  <span className="text-primary-700 font-bold text-lg leading-none">
                    {formatDate(m.meeting_date, 'dd')}
                  </span>
                  <span className="text-primary-500 text-xs font-medium">
                    {formatDate(m.meeting_date, 'MMM')}
                  </span>
                </div>

                {/* ข้อมูล */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate group-hover:text-primary-700 transition-colors">
                    {m.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-sm text-gray-500">
                      {formatDate(m.meeting_date, 'HH:mm')} น.
                    </span>
                    {m.location && (
                      <span className="text-sm text-gray-400">· {m.location}</span>
                    )}
                    {m.participant_count ? (
                      <span className="text-sm text-gray-400">· 👥 {m.participant_count} คน</span>
                    ) : null}
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <span className={`badge text-xs ${getMeetingStatusColor(m.status)}`}>
                    {getMeetingStatusThai(m.status)}
                  </span>
                  <TypeBadge type={m.meeting_type} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Action Items ของฉัน — 1/3 width */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Action Items ของฉัน</h2>
            <Link to="/action-items" className="text-sm text-primary-600 hover:underline font-medium">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {myAI.length === 0 ? (
              <div className="py-10 text-center px-4">
                <p className="text-2xl mb-2">✅</p>
                <p className="text-gray-500 text-sm font-medium">
                  {actionItems.length === 0
                    ? 'ยังไม่มี Action Items'
                    : 'ไม่มีภารกิจที่มอบหมายให้คุณ'}
                </p>
              </div>
            ) : myAI.map(ai => {
              const isOverdue = ai.due_date && new Date(ai.due_date) < new Date();
              return (
                <Link
                  key={ai.id}
                  to="/action-items"
                  className="flex gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  {/* Priority dot */}
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5 ${
                    ai.priority === 'urgent' ? 'bg-red-500' :
                    ai.priority === 'high'   ? 'bg-orange-400' :
                    ai.priority === 'medium' ? 'bg-amber-400' : 'bg-green-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug">
                      {ai.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className={`text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                        {isOverdue ? '⚠️ ' : ''}ครบ {formatDate(ai.due_date)}
                      </span>
                      <span className={`badge text-xs ${
                        ai.status === 'in_progress' ? 'badge-amber' :
                        ai.status === 'done'        ? 'badge-green' : 'badge-gray'
                      }`}>
                        {getActionStatusThai(ai.status)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Summary footer */}
          {actionItems.length > 0 && (
            <div className="border-t border-gray-100 bg-gray-50">
              <div className="grid grid-cols-2 divide-x divide-gray-200">
                <button
                  onClick={() => navigate('/action-items?status=open')}
                  className="px-4 py-3 text-center hover:bg-gray-100 transition-colors"
                >
                  <div className="text-lg font-bold text-amber-600">{openAI.length}</div>
                  <div className="text-xs text-gray-500">เปิดอยู่</div>
                </button>
                <button
                  onClick={() => navigate('/action-items?status=in_progress')}
                  className="px-4 py-3 text-center hover:bg-gray-100 transition-colors"
                >
                  <div className="text-lg font-bold text-blue-600">{inProgressAI.length}</div>
                  <div className="text-xs text-gray-500">กำลังทำ</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── เกินกำหนด (ถ้ามี) ── */}
      {overdueAI.length > 0 && (
        <div className="card border-l-4 border-red-400 overflow-hidden">
          <div className="px-5 py-3 bg-red-50 border-b border-red-100 flex items-center justify-between">
            <h3 className="font-semibold text-red-700 flex items-center gap-2">
              ⚠️ Action Items เกินกำหนด ({overdueAI.length} รายการ)
            </h3>
            <Link to="/action-items" className="text-sm text-red-600 hover:underline font-medium">
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="divide-y divide-red-50">
            {overdueAI.slice(0, 4).map(ai => (
              <div key={ai.id} className="flex items-center gap-3 px-5 py-3 hover:bg-red-50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{ai.description}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {ai.meeting_title} · {ai.assigned_to_name || 'ไม่ระบุผู้รับผิดชอบ'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-xs text-red-600 font-semibold">
                    ครบ {formatDate(ai.due_date)}
                  </span>
                  <span className={`badge text-xs ${
                    ai.priority === 'urgent' ? 'badge-red' : 'badge-amber'
                  }`}>{getPriorityThai(ai.priority)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
