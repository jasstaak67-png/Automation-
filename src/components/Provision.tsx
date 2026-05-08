import React, { useState } from 'react';
import { Plus, AlertCircle, CheckCircle2, Zap, Shield, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface ProvisionProps {
  onBulkAdd: (tokens: string[]) => void;
}

export default function Provision({ onBulkAdd }: ProvisionProps) {
  const [bulkInput, setBulkInput] = useState('');
  const [singleId, setSingleId] = useState('');
  const [password, setPassword] = useState('');
  const [lifespan, setLifespan] = useState('1');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tokens = bulkInput
      .split(/[\n, ]/)
      .map(t => t.trim())
      .filter(t => t.length > 0);
    
    if (tokens.length > 0) {
      onBulkAdd(tokens);
      setBulkInput('');
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    }
  };

  return (
    <div id="provision-container" className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bulk Accounts */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#0a0f18] rounded-lg border border-gray-800 p-6 flex flex-col h-fit"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-cyan-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">Neural_ID_Infusion</h3>
          </div>
          <p className="text-[9px] text-gray-600 mb-6 font-bold uppercase tracking-wider">Paste Commander IDs (line/comma/space separated)</p>

          <form onSubmit={handleBulkSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-gray-700">Account_Data</label>
              <textarea
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder="PLAYER_ID_1&#10;PLAYER_ID_2&#10;..."
                className="w-full min-h-[180px] bg-[#05080d] border border-gray-800 rounded px-3 py-2 text-[10px] font-mono text-gray-400 focus:border-cyan-500/30 outline-none transition-all placeholder:text-gray-900 custom-scrollbar"
              />
            </div>

            <div className="flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-700">Session_Lifespan</label>
                <select 
                  value={lifespan} 
                  onChange={(e) => setLifespan(e.target.value)}
                  className="w-full bg-[#05080d] border border-gray-800 rounded px-3 py-2.5 text-[10px] font-bold text-gray-400 outline-none focus:border-cyan-500/30 transition-all appearance-none cursor-pointer"
                >
                  <option value="1">01 WEEK (Standard)</option>
                  <option value="2">02 WEEKS (Extended)</option>
                  <option value="4">04 WEEKS (Premium)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!bulkInput.trim()}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-[10px] font-black uppercase tracking-widest transition-all",
                  isSuccess 
                    ? "bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                    : "bg-cyan-500 text-black hover:bg-cyan-400 hover:scale-[1.02] disabled:opacity-20"
                )}
              >
                {isSuccess ? <CheckCircle2 size={12} /> : <Plus size={12} />}
                {isSuccess ? "LINKED" : "INITIATE"}
              </button>
            </div>
          </form>
        </motion.div>

        {/* System Message / Information */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#0a0f18] rounded-lg border border-gray-800 p-6 flex flex-col h-fit"
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield size={14} className="text-cyan-500" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">Rotation_Security</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded">
              <p className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest leading-relaxed">
                Premium proxy nodes are now managed automatically by the LSS Shield protocol. 
                Infusion occurs in the background every 30 seconds to ensure 99.9% uptime and low latency connection points.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em]">Background Node Sync: ACTIVE</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Single Auth */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#0a0f18] rounded-lg border border-gray-800 p-6"
      >
        <div className="flex items-center gap-2 mb-6 border-b border-gray-900 pb-4">
          <Activity size={14} className="text-gray-600" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Security_Protocol_Auth</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black uppercase tracking-widest text-gray-700">Access_Key</label>
            <input
              type="text"
              value={singleId}
              onChange={(e) => setSingleId(e.target.value)}
              placeholder="PLAYER_ID"
              className="w-full bg-[#05080d] border border-gray-800 rounded px-3 py-2.5 text-[10px] font-bold text-gray-400 outline-none focus:border-cyan-500/30 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black uppercase tracking-widest text-gray-700">Encryption_Pass</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#05080d] border border-gray-800 rounded px-3 py-2.5 text-[10px] font-bold text-gray-400 outline-none focus:border-cyan-500/30 transition-all"
            />
          </div>
          <div className="flex items-end">
            <button className="w-full flex items-center justify-center gap-2 py-2.5 border border-gray-800 rounded text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-gray-800/30 transition-all">
              Initiate_Secure_Link
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
