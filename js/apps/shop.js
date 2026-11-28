export function renderShopApp(container) {
  const categories = [
    { id: 'makanan', name: 'Sembako', icon: 'utensils' },
    { id: 'dealer_motor', name: 'Dealer Motor', icon: 'bike' },
    { id: 'dealer_mobil', name: 'Dealer Mobil', icon: 'car' },
    { id: 'property_home', name: 'Perumahan', icon: 'home' },
    { id: 'property_luxury', name: 'Properti Mewah', icon: 'building' },
    { id: 'perhiasan', name: 'Perhiasan', icon: 'gem' },
    { id: 'lelang', name: 'Balai Lelang', icon: 'gavel' }
  ];

  container.innerHTML = `
    <div class="grid grid-cols-2 gap-3 animate-slide-in">
      ${categories.map(c => `
        <button class="glass-panel p-4 rounded-2xl flex flex-col items-center text-center gap-2 border border-white/10 hover:border-orange-400/50 transition-all cursor-pointer shop-cat-btn" data-cat="${c.id}">
          <div class="w-10 h-10 rounded-xl bg-orange-950/70 border border-orange-400/40 text-orange-300 flex items-center justify-center">
            <i data-lucide="${c.icon}" class="w-5 h-5"></i>
          </div>
          <span class="font-bold text-xs text-white">${c.name}</span>
        </button>
      `).join('')}
    </div>
  `;
  if (window.lucide) window.lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('.shop-cat-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cat = e.currentTarget.dataset.cat;
      // Fungsi ini nanti akan mengarahkan ke file HTML spesifik jika Anda memisahkannya
      alert(`Membuka halaman katalog: ${cat}. (File HTML belum dibuat)`);
    });
  });
}
