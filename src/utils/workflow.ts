import { DAYS_OF_WEEK } from '../config/tokens';
import {
  ActiveHourGrid,
  AppNotification,
  Campaign,
  ContentItem,
  ContentMetrics,
  ContentStatus,
  GoldenHourRecommendation,
  Platform,
} from '../types/penahumas';

export const ALLOWED_TRANSITIONS: Record<ContentStatus, ContentStatus[]> = {
  Draft: ['Menunggu Persetujuan'],
  'Menunggu Persetujuan': ['Disetujui', 'Perlu Revisi Jadwal'],
  'Perlu Revisi Jadwal': ['Menunggu Persetujuan'],
  Disetujui: ['Terjadwal'],
  Terjadwal: ['Terbit'],
  Terbit: ['Dipantau'],
  Dipantau: ['Target Tercapai', 'Perlu Revisi Konten'],
  'Perlu Revisi Konten': ['Diunggah Ulang'],
  'Diunggah Ulang': ['Dipantau'],
  'Target Tercapai': ['Dievaluasi'],
  Dievaluasi: ['Selesai'],
  Selesai: [],
};

export function canTransition(from: ContentStatus, to: ContentStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function createDefaultActiveHourGrid(seedBias = 0): ActiveHourGrid {
  // 7 days x 24 hours
  return DAYS_OF_WEEK.map((_, dayIdx) =>
    Array.from({ length: 24 }, (_, hour) => {
      let base = 15;
      // Morning commute & mid-morning
      if (hour >= 8 && hour <= 10) base += 40;
      // Lunch peak
      if (hour >= 12 && hour <= 13) base += 55;
      // Evening golden window
      if (hour >= 18 && hour <= 21) base += 68;
      // Late night drop
      if (hour >= 0 && hour <= 5) base = 8;
      // Weekend slight shift
      if (dayIdx >= 5 && hour >= 10 && hour <= 16) base += 18;
      const wave = ((dayIdx * 7 + hour * 3 + seedBias) % 19) - 6;
      return Math.max(5, Math.min(100, base + wave));
    })
  );
}

export function computeGoldenHours(
  platform: Platform,
  grid?: ActiveHourGrid
): GoldenHourRecommendation {
  if (!grid || grid.length === 0) {
    return {
      platform,
      bestDays: ['Selasa', 'Rabu', 'Kamis'],
      bestHours: [12, 19, 20],
      peakLabel: '12:00 & 19:00–20:00',
    };
  }

  // Average by hour across all 7 days
  const hourTotals = Array.from({ length: 24 }, (_, h) => {
    const sum = grid.reduce((acc, dayRow) => acc + (dayRow[h] ?? 0), 0);
    return { hour: h, avg: sum / grid.length };
  });

  const sortedHours = [...hourTotals].sort((a, b) => b.avg - a.avg);
  const bestHours = sortedHours
    .slice(0, 4)
    .map((h) => h.hour)
    .sort((a, b) => a - b);

  // Best days by average
  const dayTotals = grid.map((row, idx) => ({
    day: DAYS_OF_WEEK[idx],
    avg: row.reduce((a, b) => a + b, 0) / 24,
  }));
  const bestDays = [...dayTotals]
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 3)
    .map((d) => d.day);

  const peakLabel = bestHours
    .map((h) => `${String(h).padStart(2, '0')}:00`)
    .join(', ');

  return {
    platform,
    bestDays,
    bestHours,
    peakLabel,
  };
}

export function isWithinGoldenHour(
  campaign: Campaign | undefined,
  platform: Platform,
  timeStr: string
): boolean {
  if (!campaign) return true;
  const grid = campaign.activeHours[platform];
  if (!grid) return true;
  const hour = parseInt(timeStr.split(':')[0] ?? '12', 10);
  if (Number.isNaN(hour)) return true;

  const rec = computeGoldenHours(platform, grid);
  // Consider within golden hour if exact bestHour or +-1 hour around top peak
  return rec.bestHours.some((bh) => Math.abs(bh - hour) <= 1);
}

