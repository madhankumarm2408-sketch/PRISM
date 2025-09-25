// Replace with your WebSocket server address
const ws = new WebSocket('ws://localhost:8080');
const amountEl = document.getElementById('amount');
const typeEl = document.getElementById('type');
const statusEl = document.getElementById('status');
const refreshBtn = document.getElementById('refreshBtn');
const chart = document.getElementById('historyChart');
const ctx = chart.getContext('2d');
let lastAmount = 0;
let history = [];

function animateValue(start, end, duration) {
  const startTime = performance.now();
  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.round(start + (end - start) * progress);
    amountEl.textContent = value;
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      amountEl.textContent = end;
    }
  }
  requestAnimationFrame(update);
}

function drawChart() {
  ctx.clearRect(0, 0, chart.width, chart.height);
  ctx.beginPath();
  ctx.moveTo(0, chart.height - (history[0] || 0));
  for (let i = 0; i < history.length; i++) {
    ctx.lineTo(i * (chart.width / (history.length - 1)), chart.height - history[i]);
  }
  ctx.strokeStyle = '#4b86b4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.closePath();
}

ws.onopen = () => {
  statusEl.textContent = 'Connected to sensor';
};

ws.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);
    if (typeof data.amount === 'number') {
      animateValue(lastAmount, data.amount, 600);
      lastAmount = data.amount;
      history.push(Math.min(data.amount, chart.height));
      if (history.length > 30) history.shift();
      drawChart();
    } else {
      amountEl.textContent = '--';
    }
    typeEl.textContent = data.type || '--';
  } catch (e) {
    statusEl.textContent = 'Error: Invalid data received';
  }
};

ws.onerror = () => {
  statusEl.textContent = 'WebSocket error';
};

ws.onclose = () => {
  statusEl.textContent = 'Connection closed';
};

refreshBtn.onclick = () => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ action: 'refresh' }));
    statusEl.textContent = 'Requested new data...';
  } else {
    statusEl.textContent = 'WebSocket not connected';
  }
};
