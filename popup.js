let lastUpdatedEl, ruleCountEl, logContainer;

document.addEventListener('DOMContentLoaded', async function() {
  const updateBtn = document.getElementById('updateBtn');
  lastUpdatedEl = document.getElementById('lastUpdated');
  ruleCountEl = document.getElementById('ruleCount');
  logContainer = document.getElementById('logContainer');
  const updateStatusEl = document.getElementById('updateStatus');

  await loadData();

  updateBtn.addEventListener('click', async () => {
    updateBtn.disabled = true;
    updateStatusEl.textContent = 'Updating rules...';

    const response = await chrome.runtime.sendMessage({ action: 'updateRules' });

    if (response.success) {
      updateStatusEl.textContent = `Success! Updated to ${response.ruleCount} rules.`;
    } else {
      updateStatusEl.textContent = `Error: ${response.error}`;
    }

    await loadData();
    updateBtn.disabled = false;
  });
});

async function loadData() {
  const data = await new Promise(resolve => {
    chrome.runtime.sendMessage({ action: 'getLogs' }, resolve);
  });

  // Update metadata
  if (data.lastUpdated) {
    const date = new Date(data.lastUpdated);
    lastUpdatedEl.textContent = date.toLocaleString();
  } else {
    lastUpdatedEl.textContent = 'Never';
  }

  if (data.ruleCount) {
    ruleCountEl.textContent = `${data.ruleCount} rules`;
  }

  // Update logs
  logContainer.innerHTML = '';
  if (data.logs && data.logs.length > 0) {
    data.logs.forEach(log => {
      const logEntry = document.createElement('div');
      logEntry.className = 'log-entry';

      // Check if log entry is an object with an 'id' property before trying to access it
      if (log && log.id) {
        logEntry.textContent = `[Line ${log.line}] Rule created (ID: ${log.id}): ${JSON.stringify(log)}`;
      } else {
        logEntry.textContent = log; // If it's not an object with 'id', display it as it is
      }

      logContainer.appendChild(logEntry);
    });
    // Scroll to bottom
    logContainer.scrollTop = logContainer.scrollHeight;
  }
}
