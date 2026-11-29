import { auth } from '../firebase/config.js';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

let isRegister = false;

const form = document.getElementById('authForm');
const btnSubmit = document.getElementById('btnSubmitAuth');
const btnToggle = document.getElementById('btnToggleAuth');
const registerFields = document.getElementById('registerFields'); // Kita sembunyikan ini di HTML

// Sembunyikan field nama/kota/gender dari form login lama
if(registerFields) registerFields.style.display = 'none';

onAuthStateChanged(auth, (user) => {
  if (user) {
    // Jika sudah login, langsung ke main
    window.location.href = 'main.html';
  }
});

btnToggle.addEventListener('click', () => {
  isRegister = !isRegister;
  if (isRegister) {
    btnSubmit.textContent = 'Daftar Akun';
    btnToggle.innerHTML = 'Sudah punya akun? <span class="font-bold underline text-amber-200">Masuk di sini</span>';
  } else {
    btnSubmit.textContent = 'Masuk';
    btnToggle.innerHTML = 'Belum punya akun? <span class="font-bold underline text-amber-200">Daftar sekarang</span>';
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value;
  const password = document.getElementById('authPassword').value;
  
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Memproses...';

  try {
    if (isRegister) {
      // Daftar
      await createUserWithEmailAndPassword(auth, email, password);
      // Setelah daftar, arahkan ke Setup Karakter
      window.location.href = 'setup.html';
    } else {
      // Login
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = 'main.html';
    }
  } catch (error) {
    alert("Error: " + error.message);
    btnSubmit.disabled = false;
    btnSubmit.textContent = isRegister ? 'Daftar Akun' : 'Masuk';
  }
});
