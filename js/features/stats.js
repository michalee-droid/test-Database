import { subscribe } from '../core/state.js';
import { MONTH_NAMES } from '../core/utils.js';
import { AREAS } from '../data/locations.js';

export function initStats() {
  subscribe(state => {
    // PERBAIKAN: Pastikan 'stats' dideklarasikan di paling atas
    const stats = state.stats || {}; 
    const profile = state.profile || {};
    const time = state.time || { month: 0, year: 2026, day: 1, hour: 6 };
    const weather = state.weather || { temp: 28, condition: 'Cerah' };
    
    // 1. SINKRONISASI NAMA & PROFIL
    const elName = document.getElementById('charNameDisplay');
    const elMeta = document.getElementById('charMetaDisplay');
    if (elName) elName.textContent = profile.name || 'Pemain';
    if (elMeta) elMeta.textContent = `${profile.gender || 'Laki-Laki'} • ${profile.city || 'Jakarta'}`;
    
    // 2. TAMPILAN UANG & WAKTU
    const uang = stats.uangTunai !== undefined ? stats.uangTunai : 0;
    const elUang = document.getElementById('statUangVal');
    if (elUang) elUang.textContent = `Rp ${uang.toLocaleString('id-ID')}`;
    
    const hari = time.day || 1;
    const bulan = MONTH_NAMES[time.month] || 'Jan';
    const tahun = time.year || 2026;
    const jam = (time.hour || 0).toString().padStart(2, '0');
    const elWaktu = document.getElementById('simTimeDisplay');
    if (elWaktu) elWaktu.textContent = `${hari} ${bulan} ${tahun} - ${jam}:00`;

    const elCuaca = document.getElementById('weatherBadgeText');
    if (elCuaca) elCuaca.textContent = `${weather.temp}°C ${weather.condition}`;
    
    const elLokasi = document.getElementById('currentLocNameText');
    if (elLokasi) elLokasi.textContent = state.location?.label || 'Lokasi';

    // 3. BACKGROUND DINAMIS BERDASARKAN RUANGAN
    const currentAreaId = state.location?.areaId;
    const currentRoomId = state.location?.roomId;
    const bgElement = document.getElementById('gameBackground');
    
    if (bgElement && currentAreaId && currentRoomId) {
      const areaData = AREAS[currentAreaId];
      if (areaData && areaData.rooms) {
        // Cari data ruangan yang cocok
        const roomData = areaData.rooms.find(r => r.id === currentRoomId || r.name === currentRoomId);
        
        if (roomData && roomData.bg) {
          // Efek transisi halus
          bgElement.style.opacity = '0.3';
          setTimeout(() => {
            bgElement.style.backgroundImage = `url('${roomData.bg}')`;
            bgElement.style.opacity = '1';
          }, 200);
        }
      }
    }

    // 4. RENDER STAT RINGS (Hanya jika belum dirender)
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
  const isLevel = ['fisik', 'kecerdasan', 'sosial', 'pesona'].includes(id);
  const dash = isLevel ? Math.min(100, val * 10) : val; 
  return `
    <div class="stat-ring-container flex flex-col items-center gap-1 cursor-pointer group" title="${id}">
      <div class="relative w-10 h-10 flex items-center justify-center">
        <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <path class="text-black/40" stroke-width="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path class="text-${color} transition-all duration-500" stroke-dasharray="${dash}, 100" stroke-width="3.5" stroke-linecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
        </svg>
        <div class="absolute inset-0 flex items-center justify-center text-${color} group-hover:scale-110 transition-transform">
          <i data-lucide="${icon}" class="w-4 h-4"></i>
        </div>
      </div>
      <span class="text-[9px] font-bold text-${color}">${isLevel ? 'Lv.' + val : val}</span>
    </div>
  `;
}
