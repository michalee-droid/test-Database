import { getState } from '../core/state.js';
import { AREAS } from '../data/locations.js';

export function initLookAround() {
  const btn = document.getElementById('btnLookAround');
  if (!btn) return;

  // Buat modal secara dinamis
  const modalHTML = `
    <div id="lookAroundModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md transition-all duration-300" style="opacity: 0; pointer-events: none;">
      <div class="w-full max-w-5xl h-[80vh] bg-stone-900 rounded-3xl overflow-hidden relative flex flex-col border border-white/20 transform scale-95 transition-all duration-300">
        
        <!-- Header Modal -->
        <div class="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-20 flex justify-between items-center">
          <div>
            <h3 id="lookAroundTitle" class="text-white font-bold text-lg font-serif">Area</h3>
            <p class="text-xs text-stone-300">Potret suasana sekitar</p>
          </div>
          <button id="btnCloseLookAround" class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-all">✕</button>
        </div>

        <!-- Grid Galeri -->
        <div id="lookAroundGrid" class="flex-1 overflow-y-auto p-4 pt-20 grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Diisi oleh JS -->
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('lookAroundModal');
  const modalContent = modal.querySelector('.bg-stone-900');
  const grid = document.getElementById('lookAroundGrid');
  const title = document.getElementById('lookAroundTitle');

  btn.addEventListener('click', () => {
    const state = getState();
    const area = AREAS[state.location.areaId];

    if (!area) return;

    title.textContent = area.name;
    grid.innerHTML = '';

    // Tampilkan Gambar
    if (area.gallery && area.gallery.length > 0) {
      area.gallery.forEach(imgUrl => {
        const imgContainer = document.createElement('div');
        // Kombinasi kelas untuk orientasi portrait dan landscape
        imgContainer.className = 'relative rounded-2xl overflow-hidden group border border-white/10 shadow-lg h-64 md:h-80';
        imgContainer.innerHTML = `
          <img src="${imgUrl}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="View">
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
            <span class="text-xs text-white font-bold tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity">Pemandangan Area</span>
          </div>
        `;
        grid.appendChild(imgContainer);
      });
    } else {
      grid.innerHTML = `<p class="text-stone-400 col-span-full text-center py-20 italic">Belum ada foto untuk area ini.</p>`;
    }

    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    modalContent.style.transform = 'scale(1)';
  });

  document.getElementById('btnCloseLookAround').addEventListener('click', () => {
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    modalContent.style.transform = 'scale(0.95)';
  });
}
