let lastUpdatedEl, ruleCountEl, logContainer, updateBtn, updateStatusEl;
let themeToggle, clearLogsBtn;

document.addEventListener('DOMContentLoaded', async function() {
  // Initialize elements
  updateBtn = document.getElementById('updateBtn');
  lastUpdatedEl = document.getElementById('lastUpdated');
  ruleCountEl = document.getElementById('ruleCount');
  logContainer = document.getElementById('logContainer');
  updateStatusEl = document.getElementById('updateStatus');
  themeToggle = document.getElementById('themeToggle');
  clearLogsBtn = document.getElementById('clearLogsBtn');

  // Load saved data and initialize UI
  await loadData();
  initTheme();

  // Event listeners
  updateBtn.addEventListener('click', updateRules);
  clearLogsBtn.addEventListener('click', clearLogs);
  themeToggle.addEventListener('change', toggleTheme);
});

async function updateRules() {
  const updateText = document.getElementById('updateText');
  const updateSpinner = document.getElementById('updateSpinner');
  
  try {
    updateBtn.disabled = true;
    updateText.textContent = 'Updating...';
    updateSpinner.style.display = 'inline-block';
    updateStatusEl.textContent = 'Updating rules...';

    const response = await chrome.runtime.sendMessage({ action: 'updateRules' });

    if (response.success) {
      addLog(`Successfully updated to ${response.ruleCount} rules`, 'success');
      updateStatusEl.textContent = `Success! Updated to ${response.ruleCount} rules.`;
    } else {
      addLog(`Update failed: ${response.error}`, 'error');
      updateStatusEl.textContent = `Error: ${response.error}`;
    }
  } catch (error) {
    addLog(`Update error: ${error.message}`, 'error');
    updateStatusEl.textContent = `Error: ${error.message}`;
  } finally {
    await loadData();
    updateBtn.disabled = false;
    updateText.textContent = 'Update Rules';
    updateSpinner.style.display = 'none';
  }
}

async function loadData() {
  try {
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
    updateLogDisplay(data.logs || []);
  } catch (error) {
    addLog(`Failed to load data: ${error.message}`, 'error');
  }
}

function updateLogDisplay(logs) {
  logContainer.innerHTML = '';
  
  if (logs.length === 0) {
    addLog('No logs available', 'info');
    return;
  }

  logs.forEach(log => {
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${log.type || ''}`;
    
    if (typeof log === 'object') {
      // Format object logs
      if (log.message) {
        logEntry.textContent = `[${new Date(log.timestamp || Date.now()).toLocaleTimeString()}] ${log.message}`;
      } else {
        logEntry.textContent = `[${new Date(log.timestamp || Date.now()).toLocaleTimeString()}] ${JSON.stringify(log)}`;
      }
    } else {
      // Format string logs
      logEntry.textContent = log;
    }
    
    logContainer.appendChild(logEntry);
  });
  
  // Scroll to bottom
  logContainer.scrollTop = logContainer.scrollHeight;
}

function addLog(message, type = 'info') {
  const logEntry = document.createElement('div');
  logEntry.className = `log-entry ${type}`;
  logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  logContainer.appendChild(logEntry);
  logContainer.scrollTop = logContainer.scrollHeight;
}

async function clearLogs() {
  try {
    await new Promise(resolve => {
      chrome.runtime.sendMessage({ action: 'clearLogs' }, resolve);
    });
    addLog('Logs cleared', 'info');
    updateLogDisplay([]);
  } catch (error) {
    addLog(`Failed to clear logs: ${error.message}`, 'error');
  }
}

function initTheme() {
  // Check for saved theme preference or use preferred color scheme
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.checked = true;
  }
}

function toggleTheme() {
  if (themeToggle.checked) {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    addLog('Switched to dark theme', 'info');
  } else {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    addLog('Switched to light theme', 'info');
  }
}
