import { getState } from '../core/state.js';
import { processBankAction } from '../firebase/firestore.js';
import { getUid, saveState, flushSave } from '../core/storage.js';
import { showToast } from '../core/ui.js';

export async function renderBankApp(container) {
  const state = getState();
  const bank = state.bank || { debt: 0, creditScore: 500, deposits: [] };
  const uangBank = state.stats.uangBank || 0;

  container.innerHTML = `
    <div class="flex flex-col gap-4 animate-slide-in">
      <div class="bg-gradient-to-r from-teal-900/60 to-stone-900/80 p-4 rounded-2xl border border-teal-400/30">
        <h3 class="text-white font-bold text-sm">Bank Solitude</h3>
        <div class="flex justify-between items-end mt-2 border-b border-white/10 pb-2">
          <div>
            <p class="text-[10px] text-stone-400 uppercase">Saldo Rekening</p>
            <p class="text-emerald-400 font-bold text-lg">Rp ${uangBank.toLocaleString('id-ID')}</p>
          </div>
          <div class="text-right">
            <p class="text-[10px] text-stone-400 uppercase">Skor Kredit</p>
            <p class="${bank.creditScore > 600 ? 'text-emerald-400' : 'text-amber-400'} font-bold text-sm">${bank.creditScore} / 850</p>
          </div>
        </div>
        <div class="mt-2">
           <p class="text-[10px] text-stone-400 uppercase">Sisa Pinjaman</p>
           <p class="text-rose-400 font-bold text-sm">Rp ${bank.debt.toLocaleString('id-ID')}</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <button id="btnLoan" class="glass-panel p-3 rounded-xl flex flex-col items-center gap-1 border border-white/10 hover:border-teal-400/50">
          <i data-lucide="hand-coins" class="w-5 h-5 text-teal-400"></i>
          <span class="text-xs font-bold text-white">Pinjam</span>
        </button>
        <button id="btnRepay" class="glass-panel p-3 rounded-xl flex flex-col items-center gap-1 border border-white/10 hover:border-teal-400/50 ${bank.debt <= 0 ? 'opacity-50' : ''}">
          <i data-lucide="receipt" class="w-5 h-5 text-rose-400"></i>
          <span class="text-xs font-bold text-white">Bayar</span>
        </button>
      </div>

      <div class="glass-panel p-4 rounded-2xl border border-white/10 mt-2">
         <h4 class="text-xs font-bold text-white mb-2">Deposito Berjangka</h4>
         <div class="flex gap-2 mb-3">
            <input type="number" id="inputDepoAmt" placeholder="Nominal (Rp)" class="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white">
            <select id="inputDepoMonths" class="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white">
              <option value="1">1 Bulan</option>
              <option value="3">3 Bulan</option>
              <option value="6">6 Bulan</option>
            </select>
         </div>
         <button id="btnDepoCreate" class="w-full py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-lg">Buat Deposito (Bunga 5%/bln)</button>
         
         ${bank.deposits.length > 0 ? `
            <div class="mt-3 flex flex-col gap-2 border-t border-white/10 pt-2">
               ${bank.deposits.map(d => `
                 <div class="text-[10px] bg-black/30 p-2 rounded-lg flex justify-between">
                    <span class="text-stone-300">Rp ${d.amount.toLocaleString()}</span>
                    <span class="text-amber-300">Cair pd bulan ke-${d.endMonth}</span>
                 </div>
               `).join('')}
            </div>
         ` : ''}
      </div>
    </div>
  `;
  if (window.lucide) window.lucide.createIcons({ nodes: [container] });

  // LOGIKA TOMBOL
  document.getElementById('btnLoan').addEventListener('click', async () => {
    if (bank.debt > 0) return showToast("Lunasi pinjaman sebelumnya!", "error");
    try {
      await processBankAction(getUid(), 'loan', { amount: 1000 });
      await flushSave();
      showToast("Pinjaman Rp 1.000 dicairkan ke rekening.", "success");
      // Refresh state by reloading page is easiest, or re-fetch. 
      // For simplicity in this UI context:
      window.location.reload(); 
    } catch (e) { showToast(e, 'error'); }
  });

  document.getElementById('btnRepay').addEventListener('click', async () => {
    if (bank.debt <= 0) return;
    const repayAmt = Math.min(uangBank, bank.debt);
    if (repayAmt <= 0) return showToast("Saldo Bank kosong!", "error");
    try {
      await processBankAction(getUid(), 'repay', { amount: repayAmt });
      await flushSave();
      showToast("Pembayaran berhasil!", "success");
      window.location.reload();
    } catch (e) { showToast(e, 'error'); }
  });

  document.getElementById('btnDepoCreate').addEventListener('click', async () => {
    const amt = parseInt(document.getElementById('inputDepoAmt').value);
    const months = parseInt(document.getElementById('inputDepoMonths').value);
    if (!amt || amt < 500) return showToast("Minimal deposito Rp 500", "error");
    try {
      await processBankAction(getUid(), 'deposit_create', { 
        amount: amt, months: months, currentMonth: state.time.month + (state.time.year * 12) 
      });
      await flushSave();
      showToast("Deposito berhasil dibuat!", "success");
      window.location.reload();
    } catch (e) { showToast(e, 'error'); }
  });
}
