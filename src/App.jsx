import React from 'react';
import { useSimulation } from './hooks/useSimulation';
import { 
  Shield, 
  Target, 
  Activity, 
  AlertTriangle, 
  Terminal,
  Pause,
  Play,
  Settings,
  Database
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const { 
    threats, 
    interceptors, 
    logs, 
    score, 
    isPaused, 
    setIsPaused, 
    ASSET_POS 
  } = useSimulation();

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 text-slate-900 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">AEGIS SWARM</h1>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">Autonomous Counter-UAS Coordinator</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-2 bg-slate-100 p-1 rounded-md">
            <button 
              onClick={() => setIsPaused(!isPaused)}
              className={cn(
                "p-2 rounded transition-all",
                !isPaused ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:bg-white"
              )}
            >
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button className="p-2 text-slate-500 hover:bg-white rounded transition-all">
              <Settings size={18} />
            </button>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 mx-2" />
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-semibold text-slate-600">AGENT ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden p-6 gap-6">
        {/* Sidebar Left: Stats */}
        <div className="w-80 flex flex-col gap-6">
          <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
              <Activity size={16} /> OPERATIONAL STATUS
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-slate-500 text-sm font-medium">Intercepted</span>
                <span className="text-2xl font-bold text-blue-600">{score.intercepted}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-600 h-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (score.intercepted / (score.intercepted + score.breached || 1)) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between items-end">
                <span className="text-slate-500 text-sm font-medium">Breached</span>
                <span className="text-2xl font-bold text-red-500">{score.breached}</span>
              </div>
            </div>
          </section>

          <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
            <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
              <Terminal size={16} /> AGENT REASONING
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 font-mono text-[11px]">
              {logs.map((log) => (
                <div key={log.id} className={cn(
                  "p-2 rounded border-l-2",
                  log.type === 'critical' ? "bg-red-50 border-red-500 text-red-700" :
                  log.type === 'warning' ? "bg-amber-50 border-amber-500 text-amber-700" :
                  log.type === 'success' ? "bg-blue-50 border-blue-500 text-blue-700" :
                  "bg-slate-50 border-slate-300 text-slate-600"
                )}>
                  <div className="flex justify-between opacity-70 mb-1">
                    <span>{log.type.toUpperCase()}</span>
                    <span>{log.time}</span>
                  </div>
                  <p className="font-semibold leading-relaxed">{log.msg}</p>
                </div>
              ))}
              {logs.length === 0 && (
                <p className="text-slate-400 italic text-center py-10">Waiting for telemetry...</p>
              )}
            </div>
          </section>
        </div>

        {/* Tactical Map */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-xl relative overflow-hidden">
          {/* Map Grid Overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
          
          <svg className="w-full h-full" viewBox="0 0 800 600">
            {/* Defended Perimeter */}
            <circle cx={ASSET_POS.x} cy={ASSET_POS.y} r="150" fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="5,5" />
            <circle cx={ASSET_POS.x} cy={ASSET_POS.y} r="100" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="10,10" />
            
            {/* Target Asset */}
            <g transform={`translate(${ASSET_POS.x - 20}, ${ASSET_POS.y - 20})`}>
              <rect width="40" height="40" rx="8" className="fill-blue-600 shadow-lg" />
              <Shield className="text-white" x="8" y="8" size={24} />
            </g>

            {/* Threat Drones */}
            {threats.map((t) => (
              <g key={t.id}>
                <line 
                  x1={t.x} y1={t.y} 
                  x2={t.x + (ASSET_POS.x - t.x) * 0.1} 
                  y2={t.y + (ASSET_POS.y - t.y) * 0.1} 
                  stroke={t.assigned ? "#94a3b8" : "#ef4444"} 
                  strokeWidth="2" 
                  strokeOpacity="0.3"
                />
                <circle cx={t.x} cy={t.y} r="8" className={cn(
                  "transition-colors duration-300",
                  t.assigned ? "fill-slate-400" : "fill-red-500 animate-pulse"
                )} />
                {t.type === 'High-Velocity' && (
                  <circle cx={t.x} cy={t.y} r="14" fill="none" stroke="#ef4444" strokeWidth="1" className="animate-ping" />
                )}
              </g>
            ))}

            {/* Interceptors */}
            {interceptors.map((i) => (
              <g key={i.id}>
                <path 
                  d={`M ${i.x} ${i.y} L ${i.x - 5} ${i.y + 10} L ${i.x + 5} ${i.y + 10} Z`} 
                  className="fill-blue-500" 
                  transform={`rotate(${Math.atan2(i.y - ASSET_POS.y, i.x - ASSET_POS.x) * 180 / Math.PI + 90}, ${i.x}, ${i.y})`}
                />
                <circle cx={i.x} cy={i.y} r="3" className="fill-blue-400 blur-[1px]" />
              </g>
            ))}
          </svg>

          {/* Map UI Overlays */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
             <div className="px-3 py-1.5 bg-white/90 backdrop-blur border border-slate-200 rounded-lg shadow-sm text-[10px] font-bold text-slate-500 flex items-center gap-2">
               <div className="h-2 w-2 rounded-full bg-red-500" /> HOSTILE UAS: {threats.length}
             </div>
             <div className="px-3 py-1.5 bg-white/90 backdrop-blur border border-slate-200 rounded-lg shadow-sm text-[10px] font-bold text-slate-500 flex items-center gap-2">
               <div className="h-2 w-2 rounded-full bg-blue-500" /> ACTIVE DEFENDERS: {interceptors.length}
             </div>
          </div>

          <div className="absolute bottom-6 right-6">
            <div className="bg-slate-900/90 backdrop-blur text-white px-4 py-2 rounded-lg text-xs font-mono border border-slate-700">
               COORD: {Math.round(ASSET_POS.x)}, {Math.round(ASSET_POS.y)} | ZOOM: 1.0x
            </div>
          </div>
        </div>

        {/* Sidebar Right: Intelligence */}
        <div className="w-80 flex flex-col gap-6">
          <section className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-1">
             <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
              <Database size={16} /> ASSET INVENTORY
            </h3>
            <div className="space-y-3">
              {[1, 2, 3, 4].map(id => (
                <div key={id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center text-blue-600">
                      <Target size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-bold">INTERCEPTOR-{id}</p>
                      <p className="text-[10px] text-slate-500 font-medium">STATUS: STANDBY</p>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded">100%</div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-blue-600 p-5 rounded-xl text-white shadow-lg shadow-blue-200">
            <h3 className="text-xs font-bold opacity-80 mb-2 flex items-center gap-2">
              <AlertTriangle size={14} /> SYSTEM ALERT
            </h3>
            <p className="text-sm font-bold leading-tight">
              Agent is operating at 100% efficiency. Low-collateral engagement protocols active.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
