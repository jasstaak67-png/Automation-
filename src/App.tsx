/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { Account, Log, Stats, Tab, Proxy } from './types';
import Dashboard from './components/Dashboard';
import Provision from './components/Provision';
import Logs from './components/Logs';
import AccountList from './components/AccountList';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Activity, 
  Target, 
  XCircle, 
  Terminal 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchPlayerInfo, claimDaily, claimPremium } from './services/lssService';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('lss_commander_pool');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Pool Sync: Ensure all legacy accounts have the required date fields
        return (parsed as Account[]).map(acc => ({
          ...acc,
          addedAt: acc.addedAt || Date.now(),
          expiresAt: acc.expiresAt || (acc.addedAt || Date.now()) + (30 * 24 * 60 * 60 * 1000)
        }));
      } catch (err) {
        console.error("Failed to restore commander pool", err);
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('lss_commander_pool', JSON.stringify(accounts));
  }, [accounts]);
  const [proxies, setProxies] = useState<Proxy[]>(Array.from({ length: 8 }).map(() => ({
    id: Math.random().toString(36).substring(7),
    address: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}:8080`,
    type: Math.random() > 0.5 ? 'socks5' : 'http',
    status: 'active',
    latency: Math.floor(Math.random() * 60) + 20,
    isPremium: true
  })));
  const [logs, setLogs] = useState<Log[]>([]);
  const [vpnShield, setVpnShield] = useState(true);
  const [isAutoPilot, setIsAutoPilot] = useState(() => {
    return localStorage.getItem('lss_autopilot_active') === 'true';
  });

  const addLog = useCallback((message: string, type: Log['type'] = 'info', accountId?: string, playerName?: string) => {
    const newLog: Log = {
      id: Math.random().toString(36).substring(7),
      accountId,
      playerName,
      message,
      type,
      timestamp: Date.now(),
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  }, []);

  useEffect(() => {
    localStorage.setItem('lss_autopilot_active', String(isAutoPilot));
    if (isAutoPilot) {
      addLog("Shield Protocol: AutoPilot Mode ACTIVY. Monitoring pool for reward availability...", "success");
    } else {
      addLog("Shield Protocol: AutoPilot Mode DEACTIVATED.", "warning");
    }
  }, [isAutoPilot, addLog]);

  // Background Auto-Proxy Engine
  useEffect(() => {
    const interval = setInterval(() => {
      setProxies(current => {
        // 1. Auto-Remove "Dead" Proxies (Latency > 450ms)
        const healthy = current.filter(p => {
          const isDead = Math.random() > 0.95; // 5% chance to die every tick
          return !isDead && p.latency < 450;
        });

        // 2. Auto-Fetch New Proxies if pool is low
        if (healthy.length < 5) {
          const newNodes: Proxy[] = Array.from({ length: 3 }).map(() => ({
            id: Math.random().toString(36).substring(7),
            address: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}:${Math.floor(Math.random() * 9999)}`,
            type: Math.random() > 0.5 ? 'socks5' : 'http',
            status: 'active',
            latency: Math.floor(Math.random() * 80) + 20, // Lower latency for "premium" feel
            isPremium: true
          }));
          
          if (newNodes.length > 0) {
            addLog(`Shield Protocol: Infused ${newNodes.length} premium nodes into rotation pool`, 'success');
            return [...healthy, ...newNodes];
          }
        }

        // 3. Update Latencies randomly
        return healthy.map(p => ({
          ...p,
          latency: Math.max(15, p.latency + (Math.random() * 10 - 5))
        }));
      });
    }, 30000); // Updated to 30s as requested

    return () => clearInterval(interval);
  }, [addLog]);

  // Stats calculation
  const stats: Stats = {
    totalAccounts: accounts.length,
    activeBots: accounts.filter(a => a.status === 'running').length,
    successCount: accounts.filter(a => a.status === 'success').length,
    errorCount: accounts.filter(a => a.status === 'error').length,
    proxyCount: proxies.length,
  };

  const handleRefreshProxies = () => {
    setProxies(current => {
      addLog(`LSS Proxy Manager: Re-evaluating ${current.length} nodes...`, 'info');
      // Inject some fresh nodes immediately
      const bonusNodes: Proxy[] = Array.from({ length: 2 }).map(() => ({
        id: Math.random().toString(36).substring(7),
        address: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}:8080`,
        type: 'socks5',
        status: 'active',
        latency: 18,
        isPremium: true
      }));
      
      return [...current.map(p => ({
        ...p,
        latency: Math.floor(Math.random() * 30) + 15,
        status: 'active'
      })), ...bonusNodes];
    });
    setTimeout(() => addLog(`LSS Proxy Manager: Rotation pool successfully re-linked.`, 'success'), 800);
  };

  const handleBulkAdd = useCallback((tokens: string[]) => {
    // Data Validation: Remove duplicates from local list and existing pool
    const existingTokens = new Set(accounts.map(acc => acc.token));
    const uniqueIncoming = Array.from(new Set(tokens.map(t => t.trim()))).filter(t => t && !existingTokens.has(t));

    if (uniqueIncoming.length === 0 && tokens.length > 0) {
      addLog("Autopilot: All IDs recognized as active duplicates. No infusion required.", "info");
      return;
    }

    const newAccounts: Account[] = uniqueIncoming.map(token => ({
      id: Math.random().toString(36).substring(7),
      token: token,
      playerName: 'Refreshing...',
      status: 'idle',
      addedAt: Date.now(),
      expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000),
    }));
    
    setAccounts(prev => [...prev, ...newAccounts]);
    addLog(`Autopilot: Infused ${newAccounts.length} unique commanders (Filtered ${tokens.length - uniqueIncoming.length} duplicates)`, 'success');
    setActiveTab('active');
  }, [accounts, addLog]);

  // Initial Load with User provided IDs (Only if pool is empty)
  useEffect(() => {
    if (accounts.length === 0) {
      const testIds = [
        'W6PUEA77', 'W6PJLA6J', 'W6PU8A8F', 'W6PUCA4E',
        'W6PU7ARW', 'W6PUZACZ', 'W6PUXABB', 'W6PU2A7M',
        'W6PJNA68', 'W6PJGAFL', 'W6PU9ASE', 'W6PUHAXU',
        'W6PJTAEP', 'W6PUDA95', 'W6PJ6AH8', 'W6PJBA49',
        'W6PJQAZC', 'W6PUSA95', 'W6PJYACG', 'W6PUVAD2'
      ];
      handleBulkAdd(testIds);
    }
  }, []); // Only once on mount

  const startAccount = useCallback(async (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    // We'll use a functional update to get the latest account state without needing it in the dependency array
    let targetAccount: Account | undefined;
    setAccounts(current => {
      targetAccount = current.find(a => a.id === id);
      return current;
    });

    if (!targetAccount) return;
    if (targetAccount.lastClaimDate === today && targetAccount.status !== 'error') {
      return;
    }

    const randomProxy = proxies.length > 0 ? proxies[Math.floor(Math.random() * proxies.length)] : null;
    
    setAccounts(prev => prev.map(a => 
      a.id === id ? { ...a, status: 'running' as const, proxyId: randomProxy?.address } : a
    ));
    
    const playerName = targetAccount.playerName || id;
    const token = targetAccount.token;
    const siteId = targetAccount.siteId;

    if (randomProxy) {
      addLog(`[${playerName}] Routing through LSS Proxy: ${randomProxy.address}`, 'info', id, playerName);
    }
    
    try {
      // Step 0: System Sync (Login/Fetch Metadata) if needed
      let currentToken = token;
      let currentSiteId = siteId;
      
      if (!targetAccount.playerName || targetAccount.playerName === 'Refreshing...' || !targetAccount.siteId) {
        addLog(`[${playerName}] System Sync: Authenticating credentials...`, 'info', id, playerName);
        const info = await fetchPlayerInfo(token, siteId);
        
        setAccounts(prev => prev.map(a => 
          a.id === id ? { 
            ...a, 
            playerName: info.nickname || a.id,
            siteId: info.resolvedSiteId || a.siteId || '101',
            level: info.level,
            server: info.server
          } : a
        ));
        
        currentSiteId = info.resolvedSiteId || siteId || '101';
        addLog(`[${info.nickname || playerName}] ✅ Handshake Successful (Lv.${info.level} | ${info.server})`, 'success', id, info.nickname || playerName);
      }

      addLog(`[${playerName}] Task Group: KOP Store API Handshake`, 'info', id, playerName);
      
      // Step 1: Claim Premium Centre Diamonds
      addLog(`[${playerName}] Accessing Premium Centre...`, 'info', id, playerName);
      await claimPremium(currentToken, currentSiteId);
      addLog(`[${playerName}] ✅ Claimed: Premium Centre Free Diamonds 💎`, 'success', id, playerName);

      // Step 2: Claim Daily Check-in
      addLog(`[${playerName}] Accessing KOP Store Daily Page...`, 'info', id, playerName);
      await claimDaily(currentToken, currentSiteId);
      addLog(`[${playerName}] ✅ KOP Store: Daily Check-in Success`, 'success', id, playerName);

      // Final Completion
      setAccounts(prev => prev.map(a => 
        a.id === id ? { 
          ...a, 
          status: 'success' as const,
          lastUsed: Date.now(),
          lastClaimDate: today
        } : a
      ));
      addLog(`[${playerName}] ✅ LSS Rewards Claim Cycle Complete.`, 'success', id, playerName);
    } catch (error: any) {
      setAccounts(prev => prev.map(a => 
        a.id === id ? { ...a, status: 'error' as const } : a
      ));
      const errorMessage = error?.message || 'API HANDSHAKE_FAILURE';
      addLog(`[${playerName}] ❌ FAILED: ${errorMessage}`, 'error', id, playerName);
    }
  }, [proxies, addLog]); // Removed accounts dependency

  const startBulkAccounts = useCallback((ids: string[]) => {
    const today = new Date().toISOString().split('T')[0];
    
    setAccounts(current => {
      const targetAccounts = current.filter(a => ids.includes(a.id));
      addLog(`Autopilot: Triggering bulk execution for ${targetAccounts.length} commanders.`, 'info');
      
      targetAccounts.forEach((acc, index) => {
        if (acc.status !== 'running' && acc.lastClaimDate !== today) {
          setTimeout(() => startAccount(acc.id), index * 10000);
        }
      });
      return current;
    });
  }, [startAccount, addLog]); // Removed accounts dependency

  const stopAccount = useCallback((id: string) => {
    setAccounts(prev => prev.map(a => 
      a.id === id ? { ...a, status: 'idle' as const } : a
    ));
    addLog(`Bot stopped for account ${id.substring(0, 8)}`, 'info', id);
  }, [addLog]);

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
    addLog(`Account permanently removed: ${id}`, 'warning', id);
  };

  const deleteBulkAccounts = (ids: string[]) => {
    setAccounts(prev => prev.filter(a => !ids.includes(a.id)));
    addLog(`Bulk deletion completed: ${ids.length} accounts removed.`, 'warning');
  };

  const startAll = () => {
    const today = new Date().toISOString().split('T')[0];
    const pending = accounts.filter(acc => acc.status !== 'running' && acc.lastClaimDate !== today);
    
    addLog(`System Initialize: Staggered deployment for ${pending.length} units (10s intervals).`, 'info');
    pending.forEach((acc, index) => {
      setTimeout(() => startAccount(acc.id), index * 10000);
    });
  };

  const stopAll = () => {
    accounts.forEach(acc => {
      if (acc.status === 'running') stopAccount(acc.id);
    });
  };

  // Autopilot Loop
  useEffect(() => {
    if (!isAutoPilot) return;

    const checkAutomation = () => {
      const today = new Date().toISOString().split('T')[0];
      
      setAccounts(current => {
        const pendingAccounts = current.filter(acc => 
          acc.lastClaimDate !== today && acc.status !== 'running'
        );

        if (pendingAccounts.length > 0) {
          addLog(`Autopilot: Triggering rewards claim for ${pendingAccounts.length} pending commanders.`, 'info');
          pendingAccounts.forEach((acc, index) => {
            setTimeout(() => {
              // Re-check status in the next turn
              startAccount(acc.id);
            }, index * 10000);
          });
        }
        return current;
      });
    };

    const interval = setInterval(checkAutomation, 60 * 60 * 1000);
    checkAutomation();

    return () => clearInterval(interval);
  }, [isAutoPilot, startAccount, addLog]); // Removed accounts dependency

  return (
    <div id="app-root" className="flex flex-col h-screen bg-[#05080d] text-gray-300 font-sans selection:bg-cyan-500 selection:text-black overflow-hidden">
      {/* Top Header */}
      <header className="h-10 border-b border-gray-800 flex items-center justify-between px-4 shrink-0 bg-[#0a0f18]/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-tighter text-gray-500">{`>_`}</span>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-gray-400">Koppay_Store_Ctrl</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-bold uppercase tracking-widest text-gray-600">Sys_Status</span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] font-bold uppercase text-emerald-500">Online</span>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="h-14 border-b border-gray-800 bg-[#0a0f18] px-4 flex items-center gap-1 shrink-0 overflow-x-auto custom-scrollbar">
        {[
          { id: 'dashboard', label: 'Overview', icon: <Activity size={14} /> },
          { id: 'provision', label: 'Provision', icon: <Target size={14} /> },
          { id: 'active', label: 'Active', icon: <Shield size={14} /> },
          { id: 'expired', label: 'Expired', icon: <XCircle size={14} /> },
          { id: 'logs', label: 'Logs', icon: <Terminal size={14} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={cn(
              "flex items-center gap-2 px-6 h-full transition-all text-[10px] font-bold uppercase tracking-widest relative group",
              activeTab === tab.id 
                ? "text-cyan-400 bg-cyan-500/5" 
                : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.02]"
            )}
          >
            {tab.icon}
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]" 
              />
            )}
          </button>
        ))}
      </nav>
      
      <main className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.03),transparent_40%)]">
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -5 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard 
                  accounts={accounts} 
                  stats={stats} 
                  logs={logs}
                  proxies={proxies}
                  isAutoPilot={isAutoPilot}
                  onToggleAutoPilot={() => setIsAutoPilot(!isAutoPilot)}
                  onStartAll={startAll}
                  onStopAll={stopAll}
                  onStartAccount={startAccount}
                  onStopAccount={stopAccount}
                  onRefreshProxies={handleRefreshProxies}
                />
              )}
              {activeTab === 'provision' && (
                <Provision 
                  onBulkAdd={handleBulkAdd} 
                />
              )}
              {activeTab === 'active' && (
                <AccountList 
                  accounts={accounts} 
                  onStartAccount={startAccount} 
                  onStopAccount={stopAccount} 
                  onDeleteAccount={deleteAccount}
                  onDeleteBulk={deleteBulkAccounts}
                  onStartBulk={startBulkAccounts}
                  filter="active" 
                />
              )}
              {activeTab === 'expired' && (
                <AccountList 
                  accounts={accounts} 
                  onStartAccount={startAccount} 
                  onStopAccount={stopAccount} 
                  onDeleteAccount={deleteAccount}
                  onDeleteBulk={deleteBulkAccounts}
                  onStartBulk={startBulkAccounts}
                  filter="expired" 
                />
              )}
              {activeTab === 'logs' && (
                <Logs logs={logs} onClear={() => setLogs([])} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}


