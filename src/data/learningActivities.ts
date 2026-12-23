import type { DiscoveryMission, ExplorerRank, QuizQuestion } from '../types/astronomy';

export const EXPLORER_RANKS: ExplorerRank[] = [
  { min: 0, title: 'Kadet Antariksa', icon: '🧑‍🚀' },
  { min: 4, title: 'Astronot Muda', icon: '🚀' },
  { min: 8, title: 'Kapten Galaksi', icon: '🛸' },
  { min: 12, title: 'Komandan Bimasakti', icon: '👑' },
];

export function getExplorerRank(discoveredCount: number) {
  let index = 0;
  EXPLORER_RANKS.forEach((rank, i) => {
    if (discoveredCount >= rank.min) index = i;
  });
  return { rank: EXPLORER_RANKS[index], next: EXPLORER_RANKS[index + 1] ?? null };
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'Apa jenis struktur Galaksi Bimasakti dan di lengan mana Tata Surya kita berada?',
    options: [
      'Galaksi Spiral Berbatang (SBbc), di Lengan Orion',
      'Galaksi Elips Raksasa, tepat di pusat Sagittarius A*',
      'Galaksi Tak Beraturan, di Lengan Perseus terluar',
      'Galaksi Cincin, di Sabuk Kuiper',
    ],
    answer: 0,
    target: 'bimasakti',
    exp: 'Bimasakti adalah galaksi spiral berbatang (SBbc). Tata Surya berada di Lengan Orion (~26.000 tahun cahaya dari lubang hitam supermasif Sagittarius A* di pusat galaksi).',
  },
  {
    q: 'Manakah satelit alami terbesar di seluruh Tata Surya (bahkan lebih besar dari planet Merkurius)?',
    options: [
      'Bulan (milik Bumi)',
      'Titan (milik Saturnus)',
      'Ganymede (milik Jupiter)',
      'Triton (milik Neptunus)',
    ],
    answer: 2,
    target: 'jupiter',
    moon: 'ganymede',
    exp: 'Ganymede (satelit Jupiter) berdiameter 5.268 km—lebih besar dari planet Merkurius (4.879 km) dan satu-satunya bulan yang memiliki medan magnet permanen sendiri!',
  },
  {
    q: 'Satelit alami manakah yang merupakan satu-satunya bulan dengan atmosfer nitrogen tebal serta sungai & danau metana cair?',
    options: ['Europa', 'Phobos', 'Titan', 'Miranda'],
    answer: 2,
    target: 'saturnus',
    moon: 'titan',
    exp: 'Titan (satelit terbesar Saturnus) diselimuti atmosfer padat berwarna oranye dan memiliki siklus cuaca cairan hidrokarbon (metana & etana) mirip siklus air di Bumi.',
  },
  {
    q: 'Mengapa Merkurius dan Venus tidak memiliki satelit alami?',
    options: [
      'Karena suhunya terlalu dingin untuk membentuk es',
      'Karena terlalu dekat dengan Matahari sehingga gaya pasang surut gravitasi Matahari membuat orbit bulan tidak stabil',
      'Karena keduanya bukan planet berbatu',
      'Karena seluruh bulannya direbut oleh Mars',
    ],
    answer: 1,
    target: 'venus',
    exp: 'Kedekatan dengan Matahari membuat wilayah pengaruh gravitasi stabil (bola Hill) Merkurius dan Venus sempit, sehingga gaya pasang surut Matahari mengganggu orbit satelit.',
  },
  {
    q: 'Apa nama dua satelit alami yang mengorbit Planet Merah (Mars)?',
    options: ['Io dan Europa', 'Titan dan Enceladus', 'Phobos dan Deimos', 'Titania dan Oberon'],
    answer: 2,
    target: 'mars',
    moon: 'phobos',
    exp: 'Mars memiliki dua satelit kecil berbentuk tak beraturan: Phobos (mengorbit sangat cepat dalam 7,6 jam) dan Deimos.',
  },
  {
    q: 'Planet manakah yang sumbu rotasinya miring ekstrem 97,8° sehingga tampak "menggelinding" menyamping di orbitnya?',
    options: ['Saturnus', 'Uranus', 'Neptunus', 'Jupiter'],
    answer: 1,
    target: 'uranus',
    exp: 'Uranus memiliki kemiringan sumbu 97,8°, diduga akibat tumbukan dahsyat dengan protoplanet seukuran Bumi pada masa awal pembentukan Tata Surya.',
  },
  {
    q: 'Triton adalah satelit besar yang unik di sekitar Neptunus karena...',
    options: [
      'Memiliki ratusan gunung berapi belerang seperti Io',
      'Mengorbit secara retrograde (berlawanan arah rotasi Neptunus)',
      'Lebih besar daripada Bumi',
      'Terbuat seluruhnya dari besi cair',
    ],
    answer: 1,
    target: 'neptunus',
    moon: 'triton',
    exp: 'Triton adalah satu-satunya bulan besar di Tata Surya dengan orbit retrograde, menandakan Triton kemungkinan objek Sabuk Kuiper yang tertangkap gravitasi Neptunus.',
  },
  {
    q: 'Planet manakah yang saat ini memegang rekor jumlah satelit alami terkonfirmasi terbanyak di Tata Surya?',
    options: ['Bumi', 'Mars', 'Jupiter', 'Saturnus'],
    answer: 3,
    target: 'saturnus',
    exp: 'Saturnus memimpin dengan 293 satelit alami terkonfirmasi oleh IAU, mengungguli Jupiter di posisi kedua.',
  },
];

export const DISCOVERY_MISSIONS: DiscoveryMission[] = [
  {
    prompt:
      'Temukan & klik planet TERPANAS di Tata Surya yang berotasi searah jarum jam (retrograde) dan tidak memiliki satelit alami!',
    targetId: 'venus',
  },
  {
    prompt:
      'Perbesar ke Jupiter lalu klik satelit alami TERBESAR di Tata Surya yang memiliki medan magnet sendiri!',
    targetId: 'jupiter',
    moonId: 'ganymede',
  },
  {
    prompt:
      'Temukan planet bercincin es yang memiliki bulan ber-atmosfer oranye tebal bernama Titan, lalu klik Titan!',
    targetId: 'saturnus',
    moonId: 'titan',
  },
  {
    prompt:
      'Klik Planet Merah yang ditemani oleh dua satelit kecil berbentuk asteroid (Phobos dan Deimos)!',
    targetId: 'mars',
  },
  {
    prompt:
      'Perbesar ke planet resmi terjauh dan klik satelit besarnya yang mengorbit berlawanan arah (Triton)!',
    targetId: 'neptunus',
    moonId: 'triton',
  },
  {
    prompt:
      'Temukan objek di Sabuk Kuiper yang memiliki gletser es berbentuk hati dan bulan pendamping besar bernama Charon!',
    targetId: 'pluto',
    moonId: 'charon',
  },
];
