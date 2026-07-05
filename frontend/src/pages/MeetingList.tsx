import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { meetingsApi } from '../api/services';
import { useAuth } from '../hooks/useAuth';
import type { Meeting, MeetingStatus } from '../types';
import {
  formatDateTime, getMeetingStatusThai,
  getMeetingStatusColor, getMeetingTypeThai
} from '../utils/helpers';

const MeetingList: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading]   = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<MeetingStatus | ''>(
    (searchParams.get('status') as MeetingStatus) || ''
  );
  const [search, setSearch]     = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter) params.status = filter;
      // sync URL param
      if (filter) setSearchParams({ status: filter }); else setSearchParams({});
      const res = await meetingsApi.getAll(params);
      setMeetings(res.data.data || []);
    } catch { toast.error('โหลดข้อมูลล้มเหลว'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('ยืนยันการลบการประชุมนี้?')) return;
    try {
      await meetingsApi.remove(id);
      toast.success('ลบสำเร็จ');
      load();
    } catch { toast.error('ลบไม่สำเร็จ'); }
  };

  const filtered = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.location || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-header">การประชุม</h1>
          <p className="page-sub">รายการการประชุมทั้งหมด ({meetings.length} รายการ)</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'secretary') && (
          <Link to="/meetings/new" className="btn-primary text-sm">+ สร้างการประชุม</Link>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text" placeholder="ค้นหาชื่อหรือสถานที่..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="input-field flex-1"
        />
        <select value={filter} onChange={e => setFilter(e.target.value as any)} className="input-field sm:w-44">
          <option value="">ทุกสถานะ</option>
          <option value="draft">ร่าง</option>
          <option value="scheduled">กำหนดการ</option>
          <option value="ongoing">กำลังประชุม</option>
          <option value="completed">เสร็จสิ้น</option>
          <option value="cancelled">ยกเลิก</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-sm">กำลังโหลด...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">ไม่พบการประชุม</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 text-xs">วันที่/เวลา</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 text-xs">ชื่อการประชุม</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 text-xs hidden md:table-cell">ประเภท</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 text-xs">สถานะ</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 text-xs hidden lg:table-cell">ผู้เข้าร่วม</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(m => (
                  <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                      {formatDateTime(m.meeting_date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{m.title}</div>
                      {m.location && <div className="text-xs text-gray-400 mt-0.5">{m.location}</div>}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="badge badge-gray">{getMeetingTypeThai(m.meeting_type)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${getMeetingStatusColor(m.status)}`}>
                        {getMeetingStatusThai(m.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden lg:table-cell">
                      {m.participant_count || 0} คน
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => navigate(`/meetings/${m.id}`)}
                          className="text-xs text-primary-600 hover:underline">ดู</button>
                        {(user?.role === 'admin' || user?.role === 'secretary') && (
                          <button onClick={() => navigate(`/meetings/${m.id}/edit`)}
                            className="text-xs text-gray-500 hover:underline">แก้ไข</button>
                        )}
                        {user?.role === 'admin' && (
                          <button onClick={() => handleDelete(m.id)}
                            className="text-xs text-red-400 hover:underline">ลบ</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingList;
