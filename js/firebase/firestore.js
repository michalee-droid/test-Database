import {
  doc, getDoc, setDoc, updateDoc, serverTimestamp, arrayUnion, arrayRemove,
  collection, addDoc, query, orderBy, limit, getDocs, deleteDoc, runTransaction
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from './config.js';
import { defaultState } from '../core/default-state.js';

const userDocRef = (uid) => doc(db, 'users', uid);

// ==========================================
// STATE UTAMA
// ==========================================
export async function fetchUserState(uid) {
  const snap = await getDoc(userDocRef(uid));
  if (!snap.exists()) {
    const fresh = { ...defaultState, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
    await setDoc(userDocRef(uid), fresh);
    return structuredClone(defaultState);
  }
  return snap.data();
}

export async function pushUserState(uid, state) {
  const { createdAt, updatedAt, ...payload } = state;
  await setDoc(userDocRef(uid), { ...payload, updatedAt: serverTimestamp() }, { merge: true });
}

// ==========================================
// JURNAL & LOG
// ==========================================
export async function addJournalEntry(uid, entry) {
  return addDoc(collection(db, 'users', uid, 'journal'), { ...entry, ts: serverTimestamp() });
}

export async function fetchRecentJournal(uid, max = 30) {
  const q = query(collection(db, 'users', uid, 'journal'), orderBy('ts', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function clearJournal(uid) {
  const q = query(collection(db, 'users', uid, 'journal'));
  const snap = await getDocs(q);
  await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
}

// ==========================================
// WALLET & FINANSIAL (Tunai & Bank)
// ==========================================
export async function addWalletTransaction(uid, tx) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists()) throw "User tidak ditemukan";
    
    let stats = userDoc.data().stats;
    let uangTunai = stats.uangTunai || 0;
    let uangBank = stats.uangBank || 0;
    
    if (tx.type === 'income') {
      if (tx.account === 'bank') uangBank += tx.amount;
      else uangTunai += tx.amount;
    } else if (tx.type === 'expense') {
      if (tx.account === 'bank') {
        if (uangBank < tx.amount) throw "Saldo Bank tidak cukup!";
        uangBank -= tx.amount;
      } else {
        if (uangTunai < tx.amount) throw "Uang Tunai tidak cukup!";
        uangTunai -= tx.amount;
      }
    } else if (tx.type === 'transfer') {
      if (tx.from === 'bank' && tx.to === 'cash') {
        if (uangBank < tx.amount) throw "Saldo Bank tidak cukup!";
        uangBank -= tx.amount;
        uangTunai += tx.amount;
      } else if (tx.from === 'cash' && tx.to === 'bank') {
        if (uangTunai < tx.amount) throw "Uang Tunai tidak cukup!";
        uangTunai -= tx.amount;
        uangBank += tx.amount;
      }
    }
    
    transaction.update(userRef, { 
      'stats.uangTunai': uangTunai, 
      'stats.uangBank': uangBank, 
      updatedAt: serverTimestamp() 
    });
    
    const txRef = doc(collection(db, 'users', uid, 'transactions'));
    transaction.set(txRef, { ...tx, ts: serverTimestamp() });
    
    return { uangTunai, uangBank };
  });
}

export async function fetchTransactions(uid, max = 50) {
  const q = query(collection(db, 'users', uid, 'transactions'), orderBy('ts', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ==========================================
// BANK (Pinjaman & Deposito)
// ==========================================
export async function processBankAction(uid, action, payload) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists()) throw "User tidak ditemukan";
    
    let bank = userDoc.data().bank || { debt: 0, creditScore: 500, deposits: [] };
    let uangBank = userDoc.data().stats.uangBank || 0;
    
    if (action === 'loan') {
      bank.debt += (payload.amount * 1.1); 
      bank.creditScore = Math.max(0, bank.creditScore - 20); 
      uangBank += payload.amount;
    } else if (action === 'repay') {
      if (uangBank < payload.amount) throw "Saldo Bank tidak cukup!";
      uangBank -= payload.amount;
      bank.debt -= payload.amount;
      if (bank.debt <= 0) { bank.debt = 0; bank.creditScore = Math.min(850, bank.creditScore + 50); }
    } else if (action === 'deposit_create') {
      if (uangBank < payload.amount) throw "Saldo Bank tidak cukup!";
      uangBank -= payload.amount;
      bank.deposits.push({
        id: Date.now(),
        amount: payload.amount,
        interestRate: 0.05, 
        durationMonths: payload.months,
        startMonth: payload.currentMonth,
        endMonth: payload.currentMonth + payload.months
      });
    }
    
    transaction.update(userRef, { 'stats.uangBank': uangBank, 'bank': bank, updatedAt: serverTimestamp() });
    return bank;
  });
}

// ==========================================
// PROPERTI & KARIR
// ==========================================
export async function buyProperty(uid, propertyData, price) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    const uangTunai = userDoc.data().stats.uangTunai || 0;
    
    if (uangTunai < price) throw "Uang Tunai tidak cukup!";
    
    transaction.update(userRef, { 'stats.uangTunai': uangTunai - price, updatedAt: serverTimestamp() });
    const newProperty = { ...propertyData, boughtAt: new Date().toISOString(), condition: 100 };
    transaction.update(userRef, { properties: arrayUnion(newProperty) });
  });
}

export async function applyForJob(uid, jobData) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    const stats = userDoc.data().stats;
    
    if (stats.energi < 20) throw "Energi tidak cukup!";
    if (stats.kelaparan < 10) throw "Anda terlalu lapar untuk bekerja!";
    
    transaction.update(userRef, { 
      'stats.energi': stats.energi - 20,
      'stats.kelaparan': stats.kelaparan - 10,
      'stats.uangTunai': (stats.uangTunai || 0) + jobData.salary,
      updatedAt: serverTimestamp()
    });
  });
}
