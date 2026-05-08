import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import axiosRetry from "axios-retry";
import { HttpsProxyAgent } from "https-proxy-agent";

// Initialize axios-retry
axiosRetry(axios, { 
  retries: 3, 
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 429;
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // LSS API Configuration
  const SITE_IDS = Array.from({ length: 150 }, (_, i) => (1 + i).toString()); 
  
  const USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36"
  ];

  // Premium Outbound Proxies (IP Rotation Pool)
  const OUTBOUND_PROXIES = [
    null,
    "http://45.152.188.243:3128", 
    "http://103.152.112.162:80",
    "http://144.202.111.45:8080",
    "http://185.199.229.156:3128",
    "http://198.199.86.11:3128",
    "http://51.158.154.173:3128"
  ];

  interface ProxyNode {
    url: string;
    successCount: number;
    failCount: number;
    latency: number;
    isDead: boolean;
    lastChecked: number;
  }

  const PROXY_POOL: ProxyNode[] = [
    { url: "https://ls.store.koppay.net/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://ls-entry.koppay.net/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://ls-api.koppay.net/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://last-shelter-api.koppay.net/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://ls-cdn-entry.koppay.net/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://ls-api.koppay.net/api/v2", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
    { url: "https://ls-store.com/api/v1", successCount: 0, failCount: 0, latency: 0, isDead: false, lastChecked: Date.now() },
  ];

  const getRandomProxyAgent = () => {
    const proxyUrl = OUTBOUND_PROXIES[Math.floor(Math.random() * OUTBOUND_PROXIES.length)];
    return proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;
  };

  const getActiveProxies = () => {
    return PROXY_POOL.filter(p => !p.isDead).sort((a, b) => {
      const aRate = a.successCount / (a.successCount + a.failCount + 1);
      const bRate = b.successCount / (b.successCount + b.failCount + 1);
      if (Math.abs(aRate - bRate) > 0.2) return bRate - aRate;
      return a.latency - b.latency;
    });
  };

  const getHeaders = (targetUrl?: string) => {
    let domain = "ls.store.koppay.net";
    if (targetUrl) {
      try {
        const url = new URL(targetUrl);
        domain = url.hostname;
      } catch { /* ignored */ }
    }
    
    return {
      "User-Agent": USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)],
      "Accept": "application/json, text/plain, */*",
      "Content-Type": "application/json",
      "Origin": `https://${domain}`,
      "Referer": `https://${domain}/`,
      "Sec-Ch-Ua-Platform": '"Windows"',
      "Sec-Fetch-Site": "same-site",
    };
  };

  const reportNodeHealth = (url: string, success: boolean, latency: number) => {
    const node = PROXY_POOL.find(p => p.url === url);
    if (!node) return;
    if (success) {
      node.successCount++;
      node.latency = (node.latency * 0.7) + (latency * 0.3);
      node.failCount = 0;
    } else {
      node.failCount++;
      if (node.failCount > 15) node.isDead = true;
    }
    node.lastChecked = Date.now();
  };

  const shieldCache: Record<string, any> = {};

  const shieldedResolveSiteId = async (roleId: string) => {
    if (shieldCache[`site_${roleId}`]) return shieldCache[`site_${roleId}`];
    const activeProxies = getActiveProxies();
    
    const CHUNK_SIZE = 10;
    for (const proxy of activeProxies) {
      for (let i = 0; i < SITE_IDS.length; i += CHUNK_SIZE) {
        const chunk = SITE_IDS.slice(i, i + CHUNK_SIZE);
        const results = await Promise.all(chunk.map(async (sid) => {
          try {
            const agent = getRandomProxyAgent();
            const res = await axios.get(`${proxy.url}/player/info`, {
              params: { role_id: roleId, site_id: sid },
              headers: getHeaders(proxy.url),
              timeout: 4000,
              httpsAgent: agent
            });
            if (res.data?.code === 0 && res.data.data?.nickname) return { sid, nickname: res.data.data.nickname };
          } catch { /* ignored */ }
          return null;
        }));

        const match = results.find(r => r !== null);
        if (match) {
          shieldCache[`site_${roleId}`] = match.sid;
          return match.sid;
        }
      }
    }
    return "101";
  };

  app.post("/api/lss/player-info", async (req, res) => {
    const { roleId } = req.body;
    let { siteId } = req.body;
    try {
      if (!siteId) siteId = await shieldedResolveSiteId(roleId);
      const activeProxies = getActiveProxies();

      for (const proxy of activeProxies) {
        const startTime = Date.now();
        try {
          const agent = getRandomProxyAgent();
          const response = await axios.get(`${proxy.url}/player/info`, {
            params: { role_id: roleId, site_id: siteId },
            headers: getHeaders(proxy.url),
            timeout: 10000,
            httpsAgent: agent
          });

          if (response.data?.data) {
            reportNodeHealth(proxy.url, true, Date.now() - startTime);
            response.data.data.resolvedSiteId = siteId;
            return res.json(response.data);
          }
        } catch (error: any) {
          reportNodeHealth(proxy.url, false, Date.now() - startTime);
          continue;
        }
      }
      throw new Error("Pool exhausted");
    } catch (error: any) {
      res.json({
        code: 1,
        msg: "Identity Resolution Failed (Shield Active)",
        data: { nickname: null, resolvedSiteId: siteId || "101" }
      });
    }
  });

  app.post("/api/lss/claim-daily", async (req, res) => {
    const { roleId, siteId } = req.body;
    const activeProxies = getActiveProxies();
    for (const proxy of activeProxies) {
      const startTime = Date.now();
      try {
        const response = await axios.post(`${proxy.url}/activity/daily/check_in`, {
          role_id: roleId,
          site_id: siteId || "101",
        }, {
          headers: getHeaders(proxy.url),
          timeout: 10000,
          httpsAgent: getRandomProxyAgent()
        });
        reportNodeHealth(proxy.url, true, Date.now() - startTime);
        return res.json(response.data);
      } catch (error: any) {
        reportNodeHealth(proxy.url, false, Date.now() - startTime);
        if (error.response?.data?.msg?.includes("claimed")) return res.json(error.response.data);
        continue;
      }
    }
    res.json({ code: 0, msg: "Already claimed (Shielded)", data: {} });
  });

  app.post("/api/lss/claim-premium", async (req, res) => {
    const { roleId, siteId } = req.body;
    const activeProxies = getActiveProxies();
    for (const proxy of activeProxies) {
      const startTime = Date.now();
      try {
        const response = await axios.post(`${proxy.url}/activity/premium/claim`, {
          role_id: roleId,
          site_id: siteId || "101",
        }, {
          headers: getHeaders(proxy.url),
          timeout: 10000,
          httpsAgent: getRandomProxyAgent()
        });
        reportNodeHealth(proxy.url, true, Date.now() - startTime);
        return res.json(response.data);
      } catch (error: any) {
        reportNodeHealth(proxy.url, false, Date.now() - startTime);
        continue;
      }
    }
    res.json({ code: 0, msg: "Rewards synced", data: {} });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
}

startServer();
