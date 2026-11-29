import { subscribe } from '../core/state.js';
import { MONTH_NAMES } from '../core/utils.js';
import { AREAS } from '../data/locations.js';

export function initStats() {
  subscribe(state => {
    // ... (kode text nama, uang, waktu tetap sama) ...

    // === BACKGROUND DINAMIS BERDASARKAN RUANGAN ===
    const currentAreaId = state.location.areaId;
    const currentRoomId = state.location.roomId;
    const bgElement = document.getElementById('gameBackground');
    
    const areaData = AREAS[currentAreaId];
    if (areaData && areaData.rooms) {
      const roomData = areaData.rooms.find(r => r.id === currentRoomId);
      if (roomData && roomData.bg) {
        bgElement.style.opacity = '0.5';
        setTimeout(() => {
          bgElement.style.backgroundImage = `url('${roomData.bg}')`;
          bgElement.style.opacity = '1';
        }, 300);
      }
    }

    // Render Rings dengan warna lebih kalem (pastel/muted)
    const container = document.getElementById('statRingsContainer');
    if (container && !container.innerHTML.trim()) {
      container.innerHTML = `
        ${createRing('energi', 'zap', 'amber-400', stats.energi || 0)}
        ${createRing('kesegaran', 'sparkles', 'emerald-400', stats.kesegaran || 0)}
        ${createRing('kebahagiaan', 'smile', 'rose-400', stats.kebahagiaan || 0)}
        <div class="h-8 w-px bg-white/15 mx-0.5"></div>
        ${createRing('fisik', 'activity', 'sky-400', stats.fisik?.level || 1)}
        ${createRing('kecerdasan', 'brain', 'indigo-400', stats.kecerdasan?.level || 1)}
        ${createRing('sosial', 'users', 'teal-400', stats.sosial?.level || 1)}
        ${createRing('pesona', 'sparkles', 'orange-400', stats.pesona?.level || 1)}
      `;
      if (window.lucide) window.lucide.createIcons();
    }
  });
}

function createRing(id, icon, color, val) {
  // (Sama seperti sebelumnya, hanya class color yang berubah)
}
