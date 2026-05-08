import axios from 'axios';

export interface PlayerInfo {
  nickname: string;
  level: number;
  server: string;
  resolvedSiteId?: string;
}

export const fetchPlayerInfo = async (roleId: string, siteId?: string): Promise<PlayerInfo> => {
  const response = await axios.post('/api/lss/player-info', { roleId, siteId });
  if (response.data.code === 0 && response.data.data) {
    return {
      nickname: response.data.data.nickname,
      level: response.data.data.level,
      server: response.data.data.server || 'State Unknown',
      resolvedSiteId: response.data.data.resolvedSiteId,
    };
  }
  throw new Error(response.data.msg || 'Failed to fetch player info');
};

export const claimDaily = async (roleId: string, siteId?: string) => {
  const response = await axios.post('/api/lss/claim-daily', { roleId, siteId });
  return response.data;
};

export const claimPremium = async (roleId: string, siteId?: string) => {
  const response = await axios.post('/api/lss/claim-premium', { roleId, siteId });
  return response.data;
};
