// ============================================================
// TIMESTAMP LIRIK  (detik, relatif terhadap awal lagu.mp3)
// ------------------------------------------------------------
// Nilai ini DIPERKIRAKAN dari analisis energi vokal audio
// (jeda frasa terdeteksi di ~11.0s, ~21.5s, ~33.6s, ~44.4s, ~55.6s).
// Kalau ada baris yang terasa kurang pas dengan vokal, cukup
// geser angka start/end di sini — semua animasi mengikuti.
// ============================================================
export const SEGMENTS = [
  {id: 0, start: 0.2, end: 1.6}, //   async function satuBulan() {
  {id: 1, start: 1.6, end: 10.9}, //  Baris 1: Ku tak membencimu...
  {id: 2, start: 11.2, end: 21.4}, // Baris 2: Tak ingin kau jauh...
  {id: 3, start: 22.4, end: 33.5}, // Baris 3-5: Genggam tanganku / dekat denganku / peluk diriku
  {id: 4, start: 33.7, end: 44.4}, // Baris 6: Berdiri tegak... cium keningku
  {id: 5, start: 44.6, end: 55.4}, // Baris 7: Ku kan menghilang... + penutup }
];

// Adegan penutup (4 detik terakhir)
export const CLOSING = {
  descend: 56.4, //   kamera turun ke terminal
  cmdStart: 57.3, //  mulai ketik `bun run dumes.ts`
  cmdEnd: 58.5,
  errorAt: 58.75, //  muncul output error
  pullStart: 59.1, // pull-back zoom-out
  pullEnd: 60.2,
  fadeStart: 60.0, // fade-out
};
