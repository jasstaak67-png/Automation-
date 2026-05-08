export type Status = 'idle' | 'running' | 'success' | 'error';
export type Tab = 'dashboard' | 'provision' | 'active' | 'expired' | 'logs' | 'settings';

export interface Account {
  id: string;
  token: string;
  playerName?: string;
  status: Status;
  lastUsed?: number;
  addedAt: number;
  expiresAt: number;
  proxyId?: string;
  lastClaimDate?: string;
  siteId?: string;
  level?: number;
  server?: string;
}

export interface Proxy {
  id: string;
  address: string;
  type: 'http' | 'socks5';
  status: 'active' | 'dead';
  latency: number;
  isPremium?: boolean;
}

export interface Log {
  id: string;
  accountId?: string;
  playerName?: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
  timestamp: number;
}

export interface Stats {
  totalAccounts: number;
  activeBots: number;
  successCount: number;
  errorCount: number;
  proxyCount: number;
}
