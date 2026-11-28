import { getState, patchState } from '../core/state.js';
import { saveState } from '../core/storage.js';
import { AREAS } from '../data/locations.js';
import { showToast } from '../core/ui.js';

export function initRoomNavigation() {
  const btn = document.getElementById('btnOpenRoomMenu');
  if (!btn) return;

  // Buat Modal Navigasi secara dinamis
  const modalHTML = `
    <div id="roomMenuModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-all duration-300" style="opacity: 0; pointer-events: none;">
      <div class="glass-modal-transparent rounded-3xl p-5 max-w-md w-full flex flex-col transform scale-95 transition-all duration-300 border border-white/20 relative">
        <div class="flex items-center justify-between pb-3 border-b border-white/15 mb-4">
          <h3 class="font-serif text-lg font-bold text-white">Pindah Ruangan</h3>
          <button id="btnCloseRoomMenu" class="text-stone-300 hover:text-white">✕</button>
        </div>
        <div id="roomsGrid" class="grid grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto"></div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('roomMenuModal');
  const roomsGrid = document.getElementById('roomsGrid');

  btn.addEventListener('click', () => {
    const state = getState();
    const currentAreaId = state.location.areaId;
    const areaData = AREAS[currentAreaId];

    if (!areaData || !areaData.rooms) {
      return showToast("Data ruangan tidak ditemukan untuk area ini.", "error");
    }

    roomsGrid.innerHTML = areaData.rooms.map(room => `
      <button class="glass-panel p-3 rounded-xl border border-white/10 hover:border-amber-400 transition-all text-left room-btn" data-room="${room}">
        <span class="font-bold text-xs text-white block">${room}</span>
      </button>
    `).join('');

    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    modal.querySelector('.glass-modal-transparent').style.transform = 'scale(1)';

    document.querySelectorAll('.room-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const newRoom = e.currentTarget.dataset.room;
        const newLoc = { areaId: currentAreaId, roomId: newRoom, label: `${areaData.name} • ${newRoom}` };
        
        patchState({ location: newLoc });
        saveState(true);
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
        modal.querySelector('.glass-modal-transparent').style.transform = 'scale(0.95)';
        showToast(`Pindah ke ${newRoom}`, "success");
      });
    });
  });

  document.getElementById('btnCloseRoomMenu').addEventListener('click', () => {
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    modal.querySelector('.glass-modal-transparent').style.transform = 'scale(0.95)';
  });
}
