import React, { useEffect, useRef } from 'react';
import {
  formatDate, formatDateTime,
  getMeetingTypeThai, getPriorityThai, getActionStatusThai
} from '../../utils/helpers';

const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

interface Props { data: any; onClose: () => void; }

const MeetingPrint: React.FC<Props> = ({ data, onClose }) => {
  const { meeting, agendas, participants, actionItems } = data;
  const printFrameRef = useRef<HTMLIFrameElement>(null);

  // สร้าง HTML content สำหรับพิมพ์
  const buildHtml = () => {
    const docList = (docs: any[]) => docs.length === 0 ? '' : `
      <div class="doc-list">
        <strong>เอกสารแนบ:</strong>
        ${docs.map((d: any, i: number) => `
          <div class="doc-item">${i+1}. ${
            d.doc_type === 'link'
              ? `<a href="${d.link_url}">${d.link_name || d.link_url}</a>`
              : `<a href="${API_BASE}${d.file_path}">${d.original_name}</a>`
          }</div>
        `).join('')}
      </div>`;

    const agendaHtml = agendas.map((ag: any) => `
      <div class="agenda-block">
        <div class="agenda-title">
          ระเบียบวาระที่ ${ag.order_no} &nbsp; ${ag.title}
          ${ag.duration_min ? `<span class="agenda-meta">(${ag.duration_min} นาที)</span>` : ''}
        </div>
        ${ag.presenter_name ? `<div class="agenda-meta">ผู้นำเสนอ: ${ag.presenter_name}</div>` : ''}
        ${ag.description ? `<div class="agenda-desc">${ag.description}</div>` : ''}
        ${docList(ag.documents || [])}
        ${ag.summary ? `
          <div class="summary-box">
            <div class="summary-label">สรุปการพิจารณา</div>
            <div class="summary-text">${ag.summary}</div>
          </div>` : ''}
        ${ag.resolution ? `
          <div class="resolution-box">
            <div class="summary-label">มติที่ประชุม</div>
            <div class="summary-text">${ag.resolution}</div>
          </div>` : ''}
        ${ag.summary_by_name ? `
          <div class="agenda-meta" style="margin-top:4px">
            บันทึกโดย ${ag.summary_by_name} · ${formatDateTime(ag.summary_at)}
          </div>` : ''}
      </div>`).join('');

    const aiRows = actionItems.map((ai: any, i: number) => `
      <tr style="background:${i%2===0?'#fff':'#f9f8ff'}">
        <td style="text-align:center">${i+1}</td>
        <td>${ai.description}${ai.agenda_title ? `<br><span style="color:#888;font-size:12px">วาระ: ${ai.agenda_title}</span>` : ''}</td>
        <td>${ai.assigned_to_name || '-'}</td>
        <td>${ai.due_date ? formatDate(ai.due_date) : '-'}</td>
        <td>${getPriorityThai(ai.priority)}</td>
        <td>${getActionStatusThai(ai.status)}</td>
      </tr>`).join('');

    const partRows = participants.map((p: any, i: number) => `
      <tr style="background:${i%2===0?'#fff':'#f9f8ff'}">
        <td style="text-align:center">${i+1}</td>
        <td>${p.full_name}</td>
        <td>${p.department || '-'}</td>
      </tr>`).join('');

    const preAgenda = [meeting.pre_agenda_1, meeting.pre_agenda_2, meeting.pre_agenda_3]
      .filter(Boolean)
      .map((v: string, i: number) => `<div class="pre-item">เรื่องที่ ${['๑','๒','๓'][i]}: ${v}</div>`)
      .join('');

    return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width"/>
  <title>ระเบียบวาระการประชุม — ${meeting.title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Sarabun', sans-serif;
      font-size: 14pt;
      color: #000;
      background: #fff;
      padding: 0;
    }
    @page { size: A4; margin: 15mm 20mm; }
    .page { max-width: 100%; }

    /* Header */
    .header { text-align: center; margin-bottom: 20px; }
    .header img { width: 72px; height: 72px; object-fit: contain; margin-bottom: 6px; }
    .header h1 { font-size: 16pt; font-weight: 700; margin: 3px 0; }
    .header h2 { font-size: 14pt; font-weight: 700; margin: 3px 0; }
    .header p  { font-size: 13pt; margin: 2px 0; }
    .divider   { border: none; border-top: 2px solid #000; margin: 10px 0; }

    /* Info grid */
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 30px; margin-bottom: 14px; font-size: 13pt; }

    /* Section */
    .section { margin-bottom: 18px; }
    .section-title {
      font-size: 14pt; font-weight: 700;
      border-bottom: 1px solid #333;
      padding-bottom: 4px; margin-bottom: 10px;
    }

    /* Pre-agenda */
    .pre-item { margin-bottom: 4px; font-size: 13pt; }

    /* Agenda */
    .agenda-block  { margin-bottom: 18px; page-break-inside: avoid; }
    .agenda-title  { font-weight: 700; font-size: 14pt; margin-bottom: 4px; }
    .agenda-meta   { color: #555; font-size: 12pt; margin-bottom: 3px; margin-left: 12px; }
    .agenda-desc   { margin-left: 12px; margin-bottom: 6px; font-size: 13pt; white-space: pre-wrap; }
    .doc-list      { margin-left: 12px; margin-bottom: 6px; font-size: 12pt; }
    .doc-item      { margin-bottom: 2px; }
    .doc-item a    { color: #1a56db; }
    .summary-box   { margin-left: 12px; padding: 7px 12px; border-left: 3px solid #7c3aed; background: #f5f3ff; margin-bottom: 6px; }
    .resolution-box{ margin-left: 12px; padding: 7px 12px; border-left: 3px solid #4c1d95; background: #ede9fe; margin-bottom: 6px; }
    .summary-label { font-weight: 700; font-size: 12pt; margin-bottom: 3px; }
    .summary-text  { white-space: pre-wrap; font-size: 13pt; }

    /* Tables */
    table { width: 100%; border-collapse: collapse; font-size: 12pt; margin-bottom: 10px; }
    th, td { border: 1px solid #999; padding: 5px 8px; }
    th { background: #ede9fe; font-weight: 700; text-align: left; }

    /* Signature */
    .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; }
    .sig-box  { text-align: center; }
    .sig-line { border-bottom: 1px solid #333; margin-bottom: 6px; padding-bottom: 36px; }
    .sig-name { font-size: 13pt; color: #333; }

    /* Footer */
    .print-footer { margin-top: 20px; text-align: center; font-size: 11pt; color: #aaa; }
  </style>
</head>
<body>
<div class="page">

  <!-- Header -->
  <div class="header">
    <img src="${window.location.origin}/logosiri.png" alt="logo"
         onerror="this.style.display='none'"/>
    <h1>ระเบียบวาระการประชุม</h1>
    <h2>${meeting.title}</h2>
    <p>วันที่ ${formatDate(meeting.meeting_date, 'dd MMMM yyyy')} เวลา ${formatDate(meeting.meeting_date, 'HH:mm')} น.</p>
    ${meeting.location ? `<p>ณ ${meeting.location}</p>` : ''}
    <hr class="divider"/>
  </div>

  <!-- Info -->
  <div class="section">
    <div class="info-grid">
      ${meeting.chairman_name ? `<span><b>ประธาน:</b> ${meeting.chairman_name}</span>` : ''}
      ${meeting.secretary_name ? `<span><b>เลขานุการ:</b> ${meeting.secretary_name}</span>` : ''}
      <span><b>ประเภท:</b> ${getMeetingTypeThai(meeting.meeting_type)}</span>
      <span><b>ผู้เข้าร่วม:</b> ${participants.length} คน</span>
    </div>
  </div>

  <!-- ก่อนวาระ -->
  ${preAgenda ? `
  <div class="section">
    <div class="section-title">ก่อนวาระการประชุม</div>
    ${preAgenda}
  </div>` : ''}

  <!-- Agendas -->
  ${agendas.length > 0 ? `
  <div class="section">
    <div class="section-title">ระเบียบวาระการประชุม</div>
    ${agendaHtml}
  </div>` : ''}

  <!-- Action Items -->
  ${actionItems.length > 0 ? `
  <div class="section" style="page-break-before:auto">
    <div class="section-title">มติ / Action Items (${actionItems.length} รายการ)</div>
    <table>
      <thead>
        <tr>
          <th style="width:5%">ที่</th>
          <th style="width:38%">ภารกิจ / มติ</th>
          <th style="width:18%">ผู้รับผิดชอบ</th>
          <th style="width:13%">ครบกำหนด</th>
          <th style="width:11%">ความสำคัญ</th>
          <th style="width:11%">สถานะ</th>
        </tr>
      </thead>
      <tbody>${aiRows}</tbody>
    </table>
  </div>` : ''}

  <!-- Participants -->
  ${participants.length > 0 ? `
  <div class="section" style="page-break-before:auto">
    <div class="section-title">รายชื่อผู้เข้าร่วมประชุม (${participants.length} คน)</div>
    <table>
      <thead>
        <tr>
          <th style="width:8%">ที่</th>
          <th style="width:52%">ชื่อ-นามสกุล</th>
          <th>แผนก / หน่วยงาน</th>
        </tr>
      </thead>
      <tbody>${partRows}</tbody>
    </table>
  </div>` : ''}

  <!-- Signatures -->
  <div class="sig-grid">
    <div class="sig-box">
      <div class="sig-line"></div>
      <div style="font-weight:700">ประธานในที่ประชุม</div>
      <div class="sig-name">(${meeting.chairman_name || '..............................'})</div>
      <div class="sig-name">วันที่ ......................................</div>
    </div>
    <div class="sig-box">
      <div class="sig-line"></div>
      <div style="font-weight:700">เลขานุการ</div>
      <div class="sig-name">(${meeting.secretary_name || '..............................'})</div>
      <div class="sig-name">วันที่ ......................................</div>
    </div>
  </div>

  <div class="print-footer">
    พิมพ์เมื่อ ${formatDateTime(new Date().toISOString())} · ระบบวาระการประชุม โรงพยาบาลสิรินธร
  </div>

</div>
</body>
</html>`;
  };

  const handlePrint = () => {
    // เปิด window ใหม่แล้วพิมพ์ — วิธีที่ทำงานได้แน่นอน
    const html   = buildHtml();
    const win    = window.open('', '_blank', 'width=900,height=700');
    if (!win) { alert('กรุณาอนุญาต pop-up ใน browser แล้วลองใหม่'); return; }
    win.document.open();
    win.document.write(html);
    win.document.close();
    // รอ font โหลดก่อนพิมพ์
    win.onload = () => {
      setTimeout(() => {
        win.focus();
        win.print();
        // ปิด window หลังพิมพ์ (optional)
        // win.close();
      }, 800);
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex-shrink-0 bg-gradient-to-r from-violet-800 to-purple-700 text-white px-6 py-3 flex items-center justify-between shadow-lg">
        <div>
          <h2 className="font-semibold text-lg">ตัวอย่างระเบียบวาระ</h2>
          <p className="text-white/70 text-sm">{meeting.title}</p>
        </div>
        <div className="flex gap-3 items-center">
          <button
            onClick={handlePrint}
            className="bg-white text-purple-700 hover:bg-purple-50 px-5 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 shadow transition-colors"
          >
            🖨️ พิมพ์ / บันทึก PDF
          </button>
          <button onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white text-2xl transition-colors">
            ×
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto bg-gray-200 p-6">
        <div className="max-w-[210mm] mx-auto bg-white shadow-2xl rounded-sm"
             style={{ minHeight: '297mm', padding: '15mm 20mm', fontSize: '14pt', fontFamily: 'Sarabun, sans-serif' }}>

          {/* Header */}
          <div className="text-center mb-5">
            <div className="flex justify-center mb-2">
              <img src="/logosiri.png" alt="logo" className="w-16 h-16 object-contain"
                   onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            </div>
            <div className="text-xl font-bold">ระเบียบวาระการประชุม</div>
            <div className="text-xl font-bold mt-1">{meeting.title}</div>
            <div className="mt-1">วันที่ {formatDate(meeting.meeting_date, 'dd MMMM yyyy')} เวลา {formatDate(meeting.meeting_date, 'HH:mm')} น.</div>
            {meeting.location && <div>ณ {meeting.location}</div>}
            <hr className="border-t-2 border-black mt-3"/>
          </div>

          {/* Info */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-4 text-sm">
            {meeting.chairman_name  && <div><b>ประธาน:</b> {meeting.chairman_name}</div>}
            {meeting.secretary_name && <div><b>เลขานุการ:</b> {meeting.secretary_name}</div>}
            <div><b>ประเภท:</b> {getMeetingTypeThai(meeting.meeting_type)}</div>
            <div><b>ผู้เข้าร่วม:</b> {participants.length} คน</div>
          </div>

          {/* ก่อนวาระ */}
          {(meeting.pre_agenda_1 || meeting.pre_agenda_2 || meeting.pre_agenda_3) && (
            <div className="mb-5">
              <div className="font-bold text-base border-b border-gray-400 pb-1 mb-2">ก่อนวาระการประชุม</div>
              {meeting.pre_agenda_1 && <div className="mb-1">เรื่องที่ ๑: {meeting.pre_agenda_1}</div>}
              {meeting.pre_agenda_2 && <div className="mb-1">เรื่องที่ ๒: {meeting.pre_agenda_2}</div>}
              {meeting.pre_agenda_3 && <div className="mb-1">เรื่องที่ ๓: {meeting.pre_agenda_3}</div>}
            </div>
          )}

          {/* Agendas */}
          {agendas.length > 0 && (
            <div className="mb-5">
              <div className="font-bold text-base border-b border-gray-400 pb-1 mb-3">ระเบียบวาระการประชุม</div>
              {agendas.map((ag: any) => (
                <div key={ag.id} className="mb-4">
                  <div className="font-bold">
                    ระเบียบวาระที่ {ag.order_no} &nbsp; {ag.title}
                    {ag.duration_min && <span className="text-gray-500 font-normal text-sm ml-2">({ag.duration_min} นาที)</span>}
                  </div>
                  {ag.presenter_name && <div className="ml-3 text-gray-500 text-sm">ผู้นำเสนอ: {ag.presenter_name}</div>}
                  {ag.description   && <div className="ml-3 mt-1 whitespace-pre-wrap text-sm">{ag.description}</div>}
                  {ag.documents?.length > 0 && (
                    <div className="ml-3 mt-1 text-sm text-gray-600">
                      <b>เอกสารแนบ:</b>
                      {ag.documents.map((d: any, i: number) => (
                        <div key={d.id}>
                          {i+1}. {d.doc_type === 'link'
                            ? <a href={d.link_url} className="text-purple-600">{d.link_name || d.link_url}</a>
                            : <span className="text-purple-600">{d.original_name}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {ag.summary && (
                    <div className="ml-3 mt-2 pl-3 border-l-4 border-purple-400 bg-purple-50 py-2 text-sm">
                      <div className="font-bold text-purple-800 mb-1">สรุปการพิจารณา</div>
                      <div className="whitespace-pre-wrap">{ag.summary}</div>
                    </div>
                  )}
                  {ag.resolution && (
                    <div className="ml-3 mt-2 pl-3 border-l-4 border-purple-700 bg-violet-50 py-2 text-sm">
                      <div className="font-bold text-purple-900 mb-1">มติที่ประชุม</div>
                      <div className="whitespace-pre-wrap">{ag.resolution}</div>
                    </div>
                  )}
                  {ag.summary_by_name && (
                    <div className="ml-3 text-xs text-gray-400 mt-1">
                      บันทึกโดย {ag.summary_by_name} · {formatDateTime(ag.summary_at)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Action Items */}
          {actionItems.length > 0 && (
            <div className="mb-5">
              <div className="font-bold text-base border-b border-gray-400 pb-1 mb-2">มติ / Action Items ({actionItems.length} รายการ)</div>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-purple-100">
                    <th className="border border-gray-400 px-2 py-1 w-8">ที่</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">ภารกิจ / มติ</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">ผู้รับผิดชอบ</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">ครบกำหนด</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">ความสำคัญ</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">สถานะ</th>
                  </tr>
                </thead>
                <tbody>
                  {actionItems.map((ai: any, i: number) => (
                    <tr key={ai.id} className={i%2===0?'bg-white':'bg-purple-50'}>
                      <td className="border border-gray-300 px-2 py-1 text-center">{i+1}</td>
                      <td className="border border-gray-300 px-2 py-1">
                        {ai.description}
                        {ai.agenda_title && <div className="text-xs text-gray-400">วาระ: {ai.agenda_title}</div>}
                      </td>
                      <td className="border border-gray-300 px-2 py-1">{ai.assigned_to_name||'-'}</td>
                      <td className="border border-gray-300 px-2 py-1">{ai.due_date ? formatDate(ai.due_date) : '-'}</td>
                      <td className="border border-gray-300 px-2 py-1">{getPriorityThai(ai.priority)}</td>
                      <td className="border border-gray-300 px-2 py-1">{getActionStatusThai(ai.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Participants */}
          {participants.length > 0 && (
            <div className="mb-5">
              <div className="font-bold text-base border-b border-gray-400 pb-1 mb-2">รายชื่อผู้เข้าร่วมประชุม ({participants.length} คน)</div>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-purple-100">
                    <th className="border border-gray-400 px-2 py-1 w-10">ที่</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">ชื่อ-นามสกุล</th>
                    <th className="border border-gray-400 px-2 py-1 text-left">แผนก / หน่วยงาน</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p: any, i: number) => (
                    <tr key={p.id} className={i%2===0?'bg-white':'bg-purple-50'}>
                      <td className="border border-gray-300 px-2 py-1 text-center">{i+1}</td>
                      <td className="border border-gray-300 px-2 py-1">{p.full_name}</td>
                      <td className="border border-gray-300 px-2 py-1">{p.department||'-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-16 mt-12">
            {[
              { title: 'ประธานในที่ประชุม', name: meeting.chairman_name },
              { title: 'เลขานุการ',         name: meeting.secretary_name },
            ].map(s => (
              <div key={s.title} className="text-center">
                <div className="border-b border-gray-400 mb-2 pb-10"></div>
                <div className="font-bold">{s.title}</div>
                <div className="text-gray-500 text-sm">({s.name || '..............................'})</div>
                <div className="text-gray-500 text-sm mt-1">วันที่ ......................................</div>
              </div>
            ))}
          </div>

          <div className="text-center text-xs text-gray-400 mt-6">
            พิมพ์เมื่อ {formatDateTime(new Date().toISOString())} · ระบบวาระการประชุม โรงพยาบาลสิรินธร
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingPrint;
