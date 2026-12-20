import React, { useEffect, useState } from 'react';
import {
  Bell,
  Database,
  Home,
  LogOut,
  QrCode,
  User,
} from 'lucide-react';
import { supabase, fetchWithFallback, safeUpsert } from './lib/supabase';
import {
  FALLBACK_BUSES,
  FALLBACK_DRIVES,
  FALLBACK_NAAC_DOCS,
  FALLBACK_OUTPASSES,
  FALLBACK_PARENT_ALERTS,
  FALLBACK_STUDENTS,
} from './data/fallbackData';
import AuthScreen from './components/AuthScreen';
import StudentModule from './components/modules/StudentModule';
import FacultyModule from './components/modules/FacultyModule';
import TpoModule from './components/modules/TpoModule';
import WardenModule from './components/modules/WardenModule';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'action', label: 'Action / Scan', icon: QrCode },
  { id: 'updates', label: 'Updates', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
];

function generateQrToken() {
  return `SIRT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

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

  // Check Supabase Auth Session
  useEffect(() => {
    let mounted = true;

    async function fetchProfile(user) {
      if (!user) {
        
        
        if (mounted) {
          setProfile(null);
          setAuthLoading(false);
        }
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();



      
            if (mounted) {
        setProfile(
          data || {
            role: user.user_metadata?.role || 'student',
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'SIRT User',
            email: user.email,
            college_id: user.user_metadata?.college_id || '0133CS231001',
          }
        );
        setAuthLoading(false);
            }
      

      
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      fetchProfile(currentSession?.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      fetchProfile(newSession?.user);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load ERP Data
  useEffect(() => {
    if (!session) return;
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
  }, [session]);

  // Dynamic QR Timer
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setActiveTab('home');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <img
          src="/sirt-logo.png"
          alt="SIRT Bhopal"
          className="w-16 h-16 object-contain mb-3 rounded-xl bg-white p-1 animate-pulse"
        />
        <p className="text-sm text-slate-400 font-medium">Loading SIRT Bhopal ERP...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <AuthScreen
        onAuthSuccess={(user, userProfile) => {
          setSession({ user });
          setProfile(userProfile);
        }}
      />
    );
  }

  const role = profile?.role || 'student';

  const currentStudent = {
    ...students[0],
    name: profile?.full_name || students[0]?.name,
    enrollment_no: profile?.college_id || students[0]?.enrollment_no,
    email: profile?.email || students[0]?.email,
  };

  const handleMarkAttendance = (studentId) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, attendance_pct: Math.min(100, Number((Number(s.attendance_pct) + 0.5).toFixed(1))) }
          : s
      )
    );
  };

  const handleSubmitOutpass = (newPass) => {
    const record = {
      ...newPass,
      student_name: profile?.full_name || newPass.student_name,
      enrollment_no: profile?.college_id || newPass.enrollment_no,
      id: `OP-${Math.floor(4030 + Math.random() * 900)}`,
      status: 'Pending',
      gate_status: 'Inside',
      qr_token: `SIRT-OP-${Date.now().toString().slice(-4)}`,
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
          qr_token: decision === 'Approved' ? `SIRT-${op.id}-APPROVED` : op.qr_token,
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
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <img
              src="/sirt-logo.png"
              alt="SIRT Bhopal"
              className="w-10 h-10 rounded-xl object-contain bg-slate-50 border border-slate-200 p-0.5"
            />
            <div>
              <h1 className="font-extrabold text-slate-900 leading-tight">SIRT Bhopal</h1>
              <p className="text-[11px] text-slate-500">Official Campus ERP</p>
            </div>
          </div>
        </div>

        {/* Logged-in User Card */}
        <div className="p-4 border-b border-slate-100">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <p className="text-xs font-bold text-slate-900 truncate">{profile?.full_name}</p>
            <p className="text-[11px] text-slate-500 truncate">{profile?.college_id || profile?.email}</p>
            <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-blue-100 text-blue-800">
              {role} Portal
            </span>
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

        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <Database className={`w-3.5 h-3.5 ${dbMode === 'supabase' ? 'text-emerald-600' : 'text-blue-800'}`} />
            <span>{dbMode === 'supabase' ? 'Supabase Live Synced' : 'Connected'}</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 md:hidden">
              <img
                src="/sirt-logo.png"
                alt="SIRT Bhopal"
                className="w-8 h-8 rounded-lg object-contain bg-slate-50 border border-slate-200 p-0.5"
              />
              <div>
                <h1 className="font-extrabold text-sm text-slate-900 leading-none">SIRT Bhopal</h1>
                <span className="text-[10px] text-slate-500 capitalize">{role} Portal</span>
              </div>
            </div>

            <div className="hidden md:block">
              <h2 className="text-sm font-bold text-slate-800 capitalize">
                {role} Portal • {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  dbMode === 'supabase'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-blue-50 text-blue-800 border-blue-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${dbMode === 'supabase' ? 'bg-emerald-600' : 'bg-blue-800'}`} />
                {dbMode === 'supabase' ? 'Live DB' : 'Connected'}
              </span>

              <button
                onClick={handleLogout}
                className="md:hidden px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 bg-red-50 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 pb-24 md:pb-8">
          <div className="max-w-3xl mx-auto">
            {role === 'student' && (
              <StudentModule
                activeTab={activeTab}
                student={currentStudent}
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

      {/* Mobile Bottom Nav */}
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
