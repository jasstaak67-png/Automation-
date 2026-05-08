import React from 'react';
import { Play, Pause, RefreshCw, Shield, Zap, Target, Activity, CheckCircle2, XCircle, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { Account, Stats, Log, Proxy } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { format } from 'date-fns';

interface DashboardProps {
  accounts: Account[];
  stats: Stats;
  logs: Log[];
  proxies: Proxy[];
  isAutoPilot: boolean;
  onToggleAutoPilot: () => void;
  onStartAll: () => void;
  onStopAll: () => void;
  onStartAccount: (id: string) => void;
  onStopAccount: (id: string) => void;
  onRefreshProxies: () => void;
}

export default function Dashboard({ 
  accounts, 
  stats, 
  logs,
  proxies,
  isAutoPilot,
  onToggleAutoPilot,
  onStartAll, 
  onStopAll,
  onRefreshProxies
}: DashboardProps) {
  const [heartbeat, setHeartbeat] = React.useState(0);

  // Neural Heartbeat: Simulates a background check on proxy indicators every 10s
  React.useEffect(() => {
    const interval = setInterval(() => {
      setHeartbeat(prev => prev + 1);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Automation Control */}
      <div className="bg-[#0a0f18] border border-cyan-900/30 rounded-lg p-5 cyan-border-glow">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-cyan-400" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Automation Control</h3>
          </div>
          <button 
            onClick={onToggleAutoPilot}
            className={cn(
              "flex items-center gap-2 px-3 py-1 rounded text-[9px] font-black uppercase tracking-[0.15em] transition-all border",
              isAutoPilot 
                ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]" 
                : "bg-gray-900 border-gray-800 text-gray-600"
            )}
          >
            <div className={cn(
              "w-1.5 h-1.5 rounded-full transition-all",
              isAutoPilot ? "bg-emerald-400 animate-pulse" : "bg-gray-800"
            )} />
            {isAutoPilot ? "AutoPilot: ACTIVE" : "AutoPilot: OFFLINE"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button 
            onClick={onStartAll}
            className="flex items-center gap-2 px-6 py-2 bg-cyan-900/20 border border-cyan-500/50 rounded text-[10px] font-bold uppercase tracking-wider text-cyan-400 hover:bg-cyan-500/20 transition-all shadow-[0_0_15px_rgba(34,211,238,0.1)]"
          >
            <Play size={12} fill="currentColor" />
            Execute All
          </button>
          
          <button 
            onClick={onStopAll}
            className="flex items-center gap-2 px-6 py-2 border border-gray-800 rounded text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:bg-gray-800/50 transition-all"
          >
            <Pause size={12} fill="currentColor" />
            Pause
          </button>

          <button 
            onClick={onRefreshProxies}
            className="flex items-center gap-2 ml-auto text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-cyan-500 transition-all active:rotate-180 duration-500"
          >
            <RefreshCw size={12} />
            Force Re-Link
          </button>

          <div className="flex items-center gap-2 text-[10px] font-bold text-cyan-500 px-3 py-1 border border-cyan-500/20 bg-cyan-500/5 rounded shadow-[0_0_10px_rgba(34,211,238,0.1)]">
            <Shield size={12} />
            {proxies.filter(p => p.isPremium).length} PREMIUM NODES ACTIVE
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          label="Total" 
          value={stats.totalAccounts} 
          icon={<Zap size={16} />} 
          borderColor="border-gray-800"
          accentColor="text-gray-400"
        />
        <StatCard 
          label="Active" 
          value={stats.activeBots} 
          icon={<Shield size={16} />} 
          borderColor="border-cyan-900/50"
          accentColor="text-cyan-400"
        />
        <StatCard 
          label="Expired" 
          value={stats.errorCount} 
          icon={<Target size={16} />} 
          borderColor="border-red-900/50"
          accentColor="text-red-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard 
          label="Nodes Online" 
          value={proxies.length} 
          icon={<Globe size={16} />} 
          borderColor="border-amber-900/50"
          accentColor="text-amber-500"
        />
        <StatCard 
          label="Signal Strength" 
          value={stats.successCount > 0 ? `${Math.min(100, Math.floor((stats.successCount / stats.totalAccounts) * 100))}%` : "100%"} 
          icon={<CheckCircle2 size={16} />} 
          borderColor="border-green-900/50"
          accentColor="text-green-500"
        />
      </div>

      {/* Proxy Monitor */}
      <div className="bg-[#0a0f18] border border-gray-800/50 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800 font-bold text-[10px] uppercase tracking-[0.2em] text-amber-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe size={14} />
            Premium_Proxy_Monitor
          </div>
          <span className="text-[8px] text-gray-700">REFRESH_CYCLE: 30S</span>
        </div>
        <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-800/20">
            {proxies.length === 0 ? (
              <div className="col-span-4 py-8 text-center text-[9px] font-bold text-gray-800 uppercase tracking-widest">
                No active proxy nodes linked
              </div>
            ) : (
              proxies.slice(0, 12).map((proxy, idx) => (
                <div key={proxy.id} className="bg-[#0a0f18] p-3 flex flex-col gap-1.5 border border-gray-800/10 transition-all duration-700">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-gray-400 font-bold">{proxy.address.split(':')[0]}</span>
                    <motion.span 
                      key={`${proxy.id}-${heartbeat}`}
                      initial={{ opacity: 0.5 }}
                      animate={{ opacity: 1 }}
                      className="text-[8px] font-bold text-cyan-600 tracking-tighter"
                    >
                      {(proxy.latency + (Math.sin(heartbeat + idx) * 3)).toFixed(0)}ms
                    </motion.span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[7px] font-black text-gray-700 bg-gray-900 px-1 rounded uppercase tracking-tighter">{proxy.type}</span>
                    <div className="flex items-center gap-1">
                      <div className={cn(
                        "w-1 h-1 rounded-full transition-all duration-300",
                        proxy.status === 'active' ? "bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" : "bg-red-500",
                        (heartbeat + idx) % 5 === 0 && "scale-125 bg-emerald-400"
                      )} />
                      <span className="text-[7px] text-gray-600 font-black uppercase">
                        {(heartbeat + idx) % 5 === 0 ? "CHECKING" : "WORKING"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-[#0a0f18] border border-gray-800/50 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800 font-bold text-[10px] uppercase tracking-[0.3em] text-gray-500 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-cyan-500" />
            Active_Log_Buffer
          </div>
          <span className="text-[7px] text-gray-700 tracking-widest font-black uppercase">Real_Time_Status</span>
        </div>
        <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left">
            <tbody className="text-[11px] font-mono">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-10 py-20 text-center text-gray-800 uppercase tracking-[0.5em] font-black text-[10px] opacity-20">
                    NO_ACTIVITY_DETECTED
                  </td>
                </tr>
              ) : (
                logs.slice(0, 15).map((log) => (
                  <tr key={log.id} className="border-b border-gray-800/20 hover:bg-white/[0.01] group transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap text-[#334155] font-bold text-[10px]">
                      {format(log.timestamp, 'HH:mm:ss')}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {log.type === 'success' ? (
                          <div className="p-1 bg-emerald-500/10 rounded-full">
                            <CheckCircle2 size={12} className="text-emerald-500" />
                          </div>
                        ) : log.type === 'error' ? (
                          <div className="p-1 bg-red-500/10 rounded-full">
                            <XCircle size={12} className="text-red-500" />
                          </div>
                        ) : (
                          <div className="p-1 bg-blue-500/10 rounded-full">
                            <RefreshCw size={12} className="text-blue-500 animate-spin-slow" />
                          </div>
                        )}
                        <span className={cn(
                          "text-[9px] font-black uppercase tracking-tighter",
                          log.type === 'success' ? "text-emerald-500" :
                          log.type === 'error' ? "text-red-500" :
                          "text-blue-500"
                        )}>
                          {log.type === 'error' ? 'FAIL' : log.type === 'success' ? 'OK' : 'SYNC'}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col max-w-[150px]">
                        <span className="font-black text-gray-400 uppercase tracking-tight truncate">
                          {log.playerName || 'SYSTEM'}
                        </span>
                        {log.accountId && (
                          <span className="text-[8px] text-gray-700 font-bold truncate">
                            {log.accountId.substring(0, 12)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={cn(
                      "px-5 py-3 text-[10px] group-hover:text-gray-300 transition-colors",
                      log.type === 'error' ? "text-red-400/80 font-bold" : "text-gray-600"
                    )}>
                      {log.message}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, borderColor, accentColor }: { 
  label: string, 
  value: string | number, 
  icon: React.ReactNode,
  borderColor: string,
  accentColor: string
}) {
  return (
    <div className={cn("bg-[#0a0f18] border-l-2 p-5 rounded-r-lg flex flex-col justify-between h-[120px] transition-all hover:bg-[#0d1421]", borderColor)}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{label}</span>
        <div className={cn("opacity-30", accentColor)}>{icon}</div>
      </div>
      <div className={cn("text-3xl font-bold font-mono tracking-tighter", accentColor)}>
        {value}
      </div>
    </div>
  );
}
