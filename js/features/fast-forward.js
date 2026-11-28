import { patchState, getState } from '../core/state.js';
import { saveState } from '../core/storage.js';
import { MONTH_NAMES } from '../core/utils.js';
import { showToast } from '../core/ui.js';

export function initFastForward() {
  const btn = document.getElementById('btnFastForwardMonth');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const state = getState();
    let nextMonth = state.time.month + 1;
    let nextYear = state.time.year;
    if (nextMonth > 11) { nextMonth = 0; nextYear++; }

    const newTime = { month: nextMonth, year: nextYear, day: 1, hour: state.time.hour };
    
    // 1. Dynamic Market
    const newMarketPrices = { ...state.marketPrices };
    for (const asset in newMarketPrices) {
      const changePercent = (Math.random() * 0.15) - 0.05; 
      newMarketPrices[asset] = Math.round(newMarketPrices[asset] * (1 + changePercent));
    }

    // 2. Penurunan Stat
    const newStats = { ...state.stats };
    newStats.kelaparan = Math.max(0, newStats.kelaparan - 40);
    newStats.kebersihan = Math.max(0, newStats.kebersihan - 30);

    // 3. Cek Deposito Cair
    const newBank = { ...state.bank };
    let totalCair = 0;
    if (newBank.deposits && newBank.deposits.length > 0) {
      newBank.deposits = newBank.deposits.filter(depo => {
        const currentAbsoluteMonth = nextYear * 12 + nextMonth;
        if (currentAbsoluteMonth >= depo.endMonth) {
          totalCair += (depo.amount + (depo.amount * depo.interestRate * depo.durationMonths));
          return false; // Hapus dari list
        }
        return true;
      });
      if (totalCair > 0) {
        newStats.uangBank += totalCair;
        showToast(`Deposito cair! +Rp ${totalCair.toLocaleString('id-ID')}`, "success");
      }
    }

    patchState({ time: newTime, marketPrices: newMarketPrices, stats: newStats, bank: newBank });
    window.__journal?.push({ type: 'time', text: `Waktu berlalu ke ${MONTH_NAMES[nextMonth]} ${nextYear}.` });
    saveState();
  });
}
