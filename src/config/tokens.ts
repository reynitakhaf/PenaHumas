export const COLORS = {
  ink: '#2d2d2d',
  paper: '#FFFEF3',
  card: '#FFFFFF',
  muted: '#E0E8FA',
  accentPink: '#EF3D8B',
  accentBlue: '#61D0F0',
  accentYellow: '#FFE26F',
  accentGreen: '#B5ED79',
  pastelPinkLight: '#FFFFFF',
  pastelYellowLight: '#FFFEF3',
  pastelGreenLight: '#E8F7D0',
  pastelBlueLight: '#E0E8FA',
} as const;

export const GRADIENTS = {
  pink: 'linear-gradient(to bottom, #FFFFFF, #EF3D8B)',
  pinkSoft: 'linear-gradient(to bottom, #FFFFFF, #FAD0E4)',
  yellow: 'linear-gradient(to bottom, #FFFEF3, #FFE26F)',
  green: 'linear-gradient(to bottom, #E8F7D0, #B5ED79)',
  blue: 'linear-gradient(to bottom, #E0E8FA, #61D0F0)',
  white: '#FFFFFF',
} as const;

export const WOBBLY_RADIUS = {
  wobbly: '255px 15px 225px 15px / 15px 225px 15px 255px',
  wobblyMd: '15px 225px 15px 255px / 255px 15px 225px 15px',
  wobblySm: '185px 18px 165px 22px / 20px 175px 18px 195px',
  wobblyTag: '12px 95px 14px 85px / 85px 14px 95px 12px',
  wobblyCircle: '48% 52% 45% 55% / 53% 47% 54% 46%',
  wobblySheetTop: '28px 28px 0px 0px / 14px 18px 0px 0px',
} as const;

export const HARD_SHADOWS = {
  mobile: '3px 3px 0px 0px #2d2d2d',
  standard: '4px 4px 0px 0px #2d2d2d',
  strong: '8px 8px 0px 0px #2d2d2d',
  hoverSmall: '2px 2px 0px 0px #2d2d2d',
  hoverStrong: '6px 6px 0px 0px #2d2d2d',
  cardSoft: '3px 3px 0px 0px rgba(45, 45, 45, 0.12)',
  none: '0px 0px 0px 0px #2d2d2d',
} as const;

export const BREAKPOINTS = {
  mobileMax: 767,
  tabletMin: 768,
  tabletMax: 1023,
  desktopMin: 1024,
  wideMin: 1280,
} as const;

export const ROTATION_LIMITS = {
  mobile: 1,
  tablet: 1.5,
  desktop: 2,
} as const;

export const PLATFORMS = [
  'Instagram',
  'TikTok',
  'X',
  'Facebook',
  'YouTube',
  'LinkedIn',
  'Website/Siaran Pers',
] as const;

export const CONTENT_TYPES = [
  'Foto',
  'Video',
  'Infografis',
  'Siaran Pers',
  'Artikel',
] as const;

export const DAYS_OF_WEEK = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
] as const;

export const WORKFLOW_STEPS = [
  { step: 1, title: 'Mulai Kampanye', shortTitle: 'Mulai', type: 'start_end' },
  { step: 2, title: 'Tujuan & Audiens', shortTitle: 'Tujuan & KPI', type: 'io' },
  { step: 3, title: 'Analisis Jam Aktif', shortTitle: 'Jam Aktif', type: 'process' },
  { step: 4, title: 'Susun Kalender Konten', shortTitle: 'Kalender', type: 'process' },
  { step: 5, title: 'Persetujuan Atasan', shortTitle: 'Persetujuan', type: 'decision' },
  { step: 6, title: 'Terbitkan Sesuai Jadwal', shortTitle: 'Terbitkan', type: 'process' },
  { step: 7, title: 'Pantau Performa Konten', shortTitle: 'Pantau', type: 'io' },
  { step: 8, title: 'Evaluasi Target KPI', shortTitle: 'Cek Target', type: 'decision' },
  { step: 9, title: 'Evaluasi Kampanye', shortTitle: 'Evaluasi', type: 'process' },
  { step: 10, title: 'Buat Laporan', shortTitle: 'Laporan', type: 'io' },
  { step: 11, title: 'Selesai & Arsip', shortTitle: 'Selesai', type: 'start_end' },
] as const;

export type ContentStatusKey =
  | 'Draft'
  | 'Menunggu Persetujuan'
  | 'Perlu Revisi Jadwal'
  | 'Disetujui'
  | 'Terjadwal'
  | 'Terbit'
  | 'Dipantau'
  | 'Perlu Revisi Konten'
  | 'Diunggah Ulang'
  | 'Target Tercapai'
  | 'Dievaluasi'
  | 'Selesai';

export const STATUS_META: Record<
  ContentStatusKey,
  {
    label: string;
    background: string;
    borderStyle: 'solid' | 'dashed';
    rotation: string;
    description: string;
  }
> = {
  Draft: {
    label: 'Draft',
    background: '#E0E8FA',
    borderStyle: 'solid',
    rotation: '-1deg',
    description: 'Konten masih disusun oleh Staf Humas',
  },
  'Menunggu Persetujuan': {
    label: 'Menunggu Persetujuan',
    background: GRADIENTS.yellow,
    borderStyle: 'solid',
    rotation: '1deg',
    description: 'Menunggu keputusan Atasan (Setujui / Tolak)',
  },
  'Perlu Revisi Jadwal': {
    label: 'Perlu Revisi Jadwal',
    background: GRADIENTS.pink,
    borderStyle: 'solid',
    rotation: '-1.2deg',
    description: 'Ditolak Atasan, perlu perbaikan jadwal/naskah',
  },
  Disetujui: {
    label: 'Disetujui',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotation: '0.8deg',
    description: 'Disetujui Atasan, siap masuk antrean terbit',
  },
  Terjadwal: {
    label: 'Terjadwal',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotation: '-0.8deg',
    description: 'Masuk antrean publikasi sesuai tanggal & jam tayang',
  },
  Terbit: {
    label: 'Terbit',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotation: '1deg',
    description: 'Sudah dipublikasikan, siap dipantau performanya',
  },
  Dipantau: {
    label: 'Dipantau',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotation: '-0.5deg',
    description: 'Metrik performa sedang diinput dan dibandingkan dengan KPI',
  },
  'Perlu Revisi Konten': {
    label: 'Perlu Revisi Konten',
    background: GRADIENTS.pink,
    borderStyle: 'solid',
    rotation: '1.2deg',
    description: 'Performa belum mencapai target, perlu revisi konten',
  },
  'Diunggah Ulang': {
    label: 'Diunggah Ulang',
    background: GRADIENTS.blue,
    borderStyle: 'solid',
    rotation: '-1deg',
    description: 'Versi perbaikan sudah diunggah ulang, siap dipantau kembali',
  },
  'Target Tercapai': {
    label: 'Target Tercapai',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotation: '0.7deg',
    description: 'Performa konten memenuhi atau melampaui target KPI',
  },
  Dievaluasi: {
    label: 'Dievaluasi',
    background: '#E8F7D0',
    borderStyle: 'dashed',
    rotation: '-0.7deg',
    description: 'Sudah masuk evaluasi kampanye',
  },
  Selesai: {
    label: 'Selesai',
    background: GRADIENTS.green,
    borderStyle: 'solid',
    rotation: '1deg',
    description: 'Seluruh rangkaian alur selesai & masuk arsip',
  },
};
