const cron = require('node-cron');
const axios = require('axios');
const { syncGitHubData } = require('../services/githubService');
const { syncLeetCodeData } = require('../services/leetcodeService');

const initCronJobs = () => {
  console.log('[Cron Jobs] Initializing scheduled background tasks...');

  // Sync GitHub stats every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('[Cron] Running scheduled GitHub sync...');
    try {
      await syncGitHubData();
      console.log('[Cron] GitHub sync completed successfully.');
    } catch (err) {
      console.error('[Cron] GitHub sync error:', err.message);
    }
  });

  // Sync LeetCode stats every 12 hours
  cron.schedule('0 */12 * * *', async () => {
    console.log('[Cron] Running scheduled LeetCode sync...');
    try {
      await syncLeetCodeData();
      console.log('[Cron] LeetCode sync completed successfully.');
    } catch (err) {
      console.error('[Cron] LeetCode sync error:', err.message);
    }
  });

  // Keep-alive: free hosting tiers (e.g. Render) put the server to sleep after ~15 minutes
  // without traffic, so the next visitor waits 30-60s for a cold start. Pinging our own public
  // /health URL every 10 minutes keeps the instance warm. It only runs when a public URL is
  // known (Render sets RENDER_EXTERNAL_URL automatically; use SELF_URL elsewhere).
  const selfUrl = (process.env.SELF_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
  if (selfUrl && process.env.KEEP_ALIVE !== 'false') {
    console.log(`[Cron Jobs] Keep-alive enabled for ${selfUrl}`);
    cron.schedule('*/10 * * * *', async () => {
      try {
        await axios.get(`${selfUrl}/health`, { timeout: 15000 });
      } catch (err) {
        console.warn('[Cron] Keep-alive ping failed:', err.message);
      }
    });
  }
};

module.exports = { initCronJobs };
