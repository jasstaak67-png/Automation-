import React from 'react';
import { Terminal, Trash2, Clock, Globe, Shield, CheckCircle2, XCircle, AlertTriangle, Info, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Log } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { format } from 'date-fns';

interface LogsProps {
  logs: Log[];
  onClear: () => void;
}

export default function Logs({ logs, onClear }: LogsProps) {
  const [filter, setFilter] = React.useState('');

  const filteredLogs = logs.filter(log => 
    log.message.toLowerCase().includes(filter.toLowerCase()) ||
    (log.accountId || '').toLowerCase().includes(filter.toLowerCase()) ||
    (log.playerName || '').toLowerCase().includes(filter.toLowerCase())
  );

  const getLogIcon = (type: Log['type']) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={12} className="text-emerald-500" />;
      case 'error': return <XCircle size={12} className="text-red-500" />;
      case 'warning': return <AlertTriangle size={12} className="text-amber-500" />;
      default: return <Info size={12} className="text-blue-500" />;
    }
  };

  return (
    <div id="logs-container" className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-2 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-cyan-500/10 rounded-sm">
            <Terminal size={14} className="text-cyan-500" />
          </div>
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">System_Telemetry</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[7px] font-bold text-gray-600 uppercase tracking-widest leading-none">Live_Stream_Active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
             <input 
              type="text"
              placeholder="FILTER_LOGS..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[#0a0f18] border border-gray-800/50 rounded px-4 py-1.5 text-[9px] font-bold text-gray-400 uppercase tracking-widest outline-none focus:border-cyan-500/50 w-full sm:min-w-[240px]"
            />
          </div>
          <button 
            onClick={onClear}
            className="flex items-center gap-2 p-1.5 px-3 text-[9px] font-bold text-red-500/60 hover:text-red-500 border border-red-500/20 rounded hover:bg-red-500/5 transition-all uppercase tracking-widest shrink-0"
          >
            <Trash2 size={12} />
            Dump_Logs
          </button>
        </div>
      </div>

      <div className="bg-[#05080d]/80 backdrop-blur-md border border-gray-800/40 rounded-lg overflow-hidden flex flex-col shadow-2xl">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-800 bg-[#0a0f18]/50 text-[8px] font-black uppercase tracking-[0.2em] text-gray-500">
                <th className="px-6 py-4">TIMESTAMP</th>
                <th className="px-6 py-4 text-center">STATUS</th>
                <th className="px-6 py-4">COMMANDER_ID</th>
                <th className="px-6 py-4">PROTOCOL_MESSAGE</th>
                <th className="px-6 py-4 text-right">METRIC_LOG</th>
              </tr>
            </thead>
            <tbody className="text-[10px] font-mono leading-tight">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-32 text-center text-gray-800 uppercase tracking-[0.5em] font-black text-[10px] opacity-20">
                    EMPTY_BUFFER
                  </td>
                </tr>
              ) : (
                filteredLogs.slice(0, 50).map((log) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={log.id} 
                    className="border-b border-gray-800/[0.05] hover:bg-white/[0.02] transition-colors group relative"
                  >
                    <td className="px-6 py-3.5 text-[#334155] whitespace-nowrap font-bold tabular-nums">
                      {format(log.timestamp, 'HH:mm:ss:SS')}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      <div className="flex items-center justify-center">
                        <div className={cn(
                          "flex items-center gap-1.5 px-2 py-0.5 rounded-[1px] text-[8px] font-black tracking-tighter border",
                          log.type === 'success' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : 
                          log.type === 'error' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                          log.type === 'warning' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                          "bg-blue-500/10 text-blue-500 border-blue-500/20"
                        )}>
                          {getLogIcon(log.type)}
                          <span>{log.type.toUpperCase()}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex flex-col max-w-[120px]">
                        <span className="text-gray-400 font-bold tracking-tight truncate">
                          {log.accountId ? (log.accountId.length > 8 ? `0x${log.accountId.substring(0, 6)}...` : log.accountId) : 'SYSTEM_CORE'}
                        </span>
                        {log.playerName && (
                          <span className="text-[7px] text-cyan-500/70 font-black uppercase tracking-widest truncate">
                            {log.playerName}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={cn(
                      "px-6 py-3.5 max-w-[450px] transition-colors",
                      log.type === 'error' ? "text-red-400 font-medium" : "text-gray-500 group-hover:text-gray-300"
                    )}>
                      <div className="flex items-center gap-2">
                        {log.type === 'success' && <Zap size={10} className="text-emerald-500 shrink-0" />}
                        <span className="truncate">{log.message}</span>
                      </div>
                    </td>
                    <td className={cn(
                      "px-6 py-3.5 text-right font-black tracking-[0.2em] tabular-nums",
                      log.type === 'success' ? "text-emerald-500/80" : "text-gray-800"
                    )}>
                      {log.type === 'success' ? 'VALID' : log.type === 'error' ? 'FAIL' : 'SYNC'}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
