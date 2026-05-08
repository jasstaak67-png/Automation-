import React, { useState } from 'react';
import { Play, Square, Trash2, Clock, Shield, User, MoreVertical, ToggleLeft as Toggle, History, Check, Loader2, AlertCircle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Account } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface AccountListProps {
  accounts: Account[];
  onStartAccount: (id: string) => void;
  onStopAccount: (id: string) => void;
  onDeleteAccount: (id: string) => void;
  onDeleteBulk: (ids: string[]) => void;
  onStartBulk: (ids: string[]) => void;
  filter?: 'active' | 'expired';
}

interface AccountCardProps {
  key?: string;
  acc: Account;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onStart: (id: string) => void;
  onDelete: (id: string) => void;
}

function AccountCard({ acc, isSelected, onToggleSelect, onStart, onDelete }: AccountCardProps) {
  const [isAuto, setIsAuto] = useState(true);
  
  // Safety Sync: Guard against invalid time values
  const validExpiry = acc.expiresAt && !isNaN(acc.expiresAt) ? acc.expiresAt : Date.now() + (30 * 24 * 60 * 60 * 1000);
  const expiryDate = new Date(validExpiry);
  const isExpired = validExpiry < Date.now();

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-[#0a0f18] border rounded p-4 flex items-center gap-6 transition-all group",
        isSelected ? "border-cyan-500/50 bg-[#0d1421]" : "border-gray-800/40 hover:border-gray-700 hover:bg-[#0d1421]",
        isExpired && "opacity-50"
      )}
    >
      {/* Select */}
      <button 
        onClick={() => onToggleSelect(acc.id)}
        className={cn(
          "w-5 h-5 border rounded flex items-center justify-center shrink-0 transition-all",
          isSelected ? "border-cyan-500 bg-cyan-500/10" : "bg-gray-950 border-gray-800"
        )}
      >
        {isSelected && <Check size={12} className="text-cyan-500" />}
      </button>

      {/* Identity */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-lg font-bold text-gray-200 font-mono tracking-tight">{acc.token}</span>
          <div className="flex items-center gap-1.5 opacity-80 transition-opacity min-w-0">
            <User size={10} className="text-cyan-500 shrink-0" />
            <span className={cn(
              "text-[11px] font-black tracking-widest truncate max-w-[250px] uppercase",
              acc.playerName && !['Refreshing...', 'UNRESOLVED'].includes(acc.playerName) ? "text-cyan-400" : "text-gray-600 animate-pulse"
            )}>
              {acc.playerName || 'DETECTING_ORIGIN...'}
            </span>
          </div>
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-0.5 rounded-[1px] text-[8px] font-black uppercase tracking-[0.2em] border transition-all duration-500",
            acc.status === 'success' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]" :
            acc.status === 'error' ? "bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.05)]" :
            acc.status === 'running' ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.1)]" :
            "bg-slate-500/10 text-slate-500 border-slate-500/20"
          )}>
            {acc.status === 'running' && <Loader2 size={10} className="animate-spin" />}
            {acc.status === 'success' && <ShieldCheck size={10} />}
            {acc.status === 'error' && <ShieldAlert size={10} />}
            {acc.status === 'idle' && <Clock size={10} className="opacity-50" />}
            <span>
              {acc.status === 'running' ? 'EXECUTING' : 
               acc.status === 'error' ? 'BLOCKED' : 
               acc.status === 'success' ? 'STANDBY' : 'IDLE'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[9px] font-bold uppercase tracking-widest text-gray-600">
          <div className="flex flex-col">
            <span className="text-[7px] opacity-40 mb-0.5">EXP:</span>
            <span className={cn(
              "text-gray-400",
              isExpired && "text-red-500 font-black"
            )}>
              {expiryDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              {isExpired ? ' (EXPIRED)' : ` (${formatDistanceToNow(validExpiry, { addSuffix: true })})`}
            </span>
          </div>
          <div className="flex flex-col border-l border-gray-800/50 pl-6">
            <span className="text-[7px] opacity-40 mb-0.5">LAST RUN:</span>
            <span className="text-gray-400">{acc.lastUsed && !isNaN(acc.lastUsed) ? formatDistanceToNow(acc.lastUsed, { addSuffix: true }) : 'NEVER'}</span>
          </div>
          <div className="flex flex-col border-l border-gray-800/50 pl-6">
            <span className="text-[7px] opacity-40 mb-0.5">CYCLE:</span>
            <span className="text-gray-400">1/5 RUNS</span>
          </div>
        </div>
      </div>

      {/* Auto Switch */}
      <div className="flex flex-col items-center gap-1.5 px-4 border-l border-gray-800/50">
        <span className="text-[7px] font-bold text-gray-600 tracking-[0.2em]">AUTO</span>
        <button 
          onClick={() => setIsAuto(!isAuto)}
          className={cn(
            "w-8 h-3.5 rounded-full relative transition-all",
            isAuto ? "bg-cyan-950/40 border border-cyan-800/50" : "bg-gray-900 border border-gray-800"
          )}
        >
          <motion.div 
            animate={{ left: isAuto ? '20px' : '3px' }}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full",
              isAuto ? "bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" : "bg-gray-700"
            )} 
          />
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button 
          onClick={() => onStart(acc.id)}
          className="group/btn relative flex items-center gap-3 px-6 py-2.5 bg-gray-900 border border-gray-800 rounded overflow-hidden transition-all hover:border-cyan-500/50"
        >
          <div className="absolute inset-0 bg-cyan-500/0 group-hover/btn:bg-cyan-500/[0.03] transition-colors" />
          <Play size={12} fill="currentColor" className="text-cyan-500" />
          <span className="relative text-[10px] font-black uppercase tracking-[0.2em] text-gray-300 group-hover/btn:text-cyan-400">Execute</span>
        </button>

        <button 
          onClick={() => onDelete(acc.id)}
          className="p-2.5 text-gray-800 hover:text-red-500 hover:bg-red-500/5 rounded transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  );
}

