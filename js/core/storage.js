import { ensureAuth } from '../firebase/auth.js';
import {
  fetchUserState, pushUserState,
  addJournalEntry, fetchRecentJournal, clearJournal, 
  addWalletTransaction, fetchTransactions 
} from '../firebase/firestore.js';
import { setState, getState } from './state.js';
import { defaultState } from './default-state.js'; // IMPORT INI

let currentUid = null;
let saveTimer = null;

export async function bootstrapState() {
  try {
    const user = await ensureAuth();
    currentUid = user.uid;
    const remote = await fetchUserState(currentUid);
    
    // PERBAIKAN: Deep Merge state (Jika akun lama tidak punya 'social', ambil dari defaultState)
    const mergedState = {
      ...structuredClone(defaultState), // Mulai dari default
      ...remote,                        // Timpa dengan data dari Firebase
      stats: { ...defaultState.stats, ...(remote.stats || {}) },
      social: { ...defaultState.social, ...(remote.social || {}) }, // Amankan Social
      bank: { ...defaultState.bank, ...(remote.bank || {}) },       // Amankan Bank
    };

    setState(mergedState);
    return mergedState;
  } catch (error) {
    console.warn("Gagal memuat server, menggunakan state lokal default.", error);
    setState(structuredClone(defaultState)); // Fallback ke default jika offline
  }
}

export function saveState(immediate = false) {
  if (!currentUid) return;
  
  const doSave = () => {
    pushUserState(currentUid, getState()).catch(err => {
      console.warn("⚠️ Gagal sinkronisasi ke Firebase:", err.message);
    });
  };

  if (immediate) { doSave(); return; }
  
  clearTimeout(saveTimer);
  saveTimer = setTimeout(doSave, 600);
}

export function flushSave() {
  clearTimeout(saveTimer);
  if (currentUid) {
    pushUserState(currentUid, getState()).catch(err => console.warn("Save flush gagal:", err.message));
  }
}

export const journal = {
  add: (entry) => currentUid && addJournalEntry(currentUid, entry).catch(console.warn),
  recent: (max = 30) => currentUid && fetchRecentJournal(currentUid, max).catch(() => []),
  clear: () => currentUid && clearJournal(currentUid).catch(console.warn),
};

export const wallet = {
  transact: (tx) => currentUid && addWalletTransaction(currentUid, tx),
  history: (max = 50) => currentUid && fetchTransactions(currentUid, max).catch(() => []),
};

export const getUid = () => currentUid;
