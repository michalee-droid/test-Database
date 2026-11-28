export const defaultState = {
  profile: { name: 'Pemain Baru', gender: 'Laki-Laki', city: 'Jakarta' },
  stats: {
    uangTunai: 150, // Uang di halaman utama (Cash)
    uangBank: 0,    // Uang di aplikasi finansial (ATM)
    energi: 100, kesegaran: 80, kebahagiaan: 75,
    kelaparan: 100, kebersihan: 100,
    fisik: { level: 1, xp: 0 }, kecerdasan: { level: 1, xp: 0 },
    sosial: { level: 1, xp: 0 }, pesona: { level: 1, xp: 0 },
  },
  time: { month: 0, year: 2026, day: 1, hour: 6 }, 
  weather: { temp: 28, condition: 'Cerah', icon: 'sun' },
  location: { areaId: 'rumah', roomId: 'Kamar Tidur', label: 'Rumah Saya • Kamar Tidur' },
  ownedVehicles: [], 
  properties: [],
  portfolio: [],
  marketPrices: { 'BBCA': 9000, 'BTC': 900000000 },
  social: { followers: 0, superfans: 0, trustScore: 50, platform: 'TubeStream', level: 'Solo Hustler' },
  
  // PERBAIKAN BANK
  bank: {
    debt: 0,
    creditScore: 500, // Maksimal 850
    deposits: [] // Menyimpan data deposito berjangka
  }
};
