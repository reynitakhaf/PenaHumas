import React, { useMemo } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { BouncingCircleDoodle, DashedArrowDoodle } from '../components/ui/Doodles';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { WorkflowFlowchart } from '../components/workflow/WorkflowFlowchart';
import {
  formatIndonesianDate,
  getWeekDates,
  isDueToPublish,
  toISODate,
} from '../utils/workflow';

interface DashboardPageProps {
  onNewCampaign: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNewCampaign,
}) => {
  const {
    role,
    campaigns,
    contents,
    selectedCampaign,
    setSelectedCampaignId,
    setActivePage,
    setCampaignStep,
    notifications,
    searchQuery,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const activeCampaigns = useMemo(
    () =>
      campaigns.filter(
        (c) =>
          c.status !== 'Selesai' &&
          (!searchQuery.trim() ||
            c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      ),
    [campaigns, searchQuery]
  );

  // Compute summary metrics
  const pendingApproval = contents.filter(
    (c) => c.status === 'Menunggu Persetujuan'
  ).length;

  const weekDatesSet = useMemo(() => {
    const week = getWeekDates(new Date()).map((d) => toISODate(d));
    return new Set(week);
  }, []);

  const scheduledThisWeek = contents.filter(
    (c) =>
      (c.status === 'Terjadwal' || c.status === 'Disetujui') &&
      weekDatesSet.has(c.scheduledDate)
  ).length;

  const needRevisionCount = contents.filter(
    (c) =>
      c.status === 'Perlu Revisi Jadwal' || c.status === 'Perlu Revisi Konten'
  ).length;

  const avgKpiPct = useMemo(() => {
    const withMetrics = contents.filter((c) => Boolean(c.metrics));
    if (withMetrics.length === 0) return 0;
    const sumPct = withMetrics.reduce((acc, item) => {
      const camp = campaigns.find((c) => c.id === item.campaignId);
      const targetReach = camp?.goals.kpiReach ?? 15000;
      const pct = Math.min(
        150,
        Math.round(((item.metrics?.reach ?? 0) / targetReach) * 100)
      );
      return acc + pct;
    }, 0);
    return Math.round(sumPct / withMetrics.length);
  }, [contents, campaigns]);

  // Role-specific "Yang Perlu Kamu Lakukan Sekarang"
  const actionItems = useMemo(() => {
    if (role === 'atasan') {
      const toReview = contents.filter(
        (c) => c.status === 'Menunggu Persetujuan'
      );
      return toReview.map((item) => ({
        id: item.id,
        title: `Tinjau & Putuskan: ${item.title}`,
        meta: `${item.platform} · ${formatIndonesianDate(item.scheduledDate)} ${item.scheduledTime}`,
        status: item.status,
        actionLabel: 'Buka Antrean',
        onGo: () => setActivePage('approvals'),
      }));
    }

    // Staf Humas tasks
    const tasks: {
      id: string;
      title: string;
      meta: string;
      status: (typeof contents)[number]['status'];
      actionLabel: string;
      onGo: () => void;
    }[] = [];

    contents.forEach((item) => {
      if (item.status === 'Perlu Revisi Jadwal') {
        tasks.push({
          id: item.id,
          title: `Revisi Jadwal: ${item.title}`,
          meta:
            item.revisionHistory[item.revisionHistory.length - 1]?.note ??
            'Perbaiki jadwal dan ajukan ulang',
          status: item.status,
          actionLabel: 'Revisi',
          onGo: () => {
            setSelectedCampaignId(item.campaignId);
            setCampaignStep(item.campaignId, 4);
            setActivePage('campaigns');
          },
        });
      } else if (item.status === 'Perlu Revisi Konten') {
        tasks.push({
          id: item.id,
          title: `Revisi & Unggah Ulang: ${item.title}`,
          meta: 'Performa di bawah target KPI',
          status: item.status,
          actionLabel: 'Perbaiki',
          onGo: () => setActivePage('performance'),
        });
      } else if (item.status === 'Terjadwal' && isDueToPublish(item)) {
        tasks.push({
          id: item.id,
          title: `Waktunya Terbit: ${item.title}`,
          meta: `${item.platform} · Jadwal ${formatIndonesianDate(item.scheduledDate)} ${item.scheduledTime}`,
          status: item.status,
          actionLabel: 'Terbitkan',
          onGo: () => setActivePage('calendar'),
        });
      } else if (item.status === 'Draft' || item.status === 'Disetujui') {
        tasks.push({
          id: item.id,
          title:
            item.status === 'Draft'
              ? `Ajukan Persetujuan: ${item.title}`
              : `Jadwalkan Terbit: ${item.title}`,
          meta: `${item.platform} · ${formatIndonesianDate(item.scheduledDate)}`,
          status: item.status,
          actionLabel: 'Kelola',
          onGo: () => {
            setSelectedCampaignId(item.campaignId);
            setActivePage('campaigns');
          },
        });
      }
    });

    return tasks.slice(0, 6);
  }, [role, contents, setActivePage, setSelectedCampaignId, setCampaignStep]);

  const summaryCards = [
    {
      label: 'Menunggu Persetujuan',
      value: pendingApproval,
      sub: 'Butuh keputusan Atasan',
      tone: 'pink' as const,
      icon: Clock,
      onClick: () => setActivePage('approvals'),
    },
    {
      label: 'Terjadwal Minggu Ini',
      value: scheduledThisWeek,
      sub: 'Siap tayang sesuai jam emas',
      tone: 'yellow' as const,
      icon: CalendarClock,
      onClick: () => setActivePage('calendar'),
    },
    {
      label: 'Perlu Revisi',
      value: needRevisionCount,
      sub: 'Jadwal atau konten',
      tone: 'green' as const,
      icon: RotateCcw,
      onClick: () => setActivePage('campaigns'),
    },
    {
      label: 'Rata-rata KPI Tercapai',
      value: `${avgKpiPct}%`,
      sub: 'Jangkauan vs target kampanye',
      tone: 'blue' as const,
      icon: TrendingUp,
      onClick: () => setActivePage('performance'),
    },
  ];

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Hero / Page Intro */}
      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1
              className="font-heading text-[#2d2d2d] leading-tight"
              style={{ fontSize: 'clamp(1.85rem, 4vw, 3rem)' }}
            >
              Meja Kerja PenaHumas
            </h1>
            <BouncingCircleDoodle color="#FFE26F" className="hidden md:block" />
          </div>
          <p className="text-base md:text-lg text-[#2d2d2d]/80 max-w-2xl">
            {role === 'staf'
              ? 'Susun kampanye kehumasan, analisis jam aktif audiens, kelola kalender, hingga cetak laporan A4 dalam satu buku sketsa.'
              : 'Mode Atasan aktif: tinjau ajuan konten staf, berikan keputusan setuju atau tolak dengan catatan revisi, dan pantau pencapaian KPI.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <DashedArrowDoodle />
          {role === 'staf' ? (
            <SketchButton
              variant="pink"
              fullWidth={isMobile}
              icon={<Plus className="w-5 h-5" strokeWidth={3} />}
              onClick={onNewCampaign}
            >
              Kampanye Baru
            </SketchButton>
          ) : (
            <SketchButton
              variant="green"
              fullWidth={isMobile}
              icon={<CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />}
              onClick={() => setActivePage('approvals')}
            >
              Tinjau Persetujuan ({pendingApproval})
            </SketchButton>
          )}
        </div>
      </div>

      {/* 4 Summary Cards */}
      <section aria-label="Ringkasan Statistik">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {summaryCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <SketchCard
                key={card.label}
                tone={card.tone}
                shadow="hard"
                tiltDeg={idx % 2 === 0 ? -0.8 : 0.8}
                decoration={idx === 1 ? 'tape' : idx === 3 ? 'tack-blue' : 'none'}
                onClick={card.onClick}
                className="cursor-pointer sketch-jiggle-hover flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm md:text-base font-bold text-[#2d2d2d] leading-snug">
                    {card.label}
                  </span>
                  <span
                    className="w-9 h-9 border-2 border-[#2d2d2d] bg-white flex items-center justify-center shrink-0"
                    style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
                  >
                    <Icon className="w-4 h-4 text-[#2d2d2d]" strokeWidth={2.5} />
                  </span>
                </div>
                <div>
                  <div className="font-heading text-3xl md:text-4xl text-[#2d2d2d] tabular-nums leading-none">
                    {card.value}
                  </div>
                  <p className="text-xs md:text-sm text-[#2d2d2d]/80 mt-1">
                    {card.sub}
                  </p>
                </div>
              </SketchCard>
            );
          })}
        </div>
      </section>

      {/* Main 2-Area Desktop Layout (Main Column + Side Column) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Campaign Selector */}
          <SketchCard tone="white" shadow="soft" tagLabel="Kampanye Aktif">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <label
                  htmlFor="dash-campaign-select"
                  className="text-sm font-bold text-[#2d2d2d]/70 block"
                >
                  Pilih kampanye untuk melihat alur pada peta kerja:
                </label>
                <select
                  id="dash-campaign-select"
                  value={selectedCampaign?.id ?? ''}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="w-full sm:w-auto min-h-11 bg-[#FFFEF3] border-2 border-[#2d2d2d] px-3 py-1.5 text-base font-bold text-[#2d2d2d] cursor-pointer"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              {selectedCampaign && (
                <SketchButton
                  variant="blue"
                  size="sm"
                  icon={<ArrowRight className="w-4 h-4" strokeWidth={2.5} />}
                  onClick={() => setActivePage('campaigns')}
                >
                  Buka Detail Kampanye
                </SketchButton>
              )}
            </div>
          </SketchCard>

          {/* Mini Hand-Drawn Flowchart */}
          {selectedCampaign && (
            <WorkflowFlowchart
              activeStep={selectedCampaign.currentStep}
              campaignName={selectedCampaign.name}
              onSelectStep={(step) => {
                setCampaignStep(selectedCampaign.id, step);
                setActivePage('campaigns');
              }}
            />
          )}

          {/* Quick list of active campaigns */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl text-[#2d2d2d]">
                Daftar Kampanye Berjalan ({activeCampaigns.length})
              </h2>
              <button
                type="button"
                onClick={() => setActivePage('campaigns')}
                className="text-base font-bold text-[#EF3D8B] wavy-underline cursor-pointer"
              >
                Lihat Semua
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeCampaigns.map((camp) => {
                const count = contents.filter(
                  (cnt) => cnt.campaignId === camp.id
                ).length;
                return (
                  <SketchCard
                    key={camp.id}
                    tone={camp.id === selectedCampaign?.id ? 'yellow' : 'white'}
                    shadow="soft"
                    onClick={() => {
                      setSelectedCampaignId(camp.id);
                      setActivePage('campaigns');
                    }}
                    className="cursor-pointer space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-heading text-lg text-[#2d2d2d] leading-snug">
                        {camp.name}
                      </h3>
                      <span
                        className="px-2 py-0.5 text-xs font-bold border border-[#2d2d2d] bg-white shrink-0 tabular-nums"
                        style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                      >
                        Tahap {camp.currentStep}/11
                      </span>
                    </div>
                    <p className="text-sm text-[#2d2d2d]/80 line-clamp-2">
                      {camp.description}
                    </p>
                    <div className="text-xs font-bold text-[#2d2d2d]/70 tabular-nums">
                      {count} konten terjadwal · Target {camp.goals.kpiReach.toLocaleString('id-ID')} jangkauan
                    </div>
                  </SketchCard>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side Column: Action List + Notification Summary */}
        <div className="lg:col-span-4 space-y-5">
          <SketchCard
            tone="yellow"
            decoration="tack-pink"
            shadow="hard"
            tiltDeg={0.7}
            className="space-y-3"
          >
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#2d2d2d]" strokeWidth={2.5} />
              <h2 className="font-heading text-xl md:text-2xl text-[#2d2d2d]">
                Yang Perlu Kamu Lakukan Sekarang
              </h2>
            </div>
            <p className="text-sm text-[#2d2d2d]/80">
              Daftar prioritas untuk peran{' '}
              <strong>{role === 'staf' ? 'Staf Humas' : 'Atasan'}</strong>:
            </p>

            {actionItems.length === 0 ? (
              <div
                className="p-4 bg-white border-2 border-dashed border-[#2d2d2d] text-center text-base"
                style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
              >
                Semua tugas untuk peran ini sudah selesai dikerjakan!
              </div>
            ) : (
              <div className="space-y-2.5">
                {actionItems.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white border-2 border-[#2d2d2d] p-3 space-y-2"
                    style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-base text-[#2d2d2d] leading-snug">
                        {task.title}
                      </div>
                    </div>
                    <p className="text-xs text-[#2d2d2d]/75 line-clamp-2">
                      {task.meta}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <SketchBadge status={task.status} />
                      <button
                        type="button"
                        onClick={task.onGo}
                        className="min-h-10 px-3 py-1 border-2 border-[#2d2d2d] text-sm font-bold cursor-pointer sketch-btn-press"
                        style={{
                          borderRadius: WOBBLY_RADIUS.wobblyTag,
                          background: GRADIENTS.pink,
                        }}
                      >
                        {task.actionLabel} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SketchCard>

          <SketchCard tone="white" shadow="soft" tagLabel="Peringatan Terbaru">
            {notifications.length === 0 ? (
              <p className="text-sm text-[#2d2d2d]/70">
                Tidak ada notifikasi baru saat ini.
              </p>
            ) : (
              <ul className="space-y-2">
                {notifications.slice(0, 4).map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (n.campaignId) setSelectedCampaignId(n.campaignId);
                        setActivePage(n.targetPage);
                      }}
                      className="w-full text-left p-2.5 border border-dashed border-[#2d2d2d]/50 hover:bg-[#FFFEF3] cursor-pointer transition-colors"
                      style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                    >
                      <div className="text-sm font-bold text-[#2d2d2d]">
                        {n.title}
                      </div>
                      <div className="text-xs text-[#2d2d2d]/75 line-clamp-1">
                        {n.message}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </SketchCard>
        </div>
      </div>
    </div>
  );
};
