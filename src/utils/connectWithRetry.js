'use strict';
const MAX_RETRIES = 10;
const RETRY_DELAY = 2000;

async function connectWithRetry(connectFn, name) {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await connectFn();
      console.log(`✅ ${name} connected${result ? `: ${result}` : ''}`);
      return result;
    } catch (err) {
      console.error(`❌ ${name} connection failed (attempt ${attempt}):`, err.message);
      if (attempt < MAX_RETRIES) {
        console.log(`🔄 Retrying ${name} in ${RETRY_DELAY}ms...`);
        await new Promise((res) => setTimeout(res, RETRY_DELAY));
      } else {
        console.error(`❌ ${name} not available after ${MAX_RETRIES} retries. Exiting.`);
        process.exit(1);
      }
    }
  }
}

module.exports = connectWithRetry;
