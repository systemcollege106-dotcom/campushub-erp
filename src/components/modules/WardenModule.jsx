import React, { useState } from 'react';
import {
  Bus,
  Check,
  DoorOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import CameraScanner from '../CameraScanner';

export default function WardenModule({
  activeTab,
  outpasses,
  buses,
  onDecideOutpass,
  onToggleGateStatus,
  onUpdateBusStatus,
}) {
  const approvedOutpasses = outpasses.filter((o) => o.status === 'Approved');
  const [selectedPassId, setSelectedPassId] = useState(approvedOutpasses[0]?.id || outpasses[0]?.id || '');

  const pendingCount = outpasses.filter((o) => o.status === 'Pending').length;
  const exitedCount = outpasses.filter((o) => o.gate_status === 'Exited').length;

  if (activeTab === 'home') {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-800 to-blue-950 rounded-2xl p-5 text-white shadow-md">
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">Hostel & Transport Control</p>
          <h2 className="text-xl font-extrabold mt-1">Mr. Mahendra Tiwari</h2>
          <p className="text-xs text-blue-100">Chief Hostel Warden & Fleet Supervisor</p>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold text-amber-300">{pendingCount}</p>
              <p className="text-[11px] text-blue-100">Pending Pass</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold">{exitedCount}</p>
              <p className="text-[11px] text-blue-100">Students Out</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <p className="text-lg font-extrabold text-emerald-300">
                {buses.filter((b) => b.status === 'On Time').length}/{buses.length}
              </p>
              <p className="text-[11px] text-blue-100">Buses On Time</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-blue-800" />
            Recent Gate Movement
          </h3>
          <div className="space-y-2">
            {approvedOutpasses.map((op) => (
              <div key={op.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{op.student_name} ({op.id})</p>
                  <p className="text-[11px] text-slate-500">{op.destination}</p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    op.gate_status === 'Returned'
                      ? 'bg-emerald-100 text-emerald-800'
                      : op.gate_status === 'Exited'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {op.gate_status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'action') {
    const activeTarget = outpasses.find((o) => o.id === selectedPassId) || approvedOutpasses[0];

    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <label className="text-xs font-bold text-slate-700 block">
            Select Approved Pass to Scan at Main Gate
          </label>
          <select
            value={activeTarget?.id || ''}
            onChange={(e) => setSelectedPassId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
          >
            {approvedOutpasses.length === 0 && <option value="">No approved passes available</option>}
            {approvedOutpasses.map((op) => (
              <option key={op.id} value={op.id}>
                {op.id} — {op.student_name} (Current: {op.gate_status})
              </option>
            ))}
          </select>
        </div>

        <CameraScanner
          title="Hostel Gate QR Scanner"
          subtitle="Scan student's green QR pass to log Exited / Returned"
          accentColor="emerald"
          actionLabel={
            activeTarget
              ? activeTarget.gate_status === 'Exited'
                ? `Mark ${activeTarget.student_name} as RETURNED`
                : `Mark ${activeTarget.student_name} as EXITED`
              : 'No Approved Outpass Selected'
          }
          onSimulateScan={() => {
            if (!activeTarget) return 'Approve an outpass first under Updates tab.';
            const nextStatus = activeTarget.gate_status === 'Exited' ? 'Returned' : 'Exited';
            onToggleGateStatus(activeTarget.id, nextStatus);
            return `Gate Log Updated: ${activeTarget.student_name} (${activeTarget.id}) → ${nextStatus}`;
          }}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Bus className="w-5 h-5 text-blue-800" />
            <h3 className="font-bold text-slate-900">Campus Bus Status Updater</h3>
          </div>

          <div className="space-y-2.5">
            {buses.map((bus) => (
              <div key={bus.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {bus.route_number} • {bus.route_name}
                    </p>
                    <p className="text-[11px] text-slate-500">{bus.eta}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {['On Time', 'Delayed', 'Breakdown'].map((st) => {
                    const active = bus.status === st;
                    const activeStyle =
                      st === 'On Time'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : st === 'Delayed'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-red-600 text-white border-red-600';
                    return (
                      <button
                        key={st}
                        onClick={() => onUpdateBusStatus(bus.id, st)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                          active ? activeStyle : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'updates') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Outpass Approval Queue</h2>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            {pendingCount} Pending
          </span>
        </div>

        {outpasses.map((op) => (
          <div key={op.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {op.student_name} <span className="text-xs font-normal text-slate-500">({op.enrollment_no})</span>
                </p>
                <p className="text-xs text-slate-600">{op.room} • Pass #{op.id}</p>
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

            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 space-y-1">
              <p><strong>Destination:</strong> {op.destination}</p>
              <p><strong>Reason:</strong> {op.reason}</p>
              <p><strong>Duration:</strong> {op.from_time} → {op.to_time}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => onDecideOutpass(op.id, 'Approved')}
                className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <Check className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => onDecideOutpass(op.id, 'Rejected')}
                className="py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center gap-1"
              >
                <X className="w-4 h-4" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-800 text-white font-bold flex items-center justify-center">
          MT
        </div>
        <div>
          <h2 className="font-bold text-slate-900">Mr. Mahendra Tiwari</h2>
          <p className="text-xs text-slate-500">Chief Warden & Transport In-Charge</p>
        </div>
      </div>
      <div className="text-xs text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
        <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> 24x7 Gate Security & Bus GPS Active</p>
        <p><strong>Hostels Managed:</strong> Aryabhatta Bhawan & Kalpana Chawla Bhawan</p>
      </div>
    </div>
  );
}
