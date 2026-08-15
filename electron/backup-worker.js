const { parentPort } = require('worker_threads');
const fs = require('fs');

let timer = null;
let currentData = null; // Store latest data to back up

parentPort.on('message', (message) => {
  if (message.type === 'start') {
    const { interval, filePath } = message;
    
    if (timer) clearInterval(timer);
    
    const intervalMs = interval * 1000; // Convert seconds to ms
    timer = setInterval(() => {
      if (currentData) {
        try {
          fs.writeFileSync(filePath, JSON.stringify(currentData, null, 2));
          parentPort.postMessage({ success: true, timestamp: Date.now() });
        } catch (err) {
          parentPort.postMessage({ success: false, error: err.message });
        }
      }
    }, intervalMs);
  } else if (message.type === 'stop') {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  } else if (message.type === 'update-data') {
    currentData = message.data;
  }
});
