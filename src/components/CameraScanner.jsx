import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle2, ScanLine } from 'lucide-react';

export default function CameraScanner({
  title = 'Scan QR Code',
  subtitle = 'Align the QR code inside the frame',
  onSimulateScan,
  actionLabel = 'Simulate Successful Scan',
  accentColor = 'blue',
}) {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scanSuccess, setScanSuccess] = useState('');

  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError('Camera permission unavailable in preview — use Simulated Scan below.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleSimulated = () => {
    const msg = onSimulateScan?.() || 'QR Verified Successfully!';
    setScanSuccess(msg);
    setTimeout(() => setScanSuccess(''), 3500);
  };

  const borderAccent = accentColor === 'emerald' ? 'border-emerald-400' : 'border-blue-400';
  const laserAccent = accentColor === 'emerald' ? 'bg-emerald-400 shadow-emerald-400/80' : 'bg-blue-400 shadow-blue-400/80';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-blue-800" />
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={cameraActive ? stopCamera : startCamera}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5 text-slate-700"
        >
          {cameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
          {cameraActive ? 'Stop Cam' : 'Live Cam'}
        </button>
      </div>

      <div className="relative h-56 w-full rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center">
        {cameraActive ? (
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        ) : (
          <div className="text-center px-6">
            <Camera className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <p className="text-xs text-slate-300 font-medium">
              {cameraError || 'Tap "Live Cam" to open rear camera or simulate scan below'}
            </p>
          </div>
        )}

        <div className={`absolute w-40 h-40 rounded-xl border-2 ${borderAccent} pointer-events-none`}>
          <div className={`absolute left-1 right-1 h-0.5 ${laserAccent} shadow-lg animate-scanline`} />
        </div>
      </div>

      {scanSuccess && (
        <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{scanSuccess}</span>
        </div>
      )}

      <button
        onClick={handleSimulated}
        className="mt-3 w-full py-2.5 px-4 rounded-xl bg-blue-800 hover:bg-blue-900 active:scale-[0.99] transition text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <ScanLine className="w-4 h-4" />
        {actionLabel}
      </button>
    </div>
  );
}
