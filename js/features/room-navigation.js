import { getState, patchState } from '../core/state.js';
import { saveState } from '../core/storage.js';
import { AREAS } from '../data/locations.js';
import { showToast } from '../core/ui.js';
import { openLookAround } from './look-around.js';

export function initRoomNavigation() {
  const btn = document.getElementById('btnOpenRoomMenu');
  if (!btn) return;

  const modalHTML = `
    <div id="roomMenuModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-all duration-300" style="opacity: 0; pointer-events: none;">
      <div class="glass-modal-transparent rounded-3xl p-5 max-w-md w-full flex flex-col transform scale-95 transition-all duration-300 border border-white/20 relative">
        <div class="flex items-center justify-between pb-3 border-b border-white/15 mb-4">
          <h3 class="font-serif text-lg font-bold text-white">Pindah Ruangan</h3>
          <button id="btnCloseRoomMenu" class="text-stone-300 hover:text-white">✕</button>
        </div>
        <div id="roomsGrid" class="grid grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1"></div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('roomMenuModal');
  const roomsGrid = document.getElementById('roomsGrid');
  const transitionOverlay = document.getElementById('transitionOverlay');

  btn.addEventListener('click', () => {
    const state = getState();
    const currentArea = AREAS[state.location.areaId];

    if (!currentArea || !currentArea.rooms) {
      return showToast("Data ruangan tidak ditemukan.", "error");
    }

    // Render ruangan dengan gambar kecil (setengah ukuran)
    roomsGrid.innerHTML = currentArea.rooms.map(room => `
      <div class="relative group cursor-pointer room-card overflow-hidden rounded-xl border border-white/10 hover:border-amber-400 transition-all">
        <!-- Gambar Background -->
        <div class="h-20 w-full bg-stone-800 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" style="background-image: url('${room.bg}')"></div>
        <!-- Overlay nama & tombol kamera -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-2">
          <span class="font-bold text-xs text-white text-center mb-1">${room.name}</span>
          <button class="w-full py-1 bg-white/20 hover:bg-white/40 rounded text-[10px] text-white flex items-center justify-center gap-1 look-btn" data-room-id="${room.id}">
            <i data-lucide="camera" class="w-3 h-3"></i> Lihat
          </button>
        </div>
        <!-- Area klik untuk pindah -->
        <div class="absolute inset-0 z-10 move-btn" data-room-id="${room.id}" data-room-name="${room.name}"></div>
      </div>
    `).join('');

    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    modal.querySelector('.glass-modal-transparent').style.transform = 'scale(1)';
    if (window.lucide) window.lucide.createIcons({ nodes: [roomsGrid] });

    // Event Listener Pindah Ruangan
    document.querySelectorAll('.move-btn').forEach(el => {
      el.addEventListener('click', (e) => {
        const roomId = e.currentTarget.dataset.roomId;
        const roomName = e.currentTarget.dataset.roomName;
        
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
        
        // Animasi Transisi (Overlay Gelap)
        transitionOverlay.style.opacity = '1';
        transitionOverlay.style.pointerEvents = 'auto';
        
        setTimeout(() => {
          const newLoc = { 
            areaId: state.location.areaId, 
            roomId: roomId, 
            label: `${currentArea.name} • ${roomName}` 
          };
          patchState({ location: newLoc });
          saveState(true);
          
          transitionOverlay.style.opacity = '0';
          transitionOverlay.style.pointerEvents = 'none';
        }, 1000); // 1 detik loading
      });
    });

    // Event Listener Tombol Kamera (Lihat Sekeliling)
    document.querySelectorAll('.look-btn').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation(); // Cegah pindah ruangan
        const roomId = e.currentTarget.dataset.roomId;
        const roomData = currentArea.rooms.find(r => r.id === roomId);
        openLookAround(roomData.gallery);
      });
    });
  });

  document.getElementById('btnCloseRoomMenu').addEventListener('click', () => {
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    modal.querySelector('.glass-modal-transparent').style.transform = 'scale(0.95)';
  });
}
