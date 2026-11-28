import {
  doc, getDoc, setDoc, serverTimestamp, arrayUnion, arrayRemove,
  collection, addDoc, query, orderBy, limit, getDocs, deleteDoc, runTransaction
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from './config.js';
import { defaultState } from '../core/default-state.js';

const userDocRef = (uid) => doc(db, 'users', uid);

// ... (Import sebelumnya biarkan)
export async function addWalletTransaction(uid, tx) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists()) throw "User tidak ditemukan";
    
    let stats = userDoc.data().stats;
    let uangTunai = stats.uangTunai || 0;
    let uangBank = stats.uangBank || 0;
    
    // Logika Transaksi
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
      // Transfer dari Bank ke Tunai atau sebaliknya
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
    
    transaction.update(userRef, { 'stats.uangTunai': uangTunai, 'stats.uangBank': uangBank, updatedAt: serverTimestamp() });
    
    const txRef = doc(collection(db, 'users', uid, 'transactions'));
    transaction.set(txRef, { ...tx, ts: serverTimestamp() });
    
    return { uangTunai, uangBank };
  });
}

export async function processBankAction(uid, action, payload) {
  return runTransaction(db, async (transaction) => {
    const userRef = userDocRef(uid);
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists()) throw "User tidak ditemukan";
    
    let bank = userDoc.data().bank || { debt: 0, creditScore: 500, deposits: [] };
    let uangBank = userDoc.data().stats.uangBank || 0;
    
    if (action === 'loan') {
      // Pinjam uang: Masuk ke rekening bank
      bank.debt += (payload.amount * 1.1); // Bunga 10%
      bank.creditScore = Math.max(0, bank.creditScore - 20); // Skor kredit turun
      uangBank += payload.amount;
    } else if (action === 'repay') {
      // Bayar utang
      if (uangBank < payload.amount) throw "Saldo Bank tidak cukup!";
      uangBank -= payload.amount;
      bank.debt -= payload.amount;
      if (bank.debt <= 0) { bank.debt = 0; bank.creditScore = Math.min(850, bank.creditScore + 50); }
    } else if (action === 'deposit_create') {
      // Buat Deposito (Uang Bank berkurang, masuk ke objek Deposito)
      if (uangBank < payload.amount) throw "Saldo Bank tidak cukup!";
      uangBank -= payload.amount;
      bank.deposits.push({
        id: Date.now(),
        amount: payload.amount,
        interestRate: 0.05, // 5% per bulan
        durationMonths: payload.months,
        startMonth: payload.currentMonth,
        endMonth: payload.currentMonth + payload.months
      });
    }
    
    transaction.update(userRef, { 'stats.uangBank': uangBank, 'bank': bank, updatedAt: serverTimestamp() });
    return bank;
  });
}
