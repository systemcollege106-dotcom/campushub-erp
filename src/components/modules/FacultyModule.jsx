import React, { useState } from 'react';
import {
  BellRing,
  BookOpen,
  CheckCircle2,
  FileText,
  FolderKanban,
  MessageSquareWarning,
  RefreshCw,
  Send,
  UploadCloud,
  Users,
} from 'lucide-react';
import QrCodeSvg from '../QrCodeSvg';

const NAAC_CATEGORIES = [
  'NAAC Criterion 1 (Curricular Aspects)',
  'NAAC Criterion 2 (Teaching-Learning)',
  'NAAC Criterion 3 (Research & Innovation)',
  'NBA Criterion 3 (Course Outcomes)',
  'NAAC Criterion 6 (Governance)',
];

export default function FacultyModule({
  activeTab,
  facultyQrToken,
  qrCountdown,
  onForceRefreshQr,
  parentAlerts,
  onSendParentAlert,
  naacDocs,
  onUploadNaacDoc,
  students,
}) {
  const [selectedSubject, setSelectedSubject] = useState('CS-601 Machine Learning');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState(NAAC_CATEGORIES[3]);
  const [docFile, setDocFile] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [absentStudentId, setAbsentStudentId] = useState(students[2]?.id || students[0]?.id || '');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const handleDocUpload = (e) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    onUploadNaacDoc({
      title: docTitle.trim(),
      category: docCategory,
      academic_year: '2025-26',
      uploaded_by: 'Prof. Rajesh Verma',
      file_name: docFile || `${docTitle.trim().replace(/\s+/g, '_')}.pdf`,
    });
    setDocTitle('');
    setDocFile('');
    setUploadSuccess('Document archived in NAAC/NBA compliance repository.');
    setTimeout(() => setUploadSuccess(''), 3500);
  };

  const handleTriggerAlert = () => {
    const stu = students.find((s) => s.id === absentStudentId);
    if (!stu) return;
    onSendParentAlert(stu, selectedSubject);
  };

  const filteredDocs = filterCat === 'All' ? naacDocs : naacDocs.filter((d) => d.category === filterCat);

  if (activeTab === 'home') {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-800 to-blue-950 rounded-2xl p-5 text-white shadow-md">
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">Faculty Console • CSE Dept</p>
          <h2 className="text-xl font-extrabold mt-1">Prof. Rajesh Verma</h2>
          <p className="text-xs text-blue-100 mt-0.5">NAAC Criterion-II Coordinator • SIRT / LNCT Campus</p>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold">4</p>
              <p className="text-[11px] text-blue-100">Lectures Today</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold text-emerald-300">86%</p>
              <p className="text-[11px] text-blue-100">Avg Attendance</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold">{naacDocs.length}</p>
              <p className="text-[11px] text-blue-100">NAAC Files</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-800" />
            Today&apos;s Lecture Schedule
          </h3>
          <div className="space-y-2 text-xs">
            {[
              { time: '09:30 AM', sub: 'CS-601 Machine Learning', room: 'Block-A 204', status: 'Completed' },
              { time: '11:15 AM', sub: 'CS-602 Computer Networks', room: 'Block-A 208', status: 'Live Now' },
              { time: '02:00 PM', sub: 'CS-604 Cloud Computing Lab', room: 'CSE Lab-3', status: 'Upcoming' },
            ].map((lec) => (
              <div key={lec.time} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{lec.sub}</p>
                  <p className="text-slate-500">{lec.time} • {lec.room}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                    lec.status === 'Live Now'
                      ? 'bg-emerald-100 text-emerald-800'
                      : lec.status === 'Completed'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {lec.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'action') {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full">
                Anti-Proxy Dynamic QR
              </span>
              <h3 className="font-bold text-slate-900 mt-1">Live Class Attendance</h3>
            </div>
            <button
              onClick={onForceRefreshQr}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-blue-800"
              title="Force Refresh QR"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full mb-4 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50"
          >
            <option>CS-601 Machine Learning</option>
            <option>CS-602 Computer Networks</option>
            <option>CS-604 Cloud Computing Lab</option>
          </select>

          <div className="flex flex-col items-center bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <QrCodeSvg value={`${selectedSubject}|${facultyQrToken}`} size={184} fgColor="#1E40AF" />
            <p className="mt-3 text-xs font-mono font-bold text-blue-800 bg-blue-50 px-3 py-1 rounded-lg">
              TOKEN: {facultyQrToken}
            </p>
            <div className="w-full max-w-xs mt-3">
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Auto-refreshes every 10s</span>
                <span className="text-blue-800 font-bold">{qrCountdown}s</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-800 transition-all duration-700"
                  style={{ width: `${(qrCountdown / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleDocUpload} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-blue-800" />
            <h3 className="font-bold text-slate-900">NAAC / NBA Document Upload</h3>
          </div>

          {uploadSuccess && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {uploadSuccess}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-600">Document Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Internal Assessment Lab Rubric Sem-6"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">NAAC / NBA Category</label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {NAAC_CATEGORIES.map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Attach PDF / Excel File</label>
            <input
              type="file"
              onChange={(e) => setDocFile(e.target.files?.[0]?.name || '')}
              className="mt-1 w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-800 file:font-semibold"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm transition"
          >
            Upload to NAAC / NBA Vault
          </button>
        </form>
      </div>
    );
  }

  if (activeTab === 'updates') {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-blue-800" />
              Parent Absent Alert Log
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800">
              SMS + WhatsApp Sim
            </span>
          </div>

          <div className="flex gap-2">
            <select
              value={absentStudentId}
              onChange={(e) => setAbsentStudentId(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.enrollment_no})
                </option>
              ))}
            </select>
            <button
              onClick={handleTriggerAlert}
              className="px-3.5 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Send Alert
            </button>
          </div>

          <div className="space-y-2 pt-1">
            {parentAlerts.map((alert) => (
              <div key={alert.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">
                    {alert.student_name} ({alert.enrollment_no})
                  </p>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {alert.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Missed: <strong>{alert.subject}</strong> • To: {alert.parent_phone}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <BellRing className="w-3 h-3" /> {alert.sent_at}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-blue-800" />
              NAAC / NBA Documents
            </h3>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold"
            >
              <option value="All">All Categories</option>
              {NAAC_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{doc.title}</p>
                  <p className="text-[11px] text-blue-800 font-medium">{doc.category}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {doc.file_name} • AY {doc.academic_year} • {doc.uploaded_at}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-800 text-white font-bold flex items-center justify-center">
          RV
        </div>
        <div>
          <h2 className="font-bold text-slate-900">Prof. Rajesh Verma</h2>
          <p className="text-xs text-slate-500">Associate Professor • Dept. of CSE</p>
        </div>
      </div>
      <div className="text-xs text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
        <p className="flex items-center gap-2"><Users className="w-4 h-4 text-blue-800" /> Mentor Batch: CSE 6th Sem (62 Students)</p>
        <p><strong>Employee ID:</strong> FAC-CSE-104</p>
        <p><strong>Accreditation Role:</strong> NAAC Criterion-II & NBA File Lead</p>
      </div>
    </div>
  );
}
