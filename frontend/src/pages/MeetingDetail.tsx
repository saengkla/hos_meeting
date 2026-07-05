import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  meetingsApi, agendasApi, participantsApi,
  actionItemsApi, documentsApi, usersApi, pdfApi
} from '../api/services';
import MeetingPrint from '../components/common/MeetingPrint';
import { useAuth } from '../hooks/useAuth';
import type { Meeting, Agenda, ActionItem, MeetingDocument } from '../types';
import {
  formatDateTime, formatDate, formatFileSize,
  getMeetingStatusColor, getMeetingStatusThai,
  getMeetingTypeThai, getInitials, getPriorityThai
} from '../utils/helpers';

type AgendaFull = Agenda & { documents: MeetingDocument[] };

// ── วาระมาตรฐาน 4 ข้อแรก ─────────────────────────────────────
const PRESET_AGENDAS = [
  { order: 1, title: 'เรื่องประธานแจ้งให้ทราบ',               duration: 15 },
  { order: 2, title: 'รับรองรายงานการประชุม',                  duration: 15 },
  { order: 3, title: 'เรื่องสืบเนื่องจากการประชุมครั้งก่อน',   duration: 20 },
  { order: 4, title: 'เรื่องพิจารณา',                          duration: 30 },
];

const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

const fileIcon = (mime: string) => {
  if (!mime) return '📎';
  if (mime.includes('pdf'))         return '📄';
  if (mime.includes('word'))        return '📝';
  if (mime.includes('excel') || mime.includes('spreadsheet')) return '📊';
  if (mime.includes('powerpoint') || mime.includes('presentation')) return '📋';
  if (mime.includes('image'))       return '🖼️';
  return '📎';
};

