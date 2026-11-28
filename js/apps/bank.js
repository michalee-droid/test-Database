import { getState, patchState } from '../core/state.js';
import { saveState } from '../core/storage.js';
import { showToast } from '../core/ui.js';

export function renderBankApp(container) {
  const state = getState();
  const debt = state.bank?.debt || 0;
  const creditScore = state.bank?.creditScore || 80;

  container.innerHTML = `
    <div class="flex flex-col gap-4 animate-slide-in">
      <div class="bg-gradient-to-r from-teal-900/60 to-stone-900/80 p-4 rounded-2xl border border-teal-400/30">
        <h3 class="text-white font-bold text-sm">Bank Solitude</h3>
        <div class="flex justify-between items-end mt-2">
          <div>
            <p class="text-[10px] text-stone-400 uppercase">Skor Kredit</p>
            <p class="${creditScore > 70 ? 'text-emerald-400' : 'text-rose-400'} font-bold text-xl">${creditScore}/100</p>
          </div>
          <div class="text-right">
            <p class="text-[10px] text-stone-400 uppercase">Sisa Pinjaman</p>
            <p class="text-rose-400 font-bold text-sm">Rp ${debt.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <button id="btnLoan" class="glass-panel p-4 rounded-xl flex flex-col items-center gap-2 border border-white/10 hover:border-teal-400/50 transition-all cursor-pointer">
          <i data-lucide="hand-coins" class="w-6 h-6 text-teal-400"></i>
          <span class="text-xs font-bold text-white text-center">Pinjam Uang</span>
          <span class="text-[9px] text-stone-400 text-center">Bunga 10%</span>
        </button>
        <button id="btnDeposit" class="glass-panel p-4 rounded-xl flex flex-col items-center gap-2 border border-white/10 hover:border-teal-400/50 transition-all cursor-pointer">
          <i data-lucide="piggy-bank" class="w-6 h-6 text-teal-400"></i>
          <span class="text-xs font-bold text-white text-center">Deposito</span>
          <span class="text-[9px] text-stone-400 text-center">Bunga 5%</span>
        </button>
      </div>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons({ nodes: [container] });

  document.getElementById('btnLoan').addEventListener('click', () => {
    if (debt > 0) return showToast("Lunasi pinjaman sebelumnya terlebih dahulu!", "error");
    const amount = 1000;
    
    patchState({ 
      stats: { ...state.stats, uang: state.stats.uang + amount },
      bank: { ...state.bank, debt: amount * 1.1 } // Bunga 10%
    });
    saveState();
    showToast(`Berhasil meminjam Rp ${amount}`, "success");
    renderBankApp(container);
  });

  document.getElementById('btnDeposit').addEventListener('click', () => {
    if (state.stats.uang < 500) return showToast("Minimal deposit Rp 500", "error");
    // Simulasi sederhana: Deposito langsung cair dengan bunga
    const amount = 500;
    const returnAmount = amount * 1.05;
    
    patchState({ 
      stats: { ...state.stats, uang: state.stats.uang - amount + returnAmount }
    });
    saveState();
    showToast(`Deposito cair! Untung Rp ${returnAmount - amount}`, "success");
    renderBankApp(container);
  });
}
