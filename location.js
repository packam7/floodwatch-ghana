// location.js — user geolocation, nearby reports, auto-highlight
let userMarker = null;
let userLat = null;
let userLng = null;

function initLocation() {
  if (!navigator.geolocation) return;
  const btn = document.getElementById('locate-btn');
  if (btn) btn.style.display = 'flex';
}

function locateMe() {
  const btn = document.getElementById('locate-btn');
  if (btn) { btn.classList.add('locating'); btn.title = 'Locating...'; }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLat = pos.coords.latitude;
      userLng = pos.coords.longitude;

      if (btn) { btn.classList.remove('locating'); btn.title = 'My location'; btn.classList.add('located'); }

      // Place user marker
      if (userMarker) userMarker.remove();
      const userIcon = L.divIcon({
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        html: `<div style="
          width:16px;height:16px;border-radius:50%;
          background:#1D9E75;border:3px solid white;
          box-shadow:0 0 0 3px rgba(29,158,117,0.3), 0 2px 8px rgba(0,0,0,0.2);
        "></div>`,
      });
      userMarker = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup('<div style="padding:8px 10px;font-size:13px;font-weight:600;">📍 You are here</div>');

      map.flyTo([userLat, userLng], 13, { animate: true, duration: 1 });
      showNearbyReports();
    },
    (err) => {
      if (btn) { btn.classList.remove('locating'); }
      showLocationError(err);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function showNearbyReports() {
  if (userLat === null) return;

  const RADIUS_KM = 10;
  const nearby = REPORTS
    .map(r => ({ ...r, distKm: haversineKm(userLat, userLng, r.lat, r.lng) }))
    .filter(r => r.distKm <= RADIUS_KM)
    .sort((a, b) => a.distKm - b.distKm);

  const panel = document.getElementById('nearby-panel');
  const list  = document.getElementById('nearby-list');
  const count = document.getElementById('nearby-count');

  if (!nearby.length) {
    if (panel) panel.style.display = 'none';
    return;
  }

  if (count) count.textContent = nearby.length;
  if (list) {
    list.innerHTML = nearby.slice(0, 4).map(r => {
      const c = TYPE_COLORS[r.type];
      const distText = r.distKm < 1
        ? `${Math.round(r.distKm * 1000)}m away`
        : `${r.distKm.toFixed(1)}km away`;
      return `
        <div class="nearby-item" onclick="selectReportById(${r.id})" style="border-left:3px solid ${c.fill};">
          <div style="font-size:10px;font-weight:700;color:${c.textColor};letter-spacing:0.05em;">${TYPE_LABELS[r.type]}</div>
          <div style="font-size:12px;font-weight:600;color:#111;margin:1px 0;">${r.location}</div>
          <div style="font-size:11px;color:#888;">${distText}</div>
        </div>`;
    }).join('');
  }
  if (panel) panel.style.display = 'block';
}

function showLocationError(err) {
  const msgs = {
    1: 'Location access denied. Please allow location in your browser settings.',
    2: 'Location unavailable. Check your GPS or network.',
    3: 'Location request timed out. Try again.',
  };
  alert(msgs[err.code] || 'Could not get your location.');
}

window.addEventListener('DOMContentLoaded', initLocation);