/* ══════════════════════════════════════════
   ส่วน "ก่อนวาระการประชุม"
══════════════════════════════════════════ */
const PreAgendaSection: React.FC<{
  meeting: Meeting;
  canEdit: boolean;
  onSaved: () => void;
}> = ({ meeting, canEdit, onSaved }) => {
  const [editing, setEditing] = useState(false);
  const [v1, setV1] = useState(meeting.pre_agenda_1 || '');
  const [v2, setV2] = useState(meeting.pre_agenda_2 || '');
  const [v3, setV3] = useState(meeting.pre_agenda_3 || '');
  const [saving, setSaving] = useState(false);

  const hasContent = meeting.pre_agenda_1 || meeting.pre_agenda_2 || meeting.pre_agenda_3;

  const handleSave = async () => {
    setSaving(true);
    try {
      await meetingsApi.update(meeting.id, {
        title:        meeting.title,
        description:  meeting.description,
        meeting_date: meeting.meeting_date,
        location:     meeting.location,
        meeting_type: meeting.meeting_type,
        status:       meeting.status,
        chairman_id:  meeting.chairman_id,
        secretary_id: meeting.secretary_id,
        pre_agenda_1: v1 || null,
        pre_agenda_2: v2 || null,
        pre_agenda_3: v3 || null,
      });
      toast.success('บันทึกก่อนวาระสำเร็จ');
      setEditing(false);
      onSaved();
    } catch { toast.error('บันทึกล้มเหลว'); }
    finally { setSaving(false); }
  };

  return (
    <div className="card p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-gray-800 text-base">
          ก่อนวาระการประชุม
        </h2>
        {canEdit && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-primary-600 hover:underline"
          >
            {hasContent ? '✏️ แก้ไข' : '+ เพิ่มข้อมูล'}
          </button>
        )}
      </div>

      {/* แสดงข้อมูล (ทั้ง user และ admin เห็น) */}
      {!editing && (
        <div className="space-y-3">
          {[
            { label: 'เรื่องที่ ๑', value: meeting.pre_agenda_1 },
            { label: 'เรื่องที่ ๒', value: meeting.pre_agenda_2 },
            { label: 'เรื่องที่ ๓', value: meeting.pre_agenda_3 },
          ].map((item, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-sm font-semibold text-gray-600 w-24 flex-shrink-0">{item.label}</span>
              <div className="flex-1 border-b border-dotted border-gray-300 pb-1 min-h-[24px]">
                {item.value
                  ? <p className="text-base text-gray-700 whitespace-pre-wrap">{item.value}</p>
                  : <p className="text-sm text-gray-300 italic">
                      {canEdit ? 'คลิก "แก้ไข" เพื่อกรอกข้อมูล' : ''}
                    </p>
                }
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ฟอร์มแก้ไข (เฉพาะ admin/secretary) */}
      {canEdit && editing && (
        <div className="space-y-3">
          {[
            { label: 'เรื่องที่ ๑', value: v1, set: setV1 },
            { label: 'เรื่องที่ ๒', value: v2, set: setV2 },
            { label: 'เรื่องที่ ๓', value: v3, set: setV3 },
          ].map((item, i) => (
            <div key={i}>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                ก่อนวาระ {item.label}
              </label>
              <textarea
                value={item.value}
                onChange={e => item.set(e.target.value)}
                rows={2}
                className="input-field text-sm"
                placeholder={`ก่อนวาระ ${item.label}...`}
              />
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
            <button onClick={() => setEditing(false)} className="btn-secondary text-sm">
              ยกเลิก
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ══════════════════════════════════════════
   AgendaCard
══════════════════════════════════════════ */
const AgendaCard: React.FC<{
  ag: AgendaFull;
  canEdit: boolean;
  onRefresh: () => void;
}> = ({ ag, canEdit, onRefresh }) => {
  const [open, setOpen]     = useState(false);
  const [docs, setDocs]     = useState<MeetingDocument[]>(ag.documents || []);
  const [showSummaryForm, setShowSummaryForm] = useState(false);
  const [showAddLink, setShowAddLink] = useState(false);
  const [summary, setSummary]       = useState(ag.summary || '');
  const [resolution, setResolution] = useState(ag.resolution || '');
  const [linkUrl, setLinkUrl]   = useState('');
  const [linkName, setLinkName] = useState('');
  const [savingSummary, setSavingSummary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reloadDocs = async () => {
    try {
      const r = await documentsApi.getByAgenda(ag.id);
      setDocs(r.data.data || []);
    } catch {}
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      await documentsApi.uploadFile(ag.id, fd);
      toast.success('อัปโหลดสำเร็จ');
      reloadDocs();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'อัปโหลดล้มเหลว');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddLink = async () => {
    if (!linkUrl.trim()) { toast.error('กรุณาระบุ URL'); return; }
    try {
      await documentsApi.addLink(ag.id, { link_url: linkUrl.trim(), link_name: linkName.trim() || linkUrl.trim() });
      toast.success('เพิ่มลิงก์สำเร็จ');
      setLinkUrl(''); setLinkName(''); setShowAddLink(false);
      reloadDocs();
    } catch { toast.error('ล้มเหลว'); }
  };

  const handleDeleteDoc = async (docId: number) => {
    if (!window.confirm('ยืนยันการลบ?')) return;
    try {
      await documentsApi.remove(ag.id, docId);
      setDocs(prev => prev.filter(d => d.id !== docId));
      toast.success('ลบสำเร็จ');
    } catch { toast.error('ลบล้มเหลว'); }
  };

  const handleSaveSummary = async () => {
    setSavingSummary(true);
    try {
      await agendasApi.saveSummary(ag.id, { summary, resolution, status: 'discussed' });
      toast.success('บันทึกสรุปวาระสำเร็จ');
      setShowSummaryForm(false);
      onRefresh();
    } catch { toast.error('บันทึกล้มเหลว'); }
    finally { setSavingSummary(false); }
  };

  const handleDeleteAgenda = async () => {
    if (!window.confirm(`ยืนยันการลบวาระที่ ${ag.order_no}?`)) return;
    try {
      await agendasApi.remove(ag.id);
      toast.success('ลบวาระสำเร็จ');
      onRefresh();
    } catch { toast.error('ลบล้มเหลว'); }
  };

  const statusLabel: Record<string, string> = {
    pending: 'รอพิจารณา', discussed: 'พิจารณาแล้ว',
    approved: 'อนุมัติ', deferred: 'เลื่อน', cancelled: 'ยกเลิก'
  };
  const statusColor: Record<string, string> = {
    pending: 'badge-gray', discussed: 'badge-blue',
    approved: 'badge-green', deferred: 'badge-amber', cancelled: 'badge-red'
  };

  return (
    <div className="card overflow-hidden mb-3">
      <div className="flex gap-3 p-4 cursor-pointer select-none hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(o => !o)}>
        <div className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
          {ag.order_no}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 text-base">{ag.title}</p>
          <div className="flex gap-1.5 mt-1.5 flex-wrap">
            {ag.duration_min && <span className="badge badge-gray text-xs">⏱ {ag.duration_min} นาที</span>}
            {ag.presenter_name && <span className="badge badge-blue text-xs">👤 {ag.presenter_name}</span>}
            {docs.length > 0 && <span className="badge badge-gray text-xs">📎 {docs.length} ไฟล์</span>}
            {ag.summary && <span className="badge badge-green text-xs">✓ มีสรุป</span>}
            <span className={`badge text-xs ${statusColor[ag.status] || 'badge-gray'}`}>
              {statusLabel[ag.status] || ag.status}
            </span>
          </div>
        </div>
        <span className="text-gray-300 text-sm self-center">{open ? '▲' : '▼'}</span>
      </div>

      {open && (
        <div className="border-t border-gray-100 px-4 py-4 space-y-4">
          {ag.description && (
            <p className="text-base text-gray-600 whitespace-pre-wrap leading-relaxed">{ag.description}</p>
          )}

          {/* เอกสารแนบ */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">เอกสารแนบ</p>
              {canEdit && (
                <div className="flex gap-3">
                  <button onClick={() => fileRef.current?.click()} disabled={uploading}
                    className="text-xs text-primary-600 hover:underline disabled:opacity-50">
                    {uploading ? 'กำลังอัปโหลด...' : '+ แนบไฟล์'}
                  </button>
                  <button onClick={() => setShowAddLink(v => !v)}
                    className="text-xs text-primary-600 hover:underline">+ ลิงก์</button>
                  <input ref={fileRef} type="file" className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                    onChange={handleFileChange} />
                </div>
              )}
            </div>

            {showAddLink && (
              <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg space-y-2">
                <input type="url" value={linkUrl} onChange={e => setLinkUrl(e.target.value)}
                  placeholder="https://..." className="input-field text-sm" />
                <input type="text" value={linkName} onChange={e => setLinkName(e.target.value)}
                  placeholder="ชื่อลิงก์ (ไม่บังคับ)" className="input-field text-sm" />
                <div className="flex gap-2">
                  <button onClick={handleAddLink} className="btn-primary text-xs py-1 px-3">บันทึก</button>
                  <button onClick={() => setShowAddLink(false)} className="btn-secondary text-xs py-1 px-3">ยกเลิก</button>
                </div>
              </div>
            )}

            {docs.length === 0
              ? <p className="text-xs text-gray-400 italic">ยังไม่มีเอกสารแนบ</p>
              : (
                <div className="space-y-1.5">
                  {docs.map(d => (
                    <div key={d.id} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg group hover:bg-gray-100">
                      <span className="text-lg">{d.doc_type === 'link' ? '🔗' : fileIcon(d.mime_type)}</span>
                      <div className="flex-1 min-w-0">
                        {d.doc_type === 'link'
                          ? <a href={d.link_url} target="_blank" rel="noreferrer"
                              className="text-base text-primary-600 hover:underline truncate block">
                              {d.link_name || d.link_url}
                            </a>
                          : <a href={`${API_BASE}${d.file_path}`} target="_blank" rel="noreferrer"
                              download={d.original_name}
                              className="text-sm text-primary-600 hover:underline truncate block">
                              {d.original_name}
                            </a>
                        }
                        <p className="text-xs text-gray-400">
                          {d.doc_type === 'file' && d.file_size > 0 ? formatFileSize(d.file_size) + ' · ' : ''}
                          {d.uploader_name} · {formatDate(d.created_at)}
                        </p>
                      </div>
                      {canEdit && (
                        <button onClick={() => handleDeleteDoc(d.id)}
                          className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          ลบ
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )
            }
          </div>

          {/* สรุปวาระ — เฉพาะ admin/secretary แก้ได้ แต่ทุก role เห็น */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">สรุปวาระและมติ</p>
              {canEdit && !showSummaryForm && (
                <button onClick={() => setShowSummaryForm(true)}
                  className="text-xs text-primary-600 hover:underline">
                  {ag.summary ? '✏️ แก้ไข' : '+ บันทึกสรุป'}
                </button>
              )}
            </div>

            {!showSummaryForm && ag.summary && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-1">สรุปการพิจารณา</p>
                  <p className="text-base text-gray-700 whitespace-pre-wrap">{ag.summary}</p>
                </div>
                {ag.resolution && (
                  <div className="border-t border-blue-200 pt-2">
                    <p className="text-xs font-semibold text-blue-700 mb-1">มติที่ประชุม</p>
                    <p className="text-base text-gray-700 whitespace-pre-wrap">{ag.resolution}</p>
                  </div>
                )}
                {ag.summary_by_name && (
                  <p className="text-xs text-gray-400 border-t border-blue-200 pt-2">
                    บันทึกโดย {ag.summary_by_name} · {formatDateTime(ag.summary_at)}
                  </p>
                )}
              </div>
            )}

            {!showSummaryForm && !ag.summary && (
              <p className="text-xs text-gray-400 italic">ยังไม่มีสรุปวาระ</p>
            )}

            {canEdit && showSummaryForm && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">สรุปการพิจารณา *</label>
                  <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={4}
                    className="input-field text-sm"
                    placeholder="สรุปเนื้อหาที่พิจารณาในวาระนี้..." />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">มติที่ประชุม</label>
                  <textarea value={resolution} onChange={e => setResolution(e.target.value)} rows={3}
                    className="input-field text-sm" placeholder="มติ/ข้อตกลงที่เห็นชอบ..." />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveSummary} disabled={savingSummary || !summary.trim()}
                    className="btn-primary text-sm">
                    {savingSummary ? 'กำลังบันทึก...' : 'บันทึกสรุป'}
                  </button>
                  <button onClick={() => setShowSummaryForm(false)} className="btn-secondary text-sm">ยกเลิก</button>
                </div>
              </div>
            )}
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-gray-100 pt-3">
              <button onClick={handleDeleteAgenda} className="text-xs text-red-400 hover:underline">
                🗑 ลบวาระนี้
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ══════════════════════════════════════════
   MeetingDetail — หน้าหลัก
══════════════════════════════════════════ */
const MeetingDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [meeting, setMeeting]         = useState<Meeting | null>(null);
  const [agendas, setAgendas]         = useState<AgendaFull[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState<'agendas'|'participants'|'actions'>('agendas');
  const [showAgendaForm, setShowAgendaForm] = useState(false);
  const [printData, setPrintData]         = useState<any>(null);
  const [loadingPdf, setLoadingPdf]       = useState(false);
  const [agForm, setAgForm]           = useState({ title: '', description: '', duration_min: '' });
  const [savingAg, setSavingAg]       = useState(false);
  const [showAIForm, setShowAIForm]   = useState(false);
  const [aiForm, setAIForm]           = useState({
    description: '', assigned_to: '', due_date: '', priority: 'medium', agenda_id: ''
  });
  const [savingAI, setSavingAI]       = useState(false);
  const [users, setUsers]             = useState<any[]>([]);

  const canEdit = user?.role === 'admin' || user?.role === 'secretary';

  const loadAll = async () => {
    if (!id) return;
    try {
      const [mRes, aiRes] = await Promise.all([
        meetingsApi.getById(parseInt(id)),
        actionItemsApi.getByMeeting(parseInt(id)),
      ]);
      setMeeting(mRes.data.data);
      setActionItems(aiRes.data.data || []);

      // วาระ — ทุก role โหลดได้ แต่ user เห็นอย่างเดียว
      const aRes = await agendasApi.getByMeeting(parseInt(id));
      const ags = aRes.data.data || [];
      const withDocs = await Promise.all(
        ags.map(async (ag: Agenda) => {
          try {
            const dr = await documentsApi.getByAgenda(ag.id);
            return { ...ag, documents: dr.data.data || [] };
          } catch { return { ...ag, documents: [] }; }
        })
      );
      setAgendas(withDocs);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, [id]);

  // โหลด users สำหรับ dropdown
  useEffect(() => {
    if (canEdit) {
      usersApi.getList()
        .then(r => setUsers(r.data.data || []))
        .catch(() => setUsers([]));
    }
  }, [canEdit]);

  const handleAddAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agForm.title.trim() || !id) return;
    setSavingAg(true);
    try {
      await agendasApi.create(parseInt(id), {
        title: agForm.title,
        description: agForm.description || undefined,
        duration_min: agForm.duration_min ? parseInt(agForm.duration_min) : undefined,
      });
      toast.success('เพิ่มวาระสำเร็จ');
      setAgForm({ title: '', description: '', duration_min: '' });
      setShowAgendaForm(false);
      loadAll();
    } catch { toast.error('เพิ่มวาระล้มเหลว'); }
    finally { setSavingAg(false); }
  };

  const handleDownloadPdf = async () => {
    if (!id) return;
    setLoadingPdf(true);
    try {
      const res = await pdfApi.getMeetingData(parseInt(id));
      setPrintData(res.data.data);
    } catch { toast.error('โหลดข้อมูลล้มเหลว'); }
    finally { setLoadingPdf(false); }
  };

  const handleRespond = async (status: 'accepted' | 'declined') => {
    if (!id) return;
    try {
      await participantsApi.respond(parseInt(id), status);
      toast.success(status === 'accepted' ? 'ยืนยันเข้าร่วมแล้ว' : 'ปฏิเสธแล้ว');
      loadAll();
    } catch { toast.error('บันทึกไม่สำเร็จ'); }
  };

  const handleStatusChange = async (aiId: number, status: string) => {
    try {
      await actionItemsApi.updateStatus(aiId, status);
      setActionItems(prev => prev.map(a => a.id === aiId ? { ...a, status: status as any } : a));
      toast.success('อัปเดตสำเร็จ');
    } catch { toast.error('ล้มเหลว'); }
  };

  const handleCreateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiForm.description.trim() || !id) return;
    setSavingAI(true);
    try {
      await actionItemsApi.create(parseInt(id), {
        description:  aiForm.description,
        assigned_to:  aiForm.assigned_to  ? parseInt(aiForm.assigned_to)  : undefined,
        due_date:     aiForm.due_date     || undefined,
        priority:     aiForm.priority,
        agenda_id:    aiForm.agenda_id    ? parseInt(aiForm.agenda_id)    : undefined,
      });
      toast.success('เพิ่ม Action Item สำเร็จ');
      setAIForm({ description: '', assigned_to: '', due_date: '', priority: 'medium', agenda_id: '' });
      setShowAIForm(false);
      const res = await actionItemsApi.getByMeeting(parseInt(id));
      setActionItems(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'เพิ่มไม่สำเร็จ');
    } finally { setSavingAI(false); }
  };

  const handleDeleteAI = async (aiId: number) => {
    if (!window.confirm('ยืนยันการลบ?')) return;
    try {
      await actionItemsApi.remove(aiId);
      setActionItems(prev => prev.filter(a => a.id !== aiId));
      toast.success('ลบสำเร็จ');
    } catch { toast.error('ลบล้มเหลว'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-gray-400 text-sm">กำลังโหลด...</p>
    </div>
  );
  if (!meeting) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-gray-400 text-sm">ไม่พบการประชุม</p>
    </div>
  );

  const myParticipant = meeting.participants?.find(p => p.user_id === user?.id);

  return (
    <div>
      {/* ── Header ── */}
      <div className="card p-5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`badge ${getMeetingStatusColor(meeting.status)}`}>
                {getMeetingStatusThai(meeting.status)}
              </span>
              <span className="badge badge-gray">{getMeetingTypeThai(meeting.meeting_type)}</span>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">{meeting.title}</h1>
            <p className="text-base text-gray-500 mt-1">
              {formatDateTime(meeting.meeting_date)}
              {meeting.location ? ` · ${meeting.location}` : ''}
            </p>
          </div>
          {canEdit && (
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={handleDownloadPdf} disabled={loadingPdf}
                className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-50">
                {loadingPdf ? '⏳' : '🖨️'} ดาวน์โหลดวาระ
              </button>
              <button onClick={() => navigate(`/meetings/${meeting.id}/edit`)} className="btn-secondary text-sm">
                แก้ไข
              </button>
              <Link to={`/minutes/${meeting.id}`} className="btn-primary text-sm">
                รายงานการประชุม
              </Link>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-base">
          <div><span className="text-gray-400">ประธาน: </span><span className="text-gray-700">{meeting.chairman_name || '-'}</span></div>
          <div><span className="text-gray-400">เลขา: </span><span className="text-gray-700">{meeting.secretary_name || '-'}</span></div>
          <div><span className="text-gray-400">ผู้สร้าง: </span><span className="text-gray-700">{meeting.created_by_name}</span></div>
        </div>

        {/* ปุ่มดาวน์โหลดสำหรับ user ทั่วไป */}
        {!canEdit && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <button onClick={handleDownloadPdf} disabled={loadingPdf}
              className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-50">
              {loadingPdf ? '⏳ กำลังโหลด...' : '🖨️ ดาวน์โหลดระเบียบวาระ (PDF)'}
            </button>
          </div>
        )}
        {myParticipant?.status === 'pending' && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
            <span className="text-sm text-gray-600">คุณได้รับการเชิญ:</span>
            <button onClick={() => handleRespond('accepted')} className="btn-primary text-sm py-1.5 px-3">✓ ยืนยัน</button>
            <button onClick={() => handleRespond('declined')} className="btn-secondary text-sm py-1.5 px-3">✗ ปฏิเสธ</button>
          </div>
        )}
      </div>

      {/* ── ก่อนวาระการประชุม (ทุก role เห็น) ── */}
      <PreAgendaSection meeting={meeting} canEdit={canEdit} onSaved={loadAll} />

      {/* ── Tabs ── */}
      <div className="flex border-b border-gray-200 mb-4">
        {([
          { key: 'agendas',      label: `ระเบียบวาระ (${agendas.length})` },
          { key: 'participants', label: `ผู้เข้าร่วม (${meeting.participants?.length || 0})` },
          { key: 'actions',      label: `Action Items (${actionItems.length})` },
        ] as const).map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-3 text-base border-b-2 transition-colors ${
              activeTab === t.key
                ? 'border-primary-600 text-primary-700 font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ══ TAB: ระเบียบวาระ ══ */}
      {activeTab === 'agendas' && (
        <div>
          {agendas.length === 0 && !showAgendaForm && (
            <div className="card p-10 text-center text-gray-400 text-sm mb-3">
              ยังไม่มีวาระการประชุม
            </div>
          )}
          {agendas.map(ag => (
            <AgendaCard key={ag.id} ag={ag} canEdit={canEdit} onRefresh={loadAll} />
          ))}
          {/* เพิ่มวาระ — เฉพาะ admin/secretary */}
          {canEdit && (
            <>
              {!showAgendaForm ? (
                <button onClick={() => setShowAgendaForm(true)} className="btn-secondary w-full mt-2">
                  + เพิ่มระเบียบวาระ
                </button>
              ) : (
                <form onSubmit={handleAddAgenda} className="card p-5 mt-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-700">
                      เพิ่มระเบียบวาระที่ {agendas.length + 1}
                    </h3>
                    <span className="text-xs text-gray-400">* จำเป็น</span>
                  </div>

                  {/* ── Preset buttons (วาระ 1-4 ที่ยังไม่มี) ── */}
                  {(() => {
                    const existingOrders = agendas.map(a => a.order_no);
                    const available = PRESET_AGENDAS.filter(p => !existingOrders.includes(p.order));
                    return available.length > 0 ? (
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">เลือกวาระมาตรฐาน:</p>
                        <div className="flex flex-wrap gap-2">
                          {available.map(p => (
                            <button
                              key={p.order}
                              type="button"
                              onClick={() => setAgForm({
                                title: p.title,
                                description: '',
                                duration_min: String(p.duration),
                              })}
                              className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
                                agForm.title === p.title
                                  ? 'bg-primary-600 text-white border-primary-600 font-medium'
                                  : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
                              }`}
                            >
                              วาระ {p.order}: {p.title}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setAgForm({ title: '', description: '', duration_min: '' })}
                            className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
                              !PRESET_AGENDAS.find(p => p.title === agForm.title)
                                ? 'bg-primary-600 text-white border-primary-600 font-medium'
                                : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
                            }`}
                          >
                            + วาระอื่นๆ
                          </button>
                        </div>
                      </div>
                    ) : null;
                  })()}

                  {/* ── ชื่อวาระ ── */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ชื่อวาระ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text" required
                      placeholder="เช่น เรื่องอื่นๆ / วาระพิเศษ"
                      value={agForm.title}
                      onChange={e => setAgForm(p => ({ ...p, title: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  {/* ── รายละเอียด ── */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียด</label>
                    <textarea
                      placeholder="รายละเอียดเนื้อหาวาระ..."
                      rows={3}
                      value={agForm.description}
                      onChange={e => setAgForm(p => ({ ...p, description: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  {/* ── เวลา ── */}
                  <div className="w-48">
                    <label className="block text-sm font-medium text-gray-700 mb-1">เวลาที่ใช้ (นาที)</label>
                    <input
                      type="number" placeholder="30" min="1"
                      value={agForm.duration_min}
                      onChange={e => setAgForm(p => ({ ...p, duration_min: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  <div className="flex gap-3 pt-2 border-t border-gray-100">
                    <button type="submit" disabled={savingAg} className="btn-primary">
                      {savingAg ? 'กำลังบันทึก...' : '+ เพิ่มวาระ'}
                    </button>
                    <button type="button" onClick={() => { setShowAgendaForm(false); setAgForm({ title: '', description: '', duration_min: '' }); }} className="btn-secondary">
                      ยกเลิก
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}

      {/* ══ TAB: ผู้เข้าร่วม ══ */}
      {activeTab === 'participants' && (
        <div className="card">
          {!meeting.participants?.length
            ? <p className="text-sm text-gray-400 text-center py-10">ไม่มีผู้เข้าร่วม</p>
            : (
              <div className="divide-y divide-gray-50">
                {meeting.participants.map(p => (
                  <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                      {getInitials(p.full_name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-medium text-gray-800">{p.full_name}</p>
                      <p className="text-sm text-gray-400">{p.department || p.email}</p>
                    </div>
                    <span className={`badge ${p.status === 'accepted' ? 'badge-green' : p.status === 'declined' ? 'badge-red' : 'badge-gray'}`}>
                      {p.status === 'accepted' ? 'ยืนยัน' : p.status === 'declined' ? 'ปฏิเสธ' : 'รอตอบ'}
                    </span>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      )}

      {/* ══ TAB: Action Items ══ */}
      {activeTab === 'actions' && (
        <div className="space-y-3">

          {/* ── ตาราง Action Items ── */}
          <div className="card overflow-hidden">
            {!actionItems.length ? (
              <div className="py-12 text-center">
                <p className="text-3xl mb-2">📋</p>
                <p className="text-gray-500 font-medium">ยังไม่มี Action Items</p>
                <p className="text-sm text-gray-400 mt-1">
                  {canEdit ? 'คลิก "+ เพิ่ม Action Item" ด้านล่าง' : 'เลขาฯ หรือ Admin จะเป็นผู้เพิ่มข้อมูล'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">ภารกิจ / มติ</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden md:table-cell">ผู้รับผิดชอบ</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden lg:table-cell">ครบกำหนด</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-gray-600 hidden sm:table-cell">ความสำคัญ</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">สถานะ</th>
                      {canEdit && <th className="px-4 py-3 w-12"></th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {actionItems.map(ai => {
                      const isOverdue = ai.due_date && new Date(ai.due_date) < new Date()
                        && ai.status !== 'done' && ai.status !== 'cancelled';
                      return (
                        <tr key={ai.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-base text-gray-800 leading-snug">{ai.description}</p>
                            {ai.agenda_title && (
                              <p className="text-xs text-gray-400 mt-0.5">วาระ: {ai.agenda_title}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                            {ai.assigned_to_name
                              ? <span className="flex items-center gap-1.5">
                                  <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-medium flex-shrink-0">
                                    {ai.assigned_to_name.charAt(0)}
                                  </span>
                                  {ai.assigned_to_name}
                                </span>
                              : <span className="text-gray-300">ไม่ระบุ</span>
                            }
                          </td>
                          <td className={`px-4 py-3 text-sm hidden lg:table-cell font-medium ${isOverdue ? 'text-red-500' : 'text-gray-600'}`}>
                            {ai.due_date ? (
                              <span className="flex items-center gap-1">
                                {isOverdue && <span>⚠️</span>}
                                {formatDate(ai.due_date)}
                              </span>
                            ) : <span className="text-gray-300">ไม่ระบุ</span>}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <span className={`badge text-xs ${
                              ai.priority === 'urgent' ? 'badge-red' :
                              ai.priority === 'high'   ? 'badge-amber' :
                              ai.priority === 'medium' ? 'badge-blue' : 'badge-gray'
                            }`}>{getPriorityThai(ai.priority)}</span>
                          </td>
                          <td className="px-4 py-3">
                            {canEdit ? (
                              <select
                                value={ai.status}
                                onChange={e => handleStatusChange(ai.id, e.target.value)}
                                className={`text-sm border rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-purple-400 ${
                                  ai.status === 'done'        ? 'bg-green-50  border-green-200  text-green-700' :
                                  ai.status === 'in_progress' ? 'bg-amber-50  border-amber-200  text-amber-700' :
                                  ai.status === 'cancelled'   ? 'bg-gray-100  border-gray-200   text-gray-500'  :
                                                                'bg-white     border-gray-200   text-gray-700'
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
                              }`}>{
                                ai.status === 'done' ? 'เสร็จแล้ว' :
                                ai.status === 'in_progress' ? 'กำลังทำ' :
                                ai.status === 'cancelled' ? 'ยกเลิก' : 'เปิด'
                              }</span>
                            )}
                          </td>
                          {canEdit && (
                            <td className="px-4 py-3">
                              <button
                                onClick={() => handleDeleteAI(ai.id)}
                                className="text-xs text-red-400 hover:text-red-600 transition-colors"
                                title="ลบ"
                              >🗑</button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── ฟอร์มเพิ่ม Action Item (admin/secretary) ── */}
          {canEdit && (
            <>
              {!showAIForm ? (
                <button
                  onClick={() => setShowAIForm(true)}
                  className="btn-secondary w-full"
                >
                  + เพิ่ม Action Item / มติที่ประชุม
                </button>
              ) : (
                <form onSubmit={handleCreateAI} className="card p-5 space-y-4">
                  <h3 className="font-semibold text-gray-700">เพิ่ม Action Item ใหม่</h3>

                  {/* ภารกิจ */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ภารกิจ / มติ <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required rows={3}
                      placeholder="เช่น ให้ฝ่ายการพยาบาลจัดทำรายงานผลการดำเนินงาน..."
                      value={aiForm.description}
                      onChange={e => setAIForm(p => ({ ...p, description: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* ผู้รับผิดชอบ */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ผู้รับผิดชอบ</label>
                      <select
                        value={aiForm.assigned_to}
                        onChange={e => setAIForm(p => ({ ...p, assigned_to: e.target.value }))}
                        className="input-field"
                      >
                        <option value="">-- ไม่ระบุ --</option>
                        {users.map((u: any) => (
                          <option key={u.id} value={u.id}>{u.full_name}{u.department ? ` (${u.department})` : ''}</option>
                        ))}
                      </select>
                    </div>

                    {/* วาระที่เกี่ยวข้อง */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">วาระที่เกี่ยวข้อง</label>
                      <select
                        value={aiForm.agenda_id}
                        onChange={e => setAIForm(p => ({ ...p, agenda_id: e.target.value }))}
                        className="input-field"
                      >
                        <option value="">-- ไม่ระบุ --</option>
                        {agendas.map(ag => (
                          <option key={ag.id} value={ag.id}>วาระ {ag.order_no}: {ag.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* ครบกำหนด */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ครบกำหนด</label>
                      <input
                        type="date"
                        value={aiForm.due_date}
                        onChange={e => setAIForm(p => ({ ...p, due_date: e.target.value }))}
                        className="input-field"
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>

                    {/* ความสำคัญ */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ความสำคัญ</label>
                      <select
                        value={aiForm.priority}
                        onChange={e => setAIForm(p => ({ ...p, priority: e.target.value }))}
                        className="input-field"
                      >
                        <option value="low">ต่ำ</option>
                        <option value="medium">กลาง</option>
                        <option value="high">สูง</option>
                        <option value="urgent">เร่งด่วน</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2 border-t border-gray-100">
                    <button type="submit" disabled={savingAI} className="btn-primary">
                      {savingAI ? 'กำลังบันทึก...' : '+ บันทึก Action Item'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowAIForm(false); setAIForm({ description: '', assigned_to: '', due_date: '', priority: 'medium', agenda_id: '' }); }}
                      className="btn-secondary"
                    >ยกเลิก</button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}
      {/* Print Modal */}
      {printData && <MeetingPrint data={printData} onClose={() => setPrintData(null)} />}
    </div>
  );
};

export default MeetingDetail;