export default function AccountList({ 
  accounts, 
  onStartAccount, 
  onStopAccount,
  onDeleteAccount,
  onDeleteBulk,
  onStartBulk,
  filter 
}: AccountListProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'id' | 'status' | 'lastUsed' | 'expiresAt'>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filteredAccounts = accounts.filter(acc => {
    const isError = acc.status === 'error';
    const isExpired = (acc.expiresAt || 0) < Date.now();
    if (filter === 'expired') return isError || isExpired;
    return !isError && !isExpired;
  });

  const sortedAndFilteredAccounts = filteredAccounts
    .filter(acc => {
      const matchesSearch = acc.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           acc.token.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (acc.playerName || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'id') comparison = a.id.localeCompare(b.id);
      else if (sortBy === 'status') comparison = a.status.localeCompare(b.status);
      else if (sortBy === 'lastUsed') comparison = (a.lastUsed || 0) - (b.lastUsed || 0);
      else if (sortBy === 'expiresAt') comparison = a.expiresAt - b.expiresAt;

      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === sortedAndFilteredAccounts.length && sortedAndFilteredAccounts.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sortedAndFilteredAccounts.map(a => a.id));
    }
  };

  const handleBulkDelete = () => {
    onDeleteBulk(selectedIds);
    setSelectedIds([]);
  };

  const handleBulkStart = () => {
    onStartBulk(selectedIds);
    setSelectedIds([]);
  };

  const stats = {
    total: filteredAccounts.length,
    running: filteredAccounts.filter(a => a.status === 'running').length,
    success: filteredAccounts.filter(a => a.status === 'success').length,
    idle: filteredAccounts.filter(a => a.status === 'idle').length,
  };

  return (
    <div className="space-y-6">
      {/* Tab Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0a0f18] border border-gray-800/40 p-4 rounded-sm flex flex-col gap-1">
          <span className="text-[7px] font-black text-gray-500 uppercase tracking-[0.3em]">Total_Units</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-200 font-mono italic">{stats.total}</span>
            <span className="text-[8px] font-bold text-gray-600 uppercase">Synchronized</span>
          </div>
        </div>
        <div className="bg-[#0a0f18] border border-gray-800/40 p-4 rounded-sm flex flex-col gap-1">
          <span className="text-[7px] font-black text-gray-500 uppercase tracking-[0.3em]">Operational</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-500 font-mono italic">{stats.success}</span>
            <span className="text-[8px] font-bold text-gray-600 uppercase">Deployed</span>
          </div>
        </div>
        <div className="bg-[#0a0f18] border border-gray-800/40 p-4 rounded-sm flex flex-col gap-1">
          <span className="text-[7px] font-black text-gray-500 uppercase tracking-[0.3em]">Executing</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-cyan-400 font-mono italic animate-pulse">{stats.running}</span>
            <span className="text-[8px] font-bold text-gray-600 uppercase">In_Progress</span>
          </div>
        </div>
        <div className="bg-[#0a0f18] border border-gray-800/40 p-4 rounded-sm flex flex-col gap-1">
          <span className="text-[7px] font-black text-gray-500 uppercase tracking-[0.3em]">Standby</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-500 font-mono italic">{stats.idle}</span>
            <span className="text-[8px] font-bold text-gray-600 uppercase">Waiting</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-1">
        <div className="flex flex-wrap items-center gap-5">
          <button 
            onClick={toggleSelectAll}
            className="flex items-center gap-3 text-[10px] font-black text-gray-600 hover:text-gray-400 transition-colors"
          >
            <div className={cn(
              "w-4 h-4 border rounded flex items-center justify-center transition-all",
              selectedIds.length === sortedAndFilteredAccounts.length && sortedAndFilteredAccounts.length > 0 
                ? "border-cyan-500 bg-cyan-500/10" 
                : "border-gray-800"
            )}>
              {selectedIds.length === sortedAndFilteredAccounts.length && sortedAndFilteredAccounts.length > 0 && (
                <Check size={10} className="text-cyan-500" />
              )}
            </div>
            <span className="uppercase tracking-[0.2em]">{sortedAndFilteredAccounts.length} UNITS</span>
          </button>

          <div className="h-4 w-px bg-gray-800/50 hidden sm:block" />

          {/* Sort Controls */}
          <div className="flex items-center gap-3">
            <span className="text-[8px] font-black text-gray-700 uppercase tracking-widest">Sort By:</span>
            <div className="flex items-center gap-1">
              {(['id', 'status', 'lastUsed', 'expiresAt'] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    if (sortBy === key) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                    else {
                      setSortBy(key);
                      setSortOrder('desc');
                    }
                  }}
                  className={cn(
                    "px-2 py-1 rounded-[2px] text-[8px] font-black uppercase tracking-tighter transition-all border",
                    sortBy === key 
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" 
                      : "bg-transparent border-transparent text-gray-600 hover:text-gray-400"
                  )}
                >
                  {key === 'lastUsed' ? 'LAST RUN' : key === 'expiresAt' ? 'EXPIRY' : key}
                  {sortBy === key && (
                    <span className="ml-1 opacity-50">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2">
                <motion.button
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onClick={handleBulkStart}
                  className="flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded text-[9px] font-bold text-cyan-400 uppercase tracking-widest hover:bg-cyan-500/20 transition-all"
                >
                  <Play size={12} fill="currentColor" />
                  Execute ({selectedIds.length})
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onClick={handleBulkDelete}
                  className="flex items-center gap-2 px-3 py-1 bg-red-500/5 border border-red-500/20 rounded text-[9px] font-bold text-red-500 uppercase tracking-widest hover:bg-red-500/10 transition-all"
                >
                  <Trash2 size={12} />
                  Delete ({selectedIds.length})
                </motion.button>
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative flex-1 max-w-sm">
          <input 
            type="text"
            placeholder="SEARCH ID OR PLAYER..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
            className="w-full bg-[#0a0f18] border border-gray-800 rounded px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-300 placeholder:text-gray-700 focus:outline-none focus:border-cyan-500/50 transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        {sortedAndFilteredAccounts.length === 0 ? (
          <div className="bg-[#0a0f18] border border-gray-800 rounded-lg p-20 text-center text-gray-800 uppercase tracking-[0.4em] text-[11px] font-bold">
            Sector is empty / No units detected
          </div>
        ) : (
          sortedAndFilteredAccounts.map((acc) => (
            <AccountCard 
              key={acc.id}
              acc={acc}
              isSelected={selectedIds.includes(acc.id)}
              onToggleSelect={toggleSelect}
              onStart={onStartAccount}
              onDelete={onDeleteAccount}
            />
          ))
        )}
      </div>
    </div>
  );
}
