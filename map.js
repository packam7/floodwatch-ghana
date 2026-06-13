// map.js — Leaflet map initialization and marker management
let map;
let markersLayer = {};
let leafletMarkers = {};

function initMap() {
  map = L.map('map', {
    center: [7.9528, -1.0307],
    zoom: 7,
    zoomControl: true,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19,
  }).addTo(map);

  renderMapMarkers();
}

function getMarkerIcon(type, severity) {
  const c = TYPE_COLORS[type];
  const size = severity === 'high' ? 22 : severity === 'medium' ? 16 : 12;
  const pulse = severity === 'high' ? `
    <div style="
      position:absolute; top:50%; left:50%;
      transform:translate(-50%,-50%);
      width:${size * 2.4}px; height:${size * 2.4}px;
      border-radius:50%;
      background:${c.fill};
      opacity:0.2;
      animation:markerPulse 2s infinite;
    "></div>` : '';

  return L.divIcon({
    className: '',
    iconSize: [size * 2.5, size * 2.5],
    iconAnchor: [size * 1.25, size * 1.25],
    html: `
      <div style="position:relative;width:${size * 2.5}px;height:${size * 2.5}px;display:flex;align-items:center;justify-content:center;">
        ${pulse}
        <div style="
          width:${size}px; height:${size}px; border-radius:50%;
          background:${c.fill}; border:2.5px solid white;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          position:relative; z-index:1;
        "></div>
      </div>
    `,
  });
}

function renderMapMarkers() {
  // Clear existing
  Object.values(leafletMarkers).forEach(m => m.remove());
  leafletMarkers = {};

  const visible = currentFilter === 'all' ? REPORTS : REPORTS.filter(r => r.type === currentFilter);

  visible.forEach(r => {
    const icon = getMarkerIcon(r.type, r.severity);
    const marker = L.marker([r.lat, r.lng], { icon })
      .addTo(map)
      .bindPopup(buildPopupHTML(r), {
        className: 'fw-popup',
        maxWidth: 240,
        minWidth: 220,
      });

    marker.on('popupopen', () => {
      // wire upvote inside popup
      setTimeout(() => {
        const btn = document.getElementById(`popup-upvote-${r.id}`);
        if (btn) btn.addEventListener('click', () => upvoteReport(r.id));
      }, 50);
    });

    marker.on('click', () => {
      selectReportById(r.id);
    });

    leafletMarkers[r.id] = marker;
  });
}

function buildPopupHTML(r) {
  const c = TYPE_COLORS[r.type];
  const sevClass = r.severity === 'high' ? 'high' : r.severity === 'medium' ? 'medium' : 'low';
  const confirmed = upvotedIds.has(r.id);
  return `
    <div class="popup-inner">
      <div class="popup-type" style="color:${c.textColor}">${TYPE_LABELS[r.type]}</div>
      <div class="popup-title">${r.location}</div>
      <div class="popup-desc">${r.desc}</div>
      <div class="popup-meta">
        <span class="popup-time">${r.time}</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="sev-pill ${sevClass}">${r.severity}</span>
          <button id="popup-upvote-${r.id}" class="popup-upvote ${confirmed ? 'confirmed' : ''}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            ${r.upvotes}
          </button>
        </div>
      </div>
    </div>
  `;
}

function panToReport(r) {
  map.flyTo([r.lat, r.lng], 13, { animate: true, duration: 0.8 });
  setTimeout(() => {
    if (leafletMarkers[r.id]) leafletMarkers[r.id].openPopup();
  }, 900);
}

function addMarkerForReport(r) {
  const icon = getMarkerIcon(r.type, r.severity);
  const marker = L.marker([r.lat, r.lng], { icon })
    .addTo(map)
    .bindPopup(buildPopupHTML(r), { className: 'fw-popup', maxWidth: 240, minWidth: 220 });
  marker.on('click', () => selectReportById(r.id));
  leafletMarkers[r.id] = marker;
}
