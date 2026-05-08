import React, { useState } from 'react';
import { ShieldCheck, Plus, Globe, Zap, Trash2, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Proxy } from '@/src/types';
import { cn } from '@/src/lib/utils';

interface ProxiesProps {
  proxies: Proxy[];
  onBulkAdd: (rawList: string) => void;
  onClear: () => void;
}

export default function Proxies({ proxies, onBulkAdd, onClear }: ProxiesProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onBulkAdd(input);
      setInput('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Proxy Pool Manager</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-sm text-gray-500">Auto-Engine is currently active. Rotating IPs automatically.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-2">
            <Zap size={16} className="text-emerald-600" />
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Health Check: LIVE</span>
          </div>
          <button 
            onClick={onClear}
            className="inline-flex items-center gap-2 px-4 py-2 border border-red-100 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} /> Flush Pool
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Explainer Card instead of Bulk Input if we want it focused on automation */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-gray-900 rounded-xl shadow-2xl p-6 space-y-6 text-white overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck size={120} />
          </div>
          
          <div className="relative">
            <h3 className="text-lg font-bold mb-4">Automation Settings</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Auto-Fetch Cycle</span>
                  <span className="text-emerald-400 font-mono">10s</span>
                </div>
                <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="bg-emerald-500 h-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 size={14} />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Background Scraper</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 size={14} />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Dead Node Purge</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 size={14} />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Ultra-Low Latency Only</span>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 relative">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2">Manual Override</p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="IP:Port"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button type="submit" className="px-3 bg-white text-gray-900 rounded-lg font-bold text-xs hover:bg-emerald-400 transition-colors">
                Add
              </button>
            </form>
          </div>
        </motion.div>

        {/* Proxy List Card */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col max-h-[600px]"
        >
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
                <ShieldCheck size={14} className="text-green-500" />
                {proxies.filter(p => p.status === 'active').length} Active
              </div>
              <div className="w-1 h-1 rounded-full bg-gray-300" />
              <div className="text-xs font-medium text-gray-400">
                {proxies.length} Total
              </div>
            </div>
            <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase tracking-widest">
              Auto-Rotating
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-auto custom-scrollbar">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white sticky top-0 text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100">
                  <th className="px-6 py-3">Proxy Node</th>
                  <th className="px-6 py-3">Mode</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {proxies.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center text-gray-400">
                      No proxies in pool. Feed the bot some nodes.
                    </td>
                  </tr>
                ) : (
                  proxies.map((proxy) => (
                    <tr key={proxy.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Globe size={14} className="text-gray-400" />
                          <span className="text-xs font-mono text-gray-700">{proxy.address}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase">
                          {proxy.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            proxy.status === 'active' ? "bg-green-500" : "bg-red-500"
                          )} />
                          <span className="text-xs font-medium capitalize">{proxy.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 text-xs text-gray-500">
                          <Zap size={12} className={cn(
                            proxy.latency < 200 ? "text-yellow-500" : "text-gray-300"
                          )} />
                          {proxy.latency}ms
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
