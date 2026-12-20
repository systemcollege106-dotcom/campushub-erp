import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Database,
  GraduationCap,
  Home,
  QrCode,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { fetchWithFallback, safeUpsert } from './lib/supabase';
import {
  FALLBACK_BUSES,
  FALLBACK_DRIVES,
  FALLBACK_NAAC_DOCS,
  FALLBACK_OUTPASSES,
  FALLBACK_PARENT_ALERTS,
  FALLBACK_STUDENTS,
} from './data/fallbackData';
import StudentModule from './components/modules/StudentModule';
import FacultyModule from './components/modules/FacultyModule';
import TpoModule from './components/modules/TpoModule';
import WardenModule from './components/modules/WardenModule';

const ROLES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'faculty', label: 'Faculty', icon: Users },
  { id: 'tpo', label: 'TPO', icon: Briefcase },
  { id: 'warden', label: 'Warden', icon: Shield },
];

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'action', label: 'Action / Scan', icon: QrCode },
  { id: 'updates', label: 'Updates', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
];

function generateQrToken() {
  return `CH-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

export default function App() {
  const [role, setRole] = useState('student');
  const [activeTab, setActiveTab] = useState('home');
  const [dbMode, setDbMode] = useState('connecting');

  const [students, setStudents] = useState(FALLBACK_STUDENTS);
  const [drives, setDrives] = useState(FALLBACK_DRIVES);
  const [outpasses, setOutpasses] = useState(FALLBACK_OUTPASSES);
  const [buses, setBuses] = useState(FALLBACK_BUSES);
  const [naacDocs, setNaacDocs] = useState(FALLBACK_NAAC_DOCS);
  const [parentAlerts, setParentAlerts] = useState(FALLBACK_PARENT_ALERTS);

  const [facultyQrToken, setFacultyQrToken] = useState(generateQrToken);
  const [qrCountdown, setQrCountdown] = useState(10);

  useEffect(() => {
    let mounted = true;
    async function loadAll() {
      const [sRes, dRes, oRes, bRes, nRes, aRes] = await Promise.all([
        fetchWithFallback('students', FALLBACK_STUDENTS),
        fetchWithFallback('placement_drives', FALLBACK_DRIVES),
        fetchWithFallback('outpasses', FALLBACK_OUTPASSES),
        fetchWithFallback('bus_routes', FALLBACK_BUSES),
        fetchWithFallback('naac_documents', FALLBACK_NAAC_DOCS),
        fetchWithFallback('parent_alerts', FALLBACK_PARENT_ALERTS),
      ]);
      if (!mounted) return;
      setStudents(sRes.data);
      setDrives(dRes.data);
      setOutpasses(oRes.data);
      setBuses(bRes.data);
      setNaacDocs(nRes.data);
      setParentAlerts(aRes.data);
      const anyLive = [sRes, dRes, oRes, bRes].some((r) => r.source === 'supabase');
      setDbMode(anyLive ? 'supabase' : 'demo');
    }
    loadAll();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setFacultyQrToken(generateQrToken());
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setActiveTab('home');
  };

  const handleMarkAttendance = (studentId) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, attendance_pct: Math.min(100, Number((Number(s.attendance_pct) + 0.5).toFixed(1))) } : s
      )
    );
  };

  const handleSubmitOutpass = (newPass) => {
    const record = {
      ...newPass,
      id: `OP-${Math.floor(4030 + Math.random() * 900)}`,
      status: 'Pending',
      gate_status: 'Inside',
      qr_token: `CH-OP-${Date.now().toString().slice(-4)}`,
    };
    setOutpasses((prev) => [record, ...prev]);
    safeUpsert('outpasses', record);
  };

  const handleDecideOutpass = (id, decision) => {
    setOutpasses((prev) =>
      prev.map((op) => {
        if (op.id !== id) return op;
        const updated = {
          ...op,
          status: decision,
          qr_token: decision === 'Approved' ? `CH-${op.id}-APPROVED` : op.qr_token,
        };
        safeUpsert('outpasses', updated);
        return updated;
      })
    );
  };

  const handleToggleGateStatus = (id, nextGateStatus) => {
    setOutpasses((prev) =>
      prev.map((op) => {
        if (op.id !== id) return op;
        const updated = { ...op, gate_status: nextGateStatus };
        safeUpsert('outpasses', updated);
        return updated;
      })
    );
  };

  const handleUpdateBusStatus = (busId, nextStatus) => {
    const etaNote =
      nextStatus === 'On Time'
        ? 'On Schedule (Live GPS)'
        : nextStatus === 'Delayed'
        ? 'Delayed by ~15 mins (Traffic)'
        : 'Breakdown — Backup bus dispatched';
    setBuses((prev) =>
      prev.map((b) => {
        if (b.id !== busId) return b;
        const updated = { ...b, status: nextStatus, eta: etaNote };
        safeUpsert('bus_routes', updated);
        return updated;
      })
    );
  };

  const handleCreateDrive = (drive) => {
    const record = { ...drive, id: `drv-${Date.now()}` };
    setDrives((prev) => [record, ...prev]);
    safeUpsert('placement_drives', record);
  };

  const handleUploadNaacDoc = (doc) => {
    const record = {
      ...doc,
      id: `doc-${Date.now()}`,
      uploaded_at: 'Just now',
    };
    setNaacDocs((prev) => [record, ...prev]);
    safeUpsert('naac_documents', record);
  };

  const handleSendParentAlert = (student, subject) => {
    const record = {
      id: `alrt-${Date.now()}`,
      student_name: student.name,
      enrollment_no: student.enrollment_no,
      subject,
      parent_phone: student.parent_phone,
      sent_at: 'Just now',
      status: 'SMS + WhatsApp Delivered',
    };
    setParentAlerts((prev) => [record, ...prev]);
    safeUpsert('parent_alerts', record);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-800 text-white font-extrabold flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 leading-tight">CampusHub ERP</h1>
              <p className="text-[11px] text-slate-500">SIRT / LNCT Bhopal Edition</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-b border-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Demo Role Switcher
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => handleRoleSwitch(r.id)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-blue-800 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-800' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-2">
          <Database className={`w-3.5 h-3.5 ${dbMode === 'supabase' ? 'text-emerald-600' : 'text-blue-800'}`} />
          <span>{dbMode === 'supabase' ? 'Supabase Live Synced' : 'Supabase + Instant Demo'}</span>
        </div>
      </aside>

      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-800 text-white flex items-center justify-center font-bold">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm text-slate-900 leading-none">CampusHub</h1>
                <span className="text-[10px] text-slate-500">Engineering ERP</span>
              </div>
            </div>

            <div className="hidden md:block">
              <h2 className="text-sm font-bold text-slate-800 capitalize">
                {role} Portal • {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h2>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl md:hidden">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleRoleSwitch(r.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                    role === r.id ? 'bg-blue-800 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <span
              className={`hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                dbMode === 'supabase'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-blue-800 border-blue-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${dbMode === 'supabase' ? 'bg-emerald-600' : 'bg-blue-800'}`} />
              {dbMode === 'supabase' ? 'Live DB' : 'Demo Ready'}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 pb-24 md:pb-8">
          <div className="max-w-3xl mx-auto">
            {role === 'student' && (
              <StudentModule
                activeTab={activeTab}
                student={students[0]}
                drives={drives}
                outpasses={outpasses}
                buses={buses}
                facultyQrToken={facultyQrToken}
                onMarkAttendance={handleMarkAttendance}
                onSubmitOutpass={handleSubmitOutpass}
              />
            )}

            {role === 'faculty' && (
              <FacultyModule
                activeTab={activeTab}
                facultyQrToken={facultyQrToken}
                qrCountdown={qrCountdown}
                onForceRefreshQr={() => {
                  setFacultyQrToken(generateQrToken());
                  setQrCountdown(10);
                }}
                parentAlerts={parentAlerts}
                onSendParentAlert={handleSendParentAlert}
                naacDocs={naacDocs}
                onUploadNaacDoc={handleUploadNaacDoc}
                students={students}
              />
            )}

            {role === 'tpo' && (
              <TpoModule
                activeTab={activeTab}
                drives={drives}
                students={students}
                onCreateDrive={handleCreateDrive}
              />
            )}

            {role === 'warden' && (
              <WardenModule
                activeTab={activeTab}
                outpasses={outpasses}
                buses={buses}
                onDecideOutpass={handleDecideOutpass}
                onToggleGateStatus={handleToggleGateStatus}
                onUpdateBusStatus={handleUpdateBusStatus}
              />
            )}
          </div>
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 px-2 py-1.5">
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                  active ? 'text-blue-800 bg-blue-50/70' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
