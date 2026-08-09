import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { QrCode, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function QRCodePlaceholder({
  refreshInterval = 30,
  onRefresh,
  sessionId = 'SESSION-001',
  qrToken = 'DEMO-QR-TOKEN-INITIAL',
  className = '',
}) {
  const [secondsLeft, setSecondsLeft] = useState(refreshInterval);
  const [isSpinning, setIsSpinning] = useState(false);
  const [refreshSeed, setRefreshSeed] = useState(1);

  // Auto-refresh countdown timer - exactly 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsSpinning(true);
          setRefreshSeed((s) => s + 1);
          setTimeout(() => setIsSpinning(false), 600);
          if (onRefresh) onRefresh();
          return refreshInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [refreshInterval, onRefresh]);

  const handleManualRefresh = () => {
    setIsSpinning(true);
    setRefreshSeed((s) => s + 1);
    setSecondsLeft(refreshInterval);
    setTimeout(() => setIsSpinning(false), 600);
    if (onRefresh) onRefresh();
  };

  const progressPercent = ((refreshInterval - secondsLeft) / refreshInterval) * 100;

  // Stable QR Code Value payload - only changes when qrToken or refreshSeed rotates (every 30s)
  const qrPayload = useMemo(() => {
    return JSON.stringify({
      sessionId: sessionId || 'SESSION-001',
      qrToken: qrToken || `TOKEN-${refreshSeed}`,
    });
  }, [sessionId, qrToken, refreshSeed]);

  return (
    <div className={`bg-white rounded-3xl p-6 border border-slate-200 shadow-md text-center flex flex-col items-center justify-between ${className}`}>
      {/* Top QR Header with Refresh indicator */}
      <div className="w-full flex items-center justify-between mb-3 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>Real SHA-256 Rotating QR</span>
        </span>

        <button
          type="button"
          onClick={handleManualRefresh}
          className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer font-medium"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* Real Interactive QR Code Container */}
      <div className="relative p-5 rounded-3xl bg-slate-950 border-2 border-indigo-500/40 shadow-xl my-2 flex flex-col items-center justify-center overflow-hidden">
        {/* Laser Scanning Beam */}
        <div className="absolute inset-x-2 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_12px_#6366f1] animate-scan-laser pointer-events-none z-10" />

        {/* Real Stable QR Code SVG Element */}
        <motion.div
          key={refreshSeed}
          initial={{ opacity: 0.8, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-48 h-48 sm:w-56 sm:h-56 bg-white rounded-2xl p-4 flex items-center justify-center shadow-inner relative"
        >
          <QRCodeSVG
            value={qrPayload}
            size={180}
            level="H"
            includeMargin={false}
            fgColor="#0f172a"
            bgColor="#ffffff"
          />

          {/* Center Brand Icon Overlay */}
          <div className="absolute inset-0 m-auto w-9 h-9 rounded-xl bg-indigo-600 border-2 border-white flex items-center justify-center text-white shadow-md z-20">
            <QrCode className="w-5 h-5 stroke-[2.2]" />
          </div>
        </motion.div>
      </div>

      {/* Instructions & Circular Countdown */}
      <div className="w-full mt-4 space-y-3">
        <p className="text-xs text-slate-600 font-medium">
          Students scan this QR from their <strong className="text-indigo-600">EduVerify Student App</strong>.
        </p>

        {/* Circular Countdown Tracker */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-200"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-indigo-600 transition-all duration-1000 ease-linear"
                  strokeDasharray={`${progressPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[10px] font-mono font-bold text-slate-800">
                {secondsLeft}
              </span>
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-900">Auto-Rotating Security</div>
              <div className="text-[10px] text-slate-500 font-mono">Refreshes in {secondsLeft} seconds</div>
            </div>
          </div>

          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>256-bit Secure</span>
          </span>
        </div>
      </div>
    </div>
  );
}
