export const defaultState = {
  profile: { name: 'Pemain', gender: 'Laki-Laki', city: 'Jakarta' },
  stats: {
    uang: 150, energi: 100, kesegaran: 80, kebahagiaan: 75,
    kelaparan: 100, kebersihan: 100,
    fisik: { level: 1, xp: 0 }, kecerdasan: { level: 1, xp: 0 },
    sosial: { level: 1, xp: 0 }, pesona: { level: 1, xp: 0 },
  },
  time: { month: 0, year: 2026, day: 1, hour: 6 }, 
  weather: { temp: 28, condition: 'Cerah', icon: 'sun' },
  location: { areaId: 'rumah', roomId: 'kamar-tidur', label: 'Rumah Saya • Kamar Tidur' },
  ownedVehicles: [], 
  properties: [],
  portfolio: [],
  marketPrices: { 'BBCA': 9000, 'BTC': 900000000 },
  
  // DATA BARU UNTUK MEDSOS & BANK
  social: {
    followers: 0,
    superfans: 0,
    trustScore: 50, // 0-100
    platform: 'TubeStream', // Default
    level: 'Solo Hustler' // Solo Hustler -> Niche Authority -> Media Company -> Legenda
  },
  bank: {
    debt: 0,
    creditScore: 80 // 0-100, mempengaruhi bunga pinjaman
  }
};
