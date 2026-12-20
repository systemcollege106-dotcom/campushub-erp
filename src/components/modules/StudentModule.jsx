import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Bus,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Phone,
  ShieldCheck,
  Ticket,
  XCircle,
} from 'lucide-react';
import QrCodeSvg from '../QrCodeSvg';
import CameraScanner from '../CameraScanner';
import { SUBJECT_ATTENDANCE } from '../../data/fallbackData';

export default function StudentModule({
  activeTab,
  student,
  drives,
  outpasses,
  buses,
  facultyQrToken,
  onMarkAttendance,
  onSubmitOutpass,
}) {
  const [reason, setReason] = useState('');
  const [destination, setDestination] = useState('');
  const [fromTime, setFromTime] = useState('2026-12-21 10:00');
  const [toTime, setToTime] = useState('2026-12-21 18:00');
  const [outpassFeedback, setOutpassFeedback] = useState('');

  const myBus = buses.find((b) => b.id === student.bus_route_id) || buses[0];
  const myOutpasses = outpasses.filter((o) => o.student_id === student.id);
  const approvedPass = myOutpasses.find((o) => o.status === 'Approved');

  const checkEligibility = (drive) => {
    const cgpaOk = Number(student.cgpa) >= Number(drive.min_cgpa);
    const backlogOk = Number(student.backlogs) <= Number(drive.max_backlogs);
    const branchOk = drive.branches.includes(student.branch);
    if (cgpaOk && backlogOk && branchOk) {
      return { eligible: true, label: 'Eligible • Apply Now' };
    }
    const reasons = [];
    if (!cgpaOk) reasons.push(`Min ${drive.min_cgpa} CGPA`);
    if (!backlogOk) reasons.push(`Max ${drive.max_backlogs} Backlogs`);
    if (!branchOk) reasons.push(`Branch ${drive.branches.join('/')}`);
    return { eligible: false, label: `Not Eligible (${reasons.join(', ')})` };
  };

  const handleOutpassSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim() || !destination.trim()) return;
    onSubmitOutpass({
      student_id: student.id,
      student_name: student.name,
      enrollment_no: student.enrollment_no,
      room: student.hostel_room,
      reason: reason.trim(),
      destination: destination.trim(),
      from_time: fromTime,
      to_time: toTime,
    });
    setReason('');
    setDestination('');
    setOutpassFeedback('Outpass request sent to Warden for approval.');
    setTimeout(() => setOutpassFeedback(''), 3500);
  };

  const busBadgeClass = (status) => {
    if (status === 'On Time') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (status === 'Delayed') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  if (activeTab === 'home') {
    const pct = Number(student.attendance_pct);
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-800 to-blue-950 rounded-2xl p-5 text-white shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">
                RGPV Semester Attendance
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold">{pct.toFixed(1)}%</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-medium">
                  {pct >= 75 ? 'Exam Eligible (≥75%)' : 'Below 75% Warning'}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-1">
                {student.name} • {student.enrollment_no}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="mt-4 space-y-2.5 bg-white/10 rounded-xl p-3">
            {SUBJECT_ATTENDANCE.map((sub) => {
              const subPct = Math.round((sub.attended / sub.total) * 100);
              return (
                <div key={sub.code}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-blue-50">
                      {sub.code} • {sub.name}
                    </span>
                    <span className="font-bold">{subPct}%</span>
                  </div>
                  <div className="h-1.5 bg-blue-950/60 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${subPct >= 75 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                      style={{ width: `${subPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {myBus && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center">
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {myBus.route_number}: {myBus.route_name}
                  </h3>
                  <p className="text-xs text-slate-500">Live Campus Transport Status</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${busBadgeClass(myBus.status)}`}>
                {myBus.status}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-800 shrink-0" />
              {myBus.stops}
            </p>
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-700 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                ETA: <strong>{myBus.eta}</strong>
              </span>
              <span className="text-blue-800 font-semibold flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {myBus.driver_name} ({myBus.driver_phone})
              </span>
            </div>
          </div>
        )}

        {approvedPass && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Active Hostel Gate Pass
              </span>
              <h4 className="font-bold text-emerald-950 text-sm mt-0.5">
                {approvedPass.id} • {approvedPass.destination}
              </h4>
              <p className="text-xs text-emerald-700">
                Gate Status: <strong>{approvedPass.gate_status}</strong>
              </p>
            </div>
            <ShieldCheck className="w-8 h-8 text-emerald-600" />
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'action') {
    return (
      <div className="space-y-4">
        <CameraScanner
          title="Scan Faculty Attendance QR"
          subtitle={`Syncing with live class token (${facultyQrToken})`}
          actionLabel="Scan & Mark Today's Attendance"
          onSimulateScan={() => {
            onMarkAttendance(student.id);
            return `Attendance marked for CS-601! Token ${facultyQrToken} verified.`;
          }}
        />

        {approvedPass && (
          <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-md">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                  Approved Digital Outpass
                </span>
                <h3 className="text-lg font-extrabold mt-1.5">{approvedPass.id}</h3>
                <p className="text-xs text-emerald-100">{approvedPass.student_name} • {approvedPass.room}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-100" />
            </div>

            <div className="bg-white rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 text-slate-900">
              <QrCodeSvg value={approvedPass.qr_token || approvedPass.id} size={136} fgColor="#059669" />
              <div className="text-xs space-y-1.5 flex-1">
                <p><strong>Destination:</strong> {approvedPass.destination}</p>
                <p><strong>Reason:</strong> {approvedPass.reason}</p>
                <p><strong>Out:</strong> {approvedPass.from_time}</p>
                <p><strong>Return By:</strong> {approvedPass.to_time}</p>
                <p className="pt-1">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                    Gate Status: {approvedPass.gate_status}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleOutpassSubmit} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-blue-800" />
            <h3 className="font-bold text-slate-900">Apply for Hostel Outpass</h3>
          </div>

          {outpassFeedback && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              {outpassFeedback}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-600">Destination (Bhopal / Home)</label>
            <input
              type="text"
              required
              placeholder="e.g., DB City Mall / Rani Kamalapati Station"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Reason for Leave</label>
            <input
              type="text"
              required
              placeholder="e.g., Passport verification / Medical appointment"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Departure</label>
              <input
                type="text"
                value={fromTime}
                onChange={(e) => setFromTime(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-800"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Return Time</label>
              <input
                type="text"
                value={toTime}
                onChange={(e) => setToTime(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-800"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm transition"
          >
            Submit Outpass Request
          </button>
        </form>
      </div>
    );
  }

  if (activeTab === 'updates') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Campus Placement Drives</h2>
            <p className="text-xs text-slate-500">
              Your Profile: CGPA <strong>{student.cgpa}</strong> • Backlogs <strong>{student.backlogs}</strong> • {student.branch}
            </p>
          </div>
          <Briefcase className="w-5 h-5 text-blue-800" />
        </div>

        <div className="space-y-3">
          {drives.map((drive) => {
            const status = checkEligibility(drive);
            return (
              <div key={drive.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{drive.company}</h3>
                    <p className="text-xs text-slate-600">
                      {drive.role} • <strong className="text-blue-800">{drive.package_lpa}</strong>
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 ${
                      status.eligible
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {status.eligible ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {status.eligible ? 'Eligible' : 'Not Eligible'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">Min CGPA: {drive.min_cgpa}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">Max Backlogs: {drive.max_backlogs}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">Date: {drive.drive_date}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">{drive.branches.join(', ')}</span>
                </div>

                <p className={`mt-2.5 text-xs font-semibold ${status.eligible ? 'text-emerald-700' : 'text-red-600'}`}>
                  {status.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-3">My Outpass Requests</h3>
          <div className="space-y-2">
            {myOutpasses.map((op) => (
              <div key={op.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{op.id} — {op.destination}</p>
                  <p className="text-[11px] text-slate-500">{op.from_time} to {op.to_time}</p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    op.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : op.status === 'Rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {op.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-800 text-white font-extrabold text-xl flex items-center justify-center">
          {student.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{student.name}</h2>
          <p className="text-xs text-slate-500">B.Tech {student.branch} • Semester {student.semester}</p>
          <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-800">
            Enrollment: {student.enrollment_no}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500">Current CGPA</p>
          <p className="text-lg font-extrabold text-blue-800 flex items-center gap-1">
            <Award className="w-4 h-4" /> {student.cgpa}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
          <p className="text-[11px] text-slate-500">Active Backlogs</p>
          <p className="text-lg font-extrabold text-emerald-600 flex items-center gap-1">
            {student.backlogs === 0 ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            {student.backlogs}
          </p>
        </div>
      </div>

      <div className="text-xs space-y-2 border-t border-slate-100 pt-3 text-slate-600">
        <p><strong>Hostel / Residence:</strong> {student.hostel_room}</p>
        <p><strong>Parent Contact:</strong> {student.parent_phone}</p>
        <p><strong>University Affiliation:</strong> RGPV Bhopal (Autonomous / Private Engg.)</p>
      </div>
    </div>
  );
}
