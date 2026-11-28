import { getState, patchState } from '../core/state.js';
import { wallet, saveState } from '../core/storage.js';

export async function renderWalletApp(container) {
  const state = getState();
  const history = await wallet.history(15); 
  
  const uangTunai = state.stats.uangTunai || 0;
  const uangBank = state.stats.uangBank || 0;

  container.innerHTML = `
    <div class="flex flex-col gap-4 animate-slide-in">
      <div class="grid grid-cols-2 gap-2">
        <div class="bg-gradient-to-br from-stone-800 to-stone-900 p-3 rounded-2xl border border-white/10">
          <span class="text-[9px] text-stone-400 uppercase font-bold">Uang Tunai</span>
          <h3 class="text-lg font-bold text-white mt-1">Rp ${uangTunai.toLocaleString('id-ID')}</h3>
          <button id="btnDepositCash" class="mt-2 w-full py-1 bg-amber-600 hover:bg-amber-500 text-white text-[10px] rounded-lg">Setor ke Bank</button>
        </div>
        <div class="bg-gradient-to-br from-teal-900 to-stone-900 p-3 rounded-2xl border border-teal-500/30">
          <span class="text-[9px] text-teal-200 uppercase font-bold">Saldo Bank (ATM)</span>
          <h3 class="text-lg font-bold text-white mt-1">Rp ${uangBank.toLocaleString('id-ID')}</h3>
          <button id="btnWithdrawBank" class="mt-2 w-full py-1 bg-teal-600 hover:bg-teal-500 text-white text-[10px] rounded-lg">Tarik Tunai</button>
        </div>
      </div>

      <h3 class="text-xs font-bold text-stone-400 uppercase tracking-wider mt-2">Riwayat Transaksi</h3>
      <div class="flex flex-col gap-2">
        ${history.length === 0 ? '<p class="text-xs text-stone-500 text-center">Belum ada transaksi.</p>' : ''}
        ${history.map(tx => {
          const isIncome = tx.type === 'income' || tx.to === 'cash' || tx.to === 'bank';
          return `
            <div class="glass-panel p-2.5 rounded-xl flex items-center justify-between border border-white/5">
              <div>
                <p class="text-xs font-bold text-white">${tx.label}</p>
                <p class="text-[9px] text-stone-400">${tx.ts ? new Date(tx.ts.toDate()).toLocaleString('id-ID') : 'Baru'}</p>
              </div>
              <span class="text-xs font-bold ${tx.type === 'income' ? 'text-emerald-400' : (tx.type === 'expense' ? 'text-rose-400' : 'text-cyan-400')}">
                ${tx.type === 'income' ? '+' : (tx.type === 'expense' ? '-' : '')} Rp ${tx.amount.toLocaleString('id-ID')}
              </span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // LOGIKA
  document.getElementById('btnDepositCash').addEventListener('click', async () => {
    if (uangTunai < 100) return alert('Minimal setor Rp 100');
    try {
      await wallet.transact({ type: 'transfer', amount: 100, from: 'cash', to: 'bank', label: 'Setor Tunai ke Bank' });
      renderWalletApp(container);
    } catch (e) { alert(e); }
  });

  document.getElementById('btnWithdrawBank').addEventListener('click', async () => {
    if (uangBank < 100) return alert('Minimal tarik Rp 100');
    try {
      await wallet.transact({ type: 'transfer', amount: 100, from: 'bank', to: 'cash', label: 'Tarik Tunai dari Bank' });
      renderWalletApp(container);
    } catch (e) { alert(e); }
  });
}
