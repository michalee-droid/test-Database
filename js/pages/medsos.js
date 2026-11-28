import { getState, patchState } from '../core/state.js';
import { bootstrapState, saveState } from '../core/storage.js';
import { showToast } from '../core/ui.js';

function initMedsos() {
  const state = getState();
  
  // Pastikan state.social ada sebelum updateUI
  if (!state.social) {
    console.warn("Data social tidak ditemukan, menggunakan fallback.");
    patchState({ social: { followers: 0, superfans: 0, trustScore: 50, platform: 'TubeStream', level: 'Solo Hustler' } });
  }

  updateUI(getState());

  // 1. Logika Upload Konten
  document.getElementById('btnUpload').addEventListener('click', () => {
    const platform = document.getElementById('inputPlatform').value;
    const niche = document.getElementById('inputNiche').value;
    const packaging = document.getElementById('inputPackaging').value;
    const budget = parseInt(document.getElementById('inputBudget').value) || 0;

    const currentState = getState();
    if (currentState.stats.uang < budget) return showToast('Uang tidak cukup untuk produksi!', 'error');
    if (currentState.stats.energi < 20) return showToast('Energi tidak cukup untuk syuting!', 'error');

    // --- SIMULASI ALGORITMA ---
    let baseViews = (currentState.social?.followers || 0) * 0.1;
    let qualityMultiplier = 1 + (budget / 1000); 

    let trustChange = 0;
    let viewMultiplier = 1;
    if (packaging === 'Clickbait') { viewMultiplier = 2.5; trustChange = -5; }
    if (packaging === 'Edukasi') { viewMultiplier = 1.2; trustChange = +2; }

    let totalViews = Math.floor((baseViews + 50) * qualityMultiplier * viewMultiplier);
    let followerGain = Math.floor(totalViews * 0.05);
    let incomeIDR = Math.floor((totalViews / 1000) * 22); 

    const newSocial = { ...(currentState.social || {}) };
    newSocial.followers = (newSocial.followers || 0) + followerGain;
    newSocial.trustScore = Math.max(0, Math.min(100, (newSocial.trustScore || 50) + trustChange));
    
    // Cek Naik Level Influencer
    if (newSocial.followers >= 10000 && newSocial.level === 'Solo Hustler') newSocial.level = 'Niche Authority';
    if (newSocial.followers >= 250000 && newSocial.level === 'Niche Authority') newSocial.level = 'Media Company';

    patchState({
      social: newSocial,
      stats: { 
        ...currentState.stats, 
        uang: currentState.stats.uang - budget + incomeIDR,
        energi: currentState.stats.energi - 20 
      }
    });
    saveState();
    updateUI(getState());
    
    document.getElementById('uiIncome').textContent = incomeIDR.toLocaleString('id-ID');
    addLog(`Upload ${platform} (${niche}): ${totalViews.toLocaleString()} views. +Rp ${incomeIDR.toLocaleString()}`);
    showToast(`Konten Viral! +${followerGain} Followers`, 'success');
  });

  // 2. Logika Aksi Komunitas
  document.querySelectorAll('.community-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.currentTarget.dataset.action;
      const currentState = getState();
      const newSocial = { ...(currentState.social || {}) };
      let newUang = currentState.stats.uang;

      if (action === 'qa') {
        newSocial.superfans = (newSocial.superfans || 0) + (Math.floor((newSocial.followers || 0) * 0.01) || 5);
        addLog(`Sesi Q&A selesai. Superfans bertambah!`);
      } else if (action === 'bts') {
        newSocial.trustScore = Math.min(100, (newSocial.trustScore || 50) + 5);
        addLog(`Konten BTS diunggah. Trust Score naik.`);
      } else if (action === 'giveaway') {
        if (newUang < 500) return showToast('Butuh Rp 500 untuk Giveaway', 'error');
        newUang -= 500;
        newSocial.followers = (newSocial.followers || 0) + 1000;
        addLog(`Giveaway selesai. +1000 Followers.`);
      }

      patchState({ social: newSocial, stats: { ...currentState.stats, uang: newUang } });
      saveState();
      updateUI(getState());
      showToast('Aksi berhasil!', 'success');
    });
  });
}

function updateUI(state) {
  // PERBAIKAN: Tambahkan nilai default (0) jika data masih undefined
  const social = state.social || {};
  
  const elFollowers = document.getElementById('uiFollowers');
  const elSuperfans = document.getElementById('uiSuperfans');
  const elTrust = document.getElementById('uiTrust');

  if (elFollowers) elFollowers.textContent = (social.followers || 0).toLocaleString();
  if (elSuperfans) elSuperfans.textContent = (social.superfans || 0).toLocaleString();
  if (elTrust) elTrust.textContent = `${social.trustScore || 50}%`;
}

function addLog(text) {
  const logBox = document.getElementById('medsosLog');
  if (!logBox) return;
  if (logBox.innerHTML.includes('Belum ada aktivitas')) logBox.innerHTML = '';
  logBox.innerHTML = `<div class="text-xs text-stone-300 border-b border-white/5 py-1.5 animate-slide-in">${text}</div>` + logBox.innerHTML;
}

// Pastikan state sudah dimuat sebelum inisialisasi
bootstrapState().then(() => {
  initMedsos();
  if (window.lucide) window.lucide.createIcons();
}).catch(err => {
  console.error("Gagal memuat state medsos", err);
});
