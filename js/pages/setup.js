import { auth, db } from '../firebase/config.js';
import { doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { defaultState } from '../core/default-state.js';

const form = document.getElementById('setupForm');
const btn = document.getElementById('btnStartGame');
const genderSelect = document.getElementById('setupGender');
const setupImage = document.getElementById('setupImage');

// Ganti gambar saat gender berubah
genderSelect.addEventListener('change', (e) => {
  if (e.target.value === 'Laki-Laki') {
    setupImage.src = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop';
  } else {
    setupImage.src = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop';
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  
  if (!user) {
    alert("Sesi tidak valid. Silakan login ulang.");
    window.location.href = 'index.html';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const newState = structuredClone(defaultState);
    newState.profile = {
      name: document.getElementById('setupName').value || 'Pemain Baru',
      city: document.getElementById('setupCity').value,
      gender: document.getElementById('setupGender').value
    };

    // Simpan ke Firestore
    await setDoc(doc(db, 'users', user.uid), {
      ...newState,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    window.location.href = 'main.html';
  } catch (error) {
    alert("Gagal menyimpan data: " + error.message);
    btn.disabled = false;
    btn.textContent = 'Mulai Petualangan';
  }
});
