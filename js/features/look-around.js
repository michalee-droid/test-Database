export function initLookAround() {
  // Fungsi pembuka ditaruh di sini, tapi dipanggil dari room-navigation
}

export function openLookAround(images) {
  const modal = document.getElementById('lookAroundModal');
  const container = document.getElementById('lookAroundContainer');
  const closeBtn = document.getElementById('btnCloseLookAround');

  if (!images || images.length === 0) {
    alert("Belum ada foto untuk ruangan ini.");
    return;
  }

  container.innerHTML = images.map(img => `
    <div class="snap-center shrink-0 w-[85vw] md:w-[400px] h-full rounded-2xl overflow-hidden relative border border-white/20 shadow-2xl">
      <img src="${img}" class="w-full h-full object-cover">
    </div>
  `).join('');

  modal.style.opacity = '1';
  modal.style.pointerEvents = 'auto';

  // Reset posisi scroll ke tengah saat dibuka
  setTimeout(() => {
    container.scrollLeft = 0;
  }, 50);

  closeBtn.onclick = () => {
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
  };
}
