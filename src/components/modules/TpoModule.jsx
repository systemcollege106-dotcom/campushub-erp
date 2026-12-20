import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  Filter,
  PlusCircle,
  TrendingUp,
  Users,
} from 'lucide-react';

const ALL_BRANCHES = ['CSE', 'IT', 'AI&DS', 'ECE', 'ME'];

export default function TpoModule({ activeTab, drives, students, onCreateDrive }) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [packageLpa, setPackageLpa] = useState('');
  const [driveDate, setDriveDate] = useState('2027-01-20');
  const [minCgpa, setMinCgpa] = useState('7.0');
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [branches, setBranches] = useState(['CSE', 'IT', 'AI&DS']);
  const [driveToast, setDriveToast] = useState('');

  const [selectedDriveId, setSelectedDriveId] = useState('custom');
  const [filterCgpa, setFilterCgpa] = useState(7.0);
  const [filterBacklogs, setFilterBacklogs] = useState(0);
  const [filterBranch, setFilterBranch] = useState('All');

  const toggleBranch = (b) => {
    setBranches((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]));
  };

  const handleDrivePreset = (driveId) => {
    setSelectedDriveId(driveId);
    if (driveId !== 'custom') {
      const d = drives.find((x) => x.id === driveId);
      if (d) {
        setFilterCgpa(Number(d.min_cgpa));
        setFilterBacklogs(Number(d.max_backlogs));
        setFilterBranch('All');
      }
    }
  };

  const eligibleStudents = useMemo(() => {
    const activeDrive = selectedDriveId !== 'custom' ? drives.find((d) => d.id === selectedDriveId) : null;
    return students.filter((s) => {
      const cgpaOk = Number(s.cgpa) >= Number(filterCgpa);
      const backlogOk = Number(s.backlogs) <= Number(filterBacklogs);
      const branchOk =
        filterBranch === 'All'
          ? activeDrive
            ? activeDrive.branches.includes(s.branch)
            : true
          : s.branch === filterBranch;
      return cgpaOk && backlogOk && branchOk;
    });
  }, [students, drives, selectedDriveId, filterCgpa, filterBacklogs, filterBranch]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim() || !packageLpa.trim() || branches.length === 0) return;
    onCreateDrive({
      company: company.trim(),
      role: role.trim(),
      package_lpa: packageLpa.trim(),
      drive_date: driveDate,
      min_cgpa: Number(minCgpa),
      max_backlogs: Number(maxBacklogs),
      branches,
      location: 'Campus Placement Cell',
    });
    setCompany('');
    setRole('');
    setPackageLpa('');
    setDriveToast('Placement drive published! Student eligibility badges updated.');
    setTimeout(() => setDriveToast(''), 3500);
  };

  const exportCsv = () => {
    const headers = ['Enrollment No', 'Name', 'Branch', 'Semester', 'CGPA', 'Backlogs', 'Attendance %', 'Parent Phone'];
    const rows = eligibleStudents.map((s) => [
      s.enrollment_no,
      `"${s.name}"`,
      s.branch,
      s.semester,
      s.cgpa,
      s.backlogs,
      s.attendance_pct,
      `"${s.parent_phone}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CampusHub_Eligible_Students_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (activeTab === 'home') {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-800 to-blue-950 rounded-2xl p-5 text-white shadow-md">
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">Training & Placement Cell</p>
          <h2 className="text-xl font-extrabold mt-1">2026-27 Campus Drives</h2>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold">{drives.length}</p>
              <p className="text-[11px] text-blue-100">Active Drives</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold text-emerald-300">10.2 LPA</p>
              <p className="text-[11px] text-blue-100">Top Package</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold">{students.filter((s) => s.backlogs === 0).length}/{students.length}</p>
              <p className="text-[11px] text-blue-100">Zero Backlog</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-blue-800" />
            Published Drives
          </h3>
          {drives.map((d) => (
            <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">{d.company} — {d.role}</p>
                <p className="text-[11px] text-slate-500">
                  Min CGPA {d.min_cgpa} • Max Backlogs {d.max_backlogs} • {d.branches.join(', ')}
                </p>
              </div>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                {d.package_lpa}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'action') {
    return (
      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
        <div className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-blue-800" />
          <h3 className="font-bold text-slate-900">Create Placement Drive</h3>
        </div>

        {driveToast && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {driveToast}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">Company Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Capgemini India"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Job Role</label>
            <input
              type="text"
              required
              placeholder="e.g., Software Analyst"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">Package (CTC)</label>
            <input
              type="text"
              required
              placeholder="5.5 LPA"
              value={packageLpa}
              onChange={(e) => setPackageLpa(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Drive Date</label>
            <input
              type="date"
              value={driveDate}
              onChange={(e) => setDriveDate(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Min CGPA</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={minCgpa}
              onChange={(e) => setMinCgpa(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Max Backlogs</label>
            <input
              type="number"
              min="0"
              max="10"
              value={maxBacklogs}
              onChange={(e) => setMaxBacklogs(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600 block mb-1.5">Eligible Branches</label>
          <div className="flex flex-wrap gap-2">
            {ALL_BRANCHES.map((b) => (
              <button
                type="button"
                key={b}
                onClick={() => toggleBranch(b)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                  branches.includes(b)
                    ? 'bg-blue-800 text-white border-blue-800'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm transition"
        >
          Publish Placement Drive
        </button>
      </form>
    );
  }

  if (activeTab === 'updates') {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Filter className="w-4 h-4 text-blue-800" />
              Eligible Students Filter
            </h3>
            <button
              onClick={exportCsv}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              1-Click CSV Export ({eligibleStudents.length})
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              value={selectedDriveId}
              onChange={(e) => handleDrivePreset(e.target.value)}
              className="col-span-2 sm:col-span-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
            >
              <option value="custom">Custom Criteria</option>
              {drives.map((d) => (
                <option key={d.id} value={d.id}>{d.company}</option>
              ))}
            </select>

            <div>
              <label className="text-[10px] font-semibold text-slate-500 block">Min CGPA ({filterCgpa})</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="10"
                value={filterCgpa}
                onChange={(e) => {
                  setSelectedDriveId('custom');
                  setFilterCgpa(Number(e.target.value));
                }}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-slate-500 block">Max Backlogs</label>
              <input
                type="number"
                min="0"
                max="5"
                value={filterBacklogs}
                onChange={(e) => {
                  setSelectedDriveId('custom');
                  setFilterBacklogs(Number(e.target.value));
                }}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="text-[10px] font-semibold text-slate-500 block">Branch</label>
              <select
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
              >
                <option value="All">All Branches</option>
                {ALL_BRANCHES.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {eligibleStudents.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No students match the selected eligibility criteria.</p>
            ) : (
              eligibleStudents.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{s.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {s.enrollment_no} • {s.branch} Sem-{s.semester}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-blue-800 block">CGPA {s.cgpa}</span>
                    <span className="text-[10px] font-semibold text-emerald-700">
                      Backlogs: {s.backlogs}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-800 text-white font-bold flex items-center justify-center">
          AD
        </div>
        <div>
          <h2 className="font-bold text-slate-900">Dr. Anjali Deshmukh</h2>
          <p className="text-xs text-slate-500">Head — Training & Placement Cell (TPO)</p>
        </div>
      </div>
      <div className="text-xs text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
        <p className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-600" /> 2026 Placement Rate: 89.4%</p>
        <p className="flex items-center gap-2"><Users className="w-4 h-4 text-blue-800" /> Corporate Partners: 140+ Recruiters</p>
      </div>
    </div>
  );
}
