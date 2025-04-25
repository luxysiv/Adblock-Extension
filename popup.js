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

  if (data.lastUpdated) {
    lastUpdatedEl.textContent = new Date(data.lastUpdated).toLocaleString();
  } else {
    lastUpdatedEl.textContent = 'Never';
  }

  if (data.ruleCount) {
    ruleCountEl.textContent = `${data.ruleCount} rules`;
  }

  logContainer.innerHTML = '';
  if (data.logs && data.logs.length > 0) {
    data.logs.forEach(log => {
      const logEntry = document.createElement('div');
      logEntry.className = 'log-entry';

      if (typeof log === 'object') {
        const pretty = JSON.stringify(log, null, 2)
          .replace(/ /g, '&nbsp;')
          .replace(/\n/g, '<br>');
        logEntry.innerHTML = `[DNR Parser] [Line ${log.line}] Rule created (ID: ${log.rule.id}):<br>${pretty}`;
      } else {
        logEntry.textContent = log;
      }

      logContainer.appendChild(logEntry);
    });

    logContainer.scrollTop = logContainer.scrollHeight;
  }
}