export function calculateEngagementRate(
  metrics: Pick<ContentMetrics, 'reach' | 'impressions' | 'likes' | 'comments' | 'shares'>
): number {
  const denom = metrics.reach > 0 ? metrics.reach : metrics.impressions;
  if (denom <= 0) return 0;
  const totalEngagements = metrics.likes + metrics.comments + metrics.shares;
  return Number(((totalEngagements / denom) * 100).toFixed(2));
}

export function isKpiAchieved(item: ContentItem, campaign?: Campaign): boolean {
  if (!item.metrics || !campaign) return false;
  const reachOk = item.metrics.reach >= campaign.goals.kpiReach;
  const erOk = item.metrics.engagementRate >= campaign.goals.kpiEngagementRate;
  const clicksOk = item.metrics.clicks >= campaign.goals.kpiClicks;
  // Considered achieved if at least 2 of 3 core KPIs (including ER or Reach) are met
  const score = (reachOk ? 1 : 0) + (erOk ? 1 : 0) + (clicksOk ? 1 : 0);
  return score >= 2;
}

export function isDueToPublish(item: ContentItem): boolean {
  if (item.status !== 'Terjadwal') return false;
  const scheduled = new Date(`${item.scheduledDate}T${item.scheduledTime}:00`);
  if (Number.isNaN(scheduled.getTime())) return false;
  return scheduled.getTime() <= Date.now();
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatIndonesianDayMonth(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekDates(anchorDate: Date): Date[] {
  const curr = new Date(anchorDate);
  const day = curr.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(curr);
  monday.setDate(curr.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export function buildNotifications(
  campaigns: Campaign[],
  contents: ContentItem[]
): AppNotification[] {
  const list: AppNotification[] = [];

  contents.forEach((item) => {
    const camp = campaigns.find((c) => c.id === item.campaignId);
    if (item.status === 'Perlu Revisi Jadwal') {
      const latestNote =
        item.revisionHistory[item.revisionHistory.length - 1]?.note ??
        'Perlu penyesuaian jadwal.';
      list.push({
        id: `notif-rev-jadwal-${item.id}`,
        title: `Konten "${item.title}" ditolak, perlu revisi`,
        message: `Catatan Atasan: "${latestNote}"`,
        severity: 'pink',
        targetPage: 'campaigns',
        campaignId: item.campaignId,
        contentId: item.id,
        createdAt: item.revisionHistory[item.revisionHistory.length - 1]?.date ?? new Date().toISOString(),
      });
    } else if (item.status === 'Perlu Revisi Konten') {
      list.push({
        id: `notif-rev-konten-${item.id}`,
        title: `Target belum tercapai: "${item.title}"`,
        message: `Performa di bawah target KPI kampanye ${camp?.name ?? ''}. Segera revisi & unggah ulang.`,
        severity: 'pink',
        targetPage: 'performance',
        campaignId: item.campaignId,
        contentId: item.id,
        createdAt: item.metrics?.recordedAt ?? new Date().toISOString(),
      });
    } else if (item.status === 'Terjadwal' && isDueToPublish(item)) {
      list.push({
        id: `notif-due-${item.id}`,
        title: `Konten "${item.title}" siap terbit!`,
        message: `Waktunya terbit di ${item.platform} (${formatIndonesianDate(item.scheduledDate)} ${item.scheduledTime}).`,
        severity: 'blue',
        targetPage: 'calendar',
        campaignId: item.campaignId,
        contentId: item.id,
        createdAt: new Date().toISOString(),
      });
    } else if (item.status === 'Menunggu Persetujuan') {
      list.push({
        id: `notif-approve-${item.id}`,
        title: `Menunggu persetujuan: "${item.title}"`,
        message: `Dijadwalkan ${formatIndonesianDate(item.scheduledDate)} jam ${item.scheduledTime} (${item.platform}).`,
        severity: 'yellow',
        targetPage: 'approvals',
        campaignId: item.campaignId,
        contentId: item.id,
        createdAt: new Date().toISOString(),
      });
    }
  });

  return list;
}
