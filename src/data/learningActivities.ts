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
  {
    q: 'Mengapa Bumi mengalami musim?',
    options: [
      'Karena jarak Bumi ke Matahari berubah sangat jauh setiap bulan',
      'Karena sumbu Bumi miring sekitar 23,4°',
      'Karena Bulan menutupi Matahari secara berkala',
      'Karena Bumi berhenti berotasi pada musim dingin',
    ],
    answer: 1,
    target: 'bumi',
    exp: 'Musim terjadi karena kemiringan sumbu Bumi. Saat suatu belahan condong ke Matahari, siang lebih lama dan Matahari lebih tinggi di langit.',
  },
  {
    q: 'Apa yang menyebabkan bentuk Bulan tampak berubah dari malam ke malam?',
    options: [
      'Bulan berubah ukuran karena mendekati Bumi',
      'Awan Bumi menutupi sebagian Bulan',
      'Kita melihat bagian Bulan yang disinari Matahari dari sudut yang berbeda',
      'Bulan memancarkan cahaya sendiri yang berkedip',
    ],
    answer: 2,
    target: 'bumi',
    moon: 'bulan',
    exp: 'Bulan tidak bercahaya sendiri. Fase Bulan muncul karena kita melihat bagian yang tersinari Matahari saat Bulan mengelilingi Bumi.',
  },
  {
    q: 'Ceres adalah...',
    options: [
      'Planet resmi kesembilan',
      'Planet katai terbesar di Sabuk Asteroid',
      'Bulan milik Mars',
      'Komet yang kembali setiap 76 tahun',
    ],
    answer: 1,
    target: 'ceres',
    exp: 'Ceres adalah objek terbesar di Sabuk Asteroid dan satu-satunya planet katai di Tata Surya bagian dalam.',
  },
  {
    q: 'Ke mana ekor komet selalu menunjuk?',
    options: [
      'Ke arah Matahari',
      'Ke arah Bumi',
      'Menjauhi Matahari',
      'Ke arah kutub utara langit',
    ],
    answer: 2,
    target: 'tatasurya',
    exp: 'Angin surya dan tekanan cahaya mendorong gas serta debu komet, sehingga ekornya selalu menjauhi Matahari.',
  },
  {
    q: 'Apa yang melindungi Bumi dari sebagian besar angin surya?',
    options: [
      'Cincin Saturnus',
      'Magnetosfer Bumi',
      'Sabuk Asteroid',
      'Atmosfer Mars',
    ],
    answer: 1,
    target: 'bumi',
    exp: 'Medan magnet Bumi membentuk magnetosfer yang membelokkan sebagian besar partikel angin surya.',
  },
  {
    q: 'Galaksi tetangga spiral terbesar Bimasakti adalah...',
    options: [
      'Awan Magellan Kecil',
      'Galaksi Andromeda',
      'Galaksi Sombrero',
      'Awan Oort',
    ],
    answer: 1,
    target: 'bimasakti',
    exp: 'Andromeda berjarak sekitar 2,5 juta tahun cahaya dan merupakan galaksi spiral terbesar di Kelompok Lokal bersama Bimasakti.',
  },
  {
    q: 'Wahana manakah yang menjadi satu-satunya pengunjung Uranus dan Neptunus?',
    options: ['Cassini', 'Juno', 'Voyager 2', 'New Horizons'],
    answer: 2,
    target: 'neptunus',
    exp: 'Voyager 2 terbang dekat Uranus pada 1986 dan Neptunus pada 1989. Belum ada wahana lain yang mengunjungi kedua planet itu.',
  },
  {
    q: 'Observatorium astronomi tertua di Indonesia berada di...',
    options: [
      'Lembang, Jawa Barat',
      'Yogyakarta, DI Yogyakarta',
      'Kupang, Nusa Tenggara Timur',
      'Bogor, Jawa Barat',
    ],
    answer: 0,
    target: 'bimasakti',
    exp: 'Observatorium Bosscha di Lembang, Jawa Barat, adalah observatorium astronomi tertua di Indonesia.',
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
  {
    prompt:
      'Temukan planet katai di Sabuk Asteroid, antara Mars dan Jupiter, yang punya bintik garam cerah!',
    targetId: 'ceres',
  },
  {
    prompt:
      'Perbesar ke Saturnus lalu klik bulan yang satu sisinya gelap dan sisi lainnya terang: Iapetus!',
    targetId: 'saturnus',
    moonId: 'iapetus',
  },
  {
    prompt:
      'Klik planet yang mengalami musim karena sumbunya miring sekitar 23,4°!',
    targetId: 'bumi',
  },
  {
    prompt:
      'Di Galaksi Bimasakti, temukan dan klik Halo & Gugus Bola—selubung bintang tua di sekitar piringan galaksi (bisa lewat label 3D atau panel samping)!',
    targetId: 'bimasakti',
    moonId: 'halo',
  },
  {
    prompt:
      'Perbesar ke Pluto lalu klik bulan terkecilnya yang diketahui, bernama Styx!',
    targetId: 'pluto',
    moonId: 'styx',
  },
  {
    prompt:
      'Temukan Matahari, sumber angin surya yang dapat memicu aurora di Bumi!',
    targetId: 'matahari',
  },
];
