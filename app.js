// app.js — sidebar list, filters, upvoting, modal, state
let currentFilter = 'all';
let selectedId = null;

function init() {
  initMap();
  renderList();
  updateStats();
  updateTimestamp();
  setInterval(updateTimestamp, 60000);
  injectPulseCSS();
}

function injectPulseCSS() {
  const s = document.createElement('style');
  s.textContent = `
    @keyframes markerPulse {
      0%,100%{transform:translate(-50%,-50%) scale(1);opacity:0.2}
      50%{transform:translate(-50%,-50%) scale(1.5);opacity:0.05}
    }
  `;
  document.head.appendChild(s);
}

function setFilter(f, el) {
  currentFilter = f;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderList();
  renderMapMarkers();
}

function filteredReports() {
  return currentFilter === 'all' ? REPORTS : REPORTS.filter(r => r.type === currentFilter);
}

function renderList() {
  const list = document.getElementById('reports-list');
  const fr = filteredReports();
  list.innerHTML = '';
  fr.forEach(r => {
    const div = document.createElement('div');
    div.className = 'report-item' + (selectedId === r.id ? ' selected' : '');
    div.dataset.id = r.id;
    div.onclick = () => selectReportById(r.id);
    const sevClass = r.severity === 'high' ? 'high' : r.severity === 'medium' ? 'medium' : 'low';
    const confirmed = upvotedIds.has(r.id);
    div.innerHTML = `
      <div class="report-type-tag ${r.type}">${TYPE_LABELS[r.type]}</div>
      <div class="report-location">${r.location}</div>
      <div class="report-desc-preview">${r.desc}</div>
      <div class="report-footer">
        <span class="report-time">${r.time}</span>
        <div class="report-actions">
          <span class="sev-pill ${sevClass}">${r.severity}</span>
          <button class="upvote-btn ${confirmed ? 'confirmed' : ''}" onclick="event.stopPropagation(); upvoteReport(${r.id})">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            ${r.upvotes}
          </button>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

function selectReportById(id) {
  selectedId = id;
  const r = REPORTS.find(x => x.id === id);
  if (!r) return;
  renderList();
  panToReport(r);
  // scroll sidebar item into view
  const el = document.querySelector(`.report-item[data-id="${id}"]`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function upvoteReport(id) {
  if (upvotedIds.has(id)) return;
  upvotedIds.add(id);
  const r = REPORTS.find(x => x.id === id);
  if (r) r.upvotes++;
  renderList();
  // refresh popup if open
  if (leafletMarkers[id] && leafletMarkers[id].isPopupOpen()) {
    leafletMarkers[id].setPopupContent(buildPopupHTML(r));
  }
  showUpvoteToast();
  updateStats();
}

function showUpvoteToast() {
  const t = document.getElementById('upvote-toast');
  t.style.display = 'flex';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { t.style.display = 'none'; }, 2500);
}

function updateStats() {
  document.getElementById('cnt-flood').textContent = REPORTS.filter(r => r.type === 'flooded').length;
  document.getElementById('cnt-risk').textContent = REPORTS.filter(r => r.type === 'risk').length;
  document.getElementById('cnt-traffic').textContent = REPORTS.filter(r => r.type === 'traffic').length;
}

function updateTimestamp() {
  const now = new Date();
  document.getElementById('last-updated').textContent =
    'Updated ' + now.toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' }) + ' GMT';
}

// ── Modal ──
function openModal() {
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('r-location').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('r-location').value = '';
  document.getElementById('r-desc').value = '';
  document.querySelector('input[name=sev][value=medium]').checked = true;
}

function submitReport() {
  const type = document.getElementById('r-type').value;
  const location = document.getElementById('r-location').value.trim();
  const severity = document.querySelector('input[name=sev]:checked').value;
  const desc = document.getElementById('r-desc').value.trim() || defaultDesc(type, severity);

  if (!location) {
    document.getElementById('r-location').focus();
    document.getElementById('r-location').style.borderColor = '#E24B4A';
    setTimeout(() => document.getElementById('r-location').style.borderColor = '', 1500);
    return;
  }

  // Geocode from city keyword map
  let pos = { lat: 7.5 + (Math.random() - 0.5) * 4, lng: -1.2 + (Math.random() - 0.5) * 3 };
  const loc = location.toLowerCase();
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (loc.includes(key)) {
      pos = {
        lat: coords.lat + (Math.random() - 0.5) * 0.025,
        lng: coords.lng + (Math.random() - 0.5) * 0.025
      };
      break;
    }
  }

  const newReport = {
    id: nextId++,
    type, location, desc, severity,
    time: 'Just now',
    upvotes: 1,
    lat: pos.lat,
    lng: pos.lng,
  };

  REPORTS.unshift(newReport);
  closeModal();
  renderList();
  updateStats();
  addMarkerForReport(newReport);
  panToReport(newReport);
}

function defaultDesc(type, severity) {
  const d = {
    flooded: { high: 'Severe flooding reported. Road impassable.', medium: 'Flooding reported. Use caution.', low: 'Minor flooding. Passable with care.' },
    risk:    { high: 'High flood risk. Conditions deteriorating.', medium: 'Moderate flood risk after heavy rain.', low: 'Low-level flood risk observed.' },
    traffic: { high: 'Severe gridlock. Major delays expected.', medium: 'Heavy traffic. Expect significant delays.', low: 'Slow-moving traffic. Minor delays.' },
  };
  return d[type][severity];
}

// ── Chat toggle ──
let chatOpen = false;
function toggleChat() {
  chatOpen = !chatOpen;
  const panel = document.getElementById('chat-panel');
  if (chatOpen) {
    panel.classList.add('open');
    panel.style.position = 'relative';
    panel.style.transform = 'none';
  } else {
    panel.style.position = '';
    panel.style.transform = '';
    panel.classList.remove('open');
  }
}

window.addEventListener('DOMContentLoaded', init);
