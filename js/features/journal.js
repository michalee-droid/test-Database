import { journal } from '../core/storage.js';

export function initJournal() {
  const modal = document.getElementById('journalModal');
  const content = modal?.querySelector('.glass-modal-transparent');
  const btnOpen = document.getElementById('btnOpenLog');
  const btnClose = document.getElementById('btnCloseLog');
  const stack = document.getElementById('journalStack');
  const clearBtn = document.getElementById('btnClearLogs');

  // Buka Modal
  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      modal.classList.remove('opacity-0', 'pointer-events-none');
      modal.classList.add('opacity-100', 'pointer-events-auto');
      if (content) content.classList.replace('scale-95', 'scale-100');
    });
  }

  // Tutup Modal
  if (btnClose && modal) {
    btnClose.addEventListener('click', () => {
      modal.classList.add('opacity-0', 'pointer-events-none');
      modal.classList.remove('opacity-100', 'pointer-events-auto');
      if (content) content.classList.replace('scale-100', 'scale-95');
    });
  }

  function renderEntry(entry, prepend = true) {
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'journal-entry glass-panel px-3 py-2 rounded-xl text-[11px] text-stone-100 flex items-start gap-2 animate-slide-in';
    el.innerHTML = `
      <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300 mt-0.5 shrink-0"></i>
      <div class="flex-1">
        <p>${entry.text}</p>
        <span class="text-[9px] text-stone-400">${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `;
    if (prepend) stack.prepend(el);
    else stack.append(el);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
  }

  // Load awal
  journal.recent(20).then(entries => {
    if (!stack) return;
    stack.innerHTML = '';
    entries.reverse().forEach(e => renderEntry(e, false));
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (!confirm('Hapus semua catatan jurnal?')) return;
      await journal.clear();
      if (stack) stack.innerHTML = '';
    });
  }

  window.__journal = {
    push: async (entry) => {
      const saved = await journal.add(entry);
      renderEntry({ ...entry, id: saved?.id });
    }
  };
}
