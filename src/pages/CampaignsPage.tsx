import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  Plus,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { GRADIENTS, PLATFORMS, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { ContentItem, Platform } from '../types/penahumas';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveModal } from '../components/ui/ResponsiveModal';
import { SelesaiStamp } from '../components/ui/SelesaiStamp';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchInput, SketchTextarea } from '../components/ui/SketchInput';
import { CampaignStepper } from '../components/workflow/CampaignStepper';
import { ContentEditorModal } from '../components/workflow/ContentEditorModal';
import { HeatmapSketch } from '../components/workflow/HeatmapSketch';
import {
  formatIndonesianDate,
  isDueToPublish,
  isWithinGoldenHour,
} from '../utils/workflow';

interface CampaignsPageProps {
  onNewCampaign: () => void;
}

export const CampaignsPage: React.FC<CampaignsPageProps> = ({
  onNewCampaign,
}) => {
  const {
    role,
    campaigns,
    contents,
    selectedCampaign,
    setSelectedCampaignId,
    setCampaignStep,
    updateCampaignGoals,
    updateCampaignActiveHours,
    submitForApproval,
    approveContent,
    rejectContentSchedule,
    queueForPublish,
    markAsPublished,
    setActivePage,
    searchQuery,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const [viewedStep, setViewedStep] = useState<number>(
    selectedCampaign?.currentStep ?? 4
  );

  useEffect(() => {
    if (selectedCampaign) {
      setViewedStep(selectedCampaign.currentStep);
    }
  }, [selectedCampaign?.id]);

  // Step 2: Goals editable state
  const [objective, setObjective] = useState('');
  const [audienceAge, setAudienceAge] = useState('');
  const [audienceInterests, setAudienceInterests] = useState('');
  const [targetPlatforms, setTargetPlatforms] = useState<Platform[]>([]);
  const [kpiReach, setKpiReach] = useState('15000');
  const [kpiER, setKpiER] = useState('4.5');
  const [kpiClicks, setKpiClicks] = useState('450');

  useEffect(() => {
    if (!selectedCampaign) return;
    setObjective(selectedCampaign.goals.objective);
    setAudienceAge(selectedCampaign.goals.audienceAge);
    setAudienceInterests(selectedCampaign.goals.audienceInterests);
    setTargetPlatforms(selectedCampaign.goals.targetPlatforms);
    setKpiReach(String(selectedCampaign.goals.kpiReach));
    setKpiER(String(selectedCampaign.goals.kpiEngagementRate));
    setKpiClicks(String(selectedCampaign.goals.kpiClicks));
  }, [selectedCampaign]);

  // Modals for content creation / revision / rejection
  const [contentModalOpen, setContentModalOpen] = useState(false);
  const [contentModalMode, setContentModalMode] = useState<
    'create' | 'revise-schedule' | 'revise-content'
  >('create');
  const [editingContent, setEditingContent] = useState<ContentItem | null>(
    null
  );
  const [rejectTarget, setRejectTarget] = useState<ContentItem | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [historyTarget, setHistoryTarget] = useState<ContentItem | null>(null);

  const visibleCampaigns = useMemo(
    () =>
      campaigns.filter(
        (c) =>
          !searchQuery.trim() ||
          c.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [campaigns, searchQuery]
  );

  const campaignContents = useMemo(
    () =>
      contents.filter((c) => c.campaignId === selectedCampaign?.id),
    [contents, selectedCampaign?.id]
  );

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    updateCampaignGoals(selectedCampaign.id, {
      objective: objective.trim(),
      audienceAge: audienceAge.trim(),
      audienceInterests: audienceInterests.trim(),
      targetPlatforms:
        targetPlatforms.length > 0 ? targetPlatforms : ['Instagram'],
      kpiReach: Math.max(100, Number(kpiReach) || 10000),
      kpiEngagementRate: Math.max(0.1, Number(kpiER) || 4.0),
      kpiClicks: Math.max(1, Number(kpiClicks) || 200),
    });
    setViewedStep(3);
  };

  if (!selectedCampaign) {
    return (
      <EmptyState
        title="Belum ada kampanye konten"
        description="Mulai proyek kehumasan pertamamu dengan menentukan tujuan, audiens, dan kalender konten."
        actionLabel={role === 'staf' ? 'Buat Kampanye Pertama' : undefined}
        onAction={role === 'staf' ? onNewCampaign : undefined}
      />
    );
  }

  const isCompleted = selectedCampaign.status === 'Selesai';

  return (
    <div className="space-y-6">
      {/* Header + Campaign selector strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1
            className="font-heading text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
          >
            Kampanye & Alur Kerja
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Ikuti 11 langkah berurutan dari perencanaan hingga arsip selesai.
          </p>
        </div>

        {role === 'staf' && (
          <SketchButton
            variant="pink"
            fullWidth={isMobile}
            icon={<Plus className="w-5 h-5" strokeWidth={3} />}
            onClick={onNewCampaign}
          >
            Kampanye Baru
          </SketchButton>
        )}
      </div>

      {/* Campaign Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 sketch-scroll">
        {visibleCampaigns.map((camp) => {
          const active = camp.id === selectedCampaign.id;
          return (
            <button
              key={camp.id}
              type="button"
              onClick={() => setSelectedCampaignId(camp.id)}
              className={`min-h-12 px-4 py-2 border-2 border-[#2d2d2d] text-left shrink-0 cursor-pointer transition-transform duration-100 sketch-btn-press ${
                active ? 'font-bold' : 'bg-white opacity-85'
              }`}
              style={{
                borderRadius: WOBBLY_RADIUS.wobblySm,
                background: active
                  ? camp.status === 'Selesai'
                    ? GRADIENTS.green
                    : GRADIENTS.yellow
                  : '#FFFFFF',
                boxShadow: active ? '3px 3px 0px #2d2d2d' : 'none',
              }}
            >
              <div className="text-base text-[#2d2d2d] whitespace-nowrap">
                {camp.name}
              </div>
              <div className="text-xs text-[#2d2d2d]/75">
                {camp.status} · Tahap {camp.currentStep}/11
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Campaign Summary Banner */}
      <SketchCard
        tone={isCompleted ? 'green' : 'white'}
        decoration="tape"
        shadow="hard"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-2xl text-[#2d2d2d]">
                {selectedCampaign.name}
              </h2>
              {isCompleted && (
                <SelesaiStamp
                  size="sm"
                  animate={false}
                  dateLabel={
                    selectedCampaign.completedAt
                      ? formatIndonesianDate(selectedCampaign.completedAt)
                      : undefined
                  }
                />
              )}
            </div>
            <p className="text-base text-[#2d2d2d]/85">
              {selectedCampaign.description}
            </p>
            <p className="text-sm font-bold text-[#2d2d2d]/75 tabular-nums">
              Target KPI: Jangkauan {selectedCampaign.goals.kpiReach.toLocaleString('id-ID')} · ER {selectedCampaign.goals.kpiEngagementRate}% · Klik {selectedCampaign.goals.kpiClicks.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </SketchCard>

      {/* 11-Step Stepper */}
      <CampaignStepper
        currentStep={selectedCampaign.currentStep}
        viewedStep={viewedStep}
        onSelectStep={(step) => setViewedStep(step)}
      />

      {/* Step Content Area */}
      {viewedStep <= 2 && (
        <SketchCard
          tone="white"
          shadow="soft"
          tagLabel="Langkah 1–2: Tujuan, Audiens & Target KPI"
        >
          <form onSubmit={handleSaveGoals} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <SketchTextarea
                  label="Tujuan Kampanye"
                  required
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  disabled={role !== 'staf' || isCompleted}
                />
              </div>

              <SketchInput
                label="Target Usia Audiens"
                required
                value={audienceAge}
                onChange={(e) => setAudienceAge(e.target.value)}
                disabled={role !== 'staf' || isCompleted}
              />

              <SketchInput
                label="Minat & Karakteristik Audiens"
                value={audienceInterests}
                onChange={(e) => setAudienceInterests(e.target.value)}
                disabled={role !== 'staf' || isCompleted}
              />

              <div className="md:col-span-2 space-y-1.5">
                <span className="font-heading text-base md:text-lg text-[#2d2d2d]">
                  Platform Prioritas
                </span>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => {
                    const selected = targetPlatforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        disabled={role !== 'staf' || isCompleted}
                        onClick={() =>
                          setTargetPlatforms((prev) =>
                            prev.includes(p)
                              ? prev.filter((x) => x !== p)
                              : [...prev, p]
                          )
                        }
                        className={`min-h-11 px-3 py-1.5 border-2 border-[#2d2d2d] text-sm font-bold cursor-pointer ${
                          selected ? 'bg-[#E8F7D0]' : 'bg-white'
                        } ${role !== 'staf' || isCompleted ? 'opacity-65 cursor-not-allowed' : ''}`}
                        style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                      >
                        {selected ? '✓ ' : '+ '}
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <SketchInput
                label="Target KPI Jangkauan"
                type="number"
                inputMode="numeric"
                value={kpiReach}
                onChange={(e) => setKpiReach(e.target.value)}
                disabled={role !== 'staf' || isCompleted}
              />

              <div className="grid grid-cols-2 gap-3">
                <SketchInput
                  label="Target ER (%)"
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={kpiER}
                  onChange={(e) => setKpiER(e.target.value)}
                  disabled={role !== 'staf' || isCompleted}
                />
                <SketchInput
                  label="Target Klik"
                  type="number"
                  inputMode="numeric"
                  value={kpiClicks}
                  onChange={(e) => setKpiClicks(e.target.value)}
                  disabled={role !== 'staf' || isCompleted}
                />
              </div>
            </div>

            {role === 'staf' && !isCompleted ? (
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
                <SketchButton type="submit" variant="pink" fullWidth={isMobile}>
                  Simpan & Lanjut ke Jam Aktif
                </SketchButton>
              </div>
            ) : (
              <p className="text-sm font-bold text-[#2d2d2d]/70">
                Mode baca saja ({role === 'atasan' ? 'Khusus Staf Humas yang mengubah tujuan kampanye' : 'Kampanye telah selesai'}).
              </p>
            )}
          </form>
        </SketchCard>
      )}

      {viewedStep === 3 && (
        <SketchCard
          tone="white"
          shadow="soft"
          tagLabel="Langkah 3: Analisis Jam Aktif Audiens"
        >
          <div className="space-y-4">
            <HeatmapSketch
              activeHours={selectedCampaign.activeHours}
              readOnly={role !== 'staf' || isCompleted}
              onChangeGrid={(platform, grid) =>
                updateCampaignActiveHours(selectedCampaign.id, platform, grid)
              }
            />
            <div className="flex justify-end">
              <SketchButton
                variant="blue"
                fullWidth={isMobile}
                onClick={() => {
                  setCampaignStep(
                    selectedCampaign.id,
                    Math.max(selectedCampaign.currentStep, 4)
                  );
                  setViewedStep(4);
                }}
              >
                Lanjut ke Susun Kalender Konten →
              </SketchButton>
            </div>
          </div>
        </SketchCard>
      )}

      {(viewedStep === 4 || viewedStep === 5 || viewedStep === 6) && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-2xl text-[#2d2d2d]">
                {viewedStep === 4
                  ? 'Langkah 4: Daftar & Susun Konten Kampanye'
                  : viewedStep === 5
                    ? 'Langkah 5: Keputusan Persetujuan Atasan'
                    : 'Langkah 6: Antrean Terbitkan Sesuai Jadwal'}
              </h3>
              <p className="text-sm text-[#2d2d2d]/80">
                Status berjalan berurutan: Draft → Menunggu Persetujuan → Disetujui → Terjadwal → Terbit.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <SketchButton
                variant="blue"
                size="sm"
                onClick={() => setActivePage('calendar')}
              >
                Buka Tampilan Kalender
              </SketchButton>
              {role === 'staf' && !isCompleted && (
                <SketchButton
                  variant="pink"
                  size="sm"
                  icon={<Plus className="w-4 h-4" strokeWidth={3} />}
                  onClick={() => {
                    setEditingContent(null);
                    setContentModalMode('create');
                    setContentModalOpen(true);
                  }}
                >
                  Tambah Konten
                </SketchButton>
              )}
            </div>
          </div>

          {campaignContents.length === 0 ? (
            <EmptyState
              title="Belum ada konten di kampanye ini"
              description="Tambahkan rencana konten pertama lengkap dengan platform, jenis, tanggal, dan jam emas."
              actionLabel={role === 'staf' ? 'Tambah Konten Pertama' : undefined}
              onAction={
                role === 'staf'
                  ? () => {
                      setEditingContent(null);
                      setContentModalMode('create');
                      setContentModalOpen(true);
                    }
                  : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaignContents.map((item) => {
                const goldenOk = isWithinGoldenHour(
                  selectedCampaign,
                  item.platform,
                  item.scheduledTime
                );
                const due = isDueToPublish(item);

                return (
                  <SketchCard
                    key={item.id}
                    tone={item.status === 'Perlu Revisi Jadwal' ? 'pink' : 'white'}
                    shadow="hard"
                    className="flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <SketchBadge status={item.status} />
                        <span className="text-xs font-bold text-[#2d2d2d]/75">
                          {item.platform} · {item.type}
                        </span>
                      </div>

                      <h4 className="font-heading text-xl text-[#2d2d2d] leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-sm text-[#2d2d2d]/85 line-clamp-2">
                        {item.caption}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#2d2d2d] pt-1">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-4 h-4" strokeWidth={2.5} />
                          {formatIndonesianDate(item.scheduledDate)} · {item.scheduledTime}
                        </span>
                        {!goldenOk && (
                          <span
                            className="px-2 py-0.5 text-xs border border-[#2d2d2d] bg-[#FFE26F]"
                            style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                          >
                            ⚠ Di luar Jam Emas
                          </span>
                        )}
                        {due && (
                          <span
                            className="px-2 py-0.5 text-xs border-2 border-[#2d2d2d] bg-[#EF3D8B] text-white"
                            style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                          >
                            Waktunya Terbit!
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[#2d2d2d]/70">
                        PIC: <strong>{item.pic}</strong> · Versi {item.versions.length}
                      </div>

                      {/* Show latest revision note if exists */}
                      {item.revisionHistory.length > 0 && (
                        <div
                          className="p-2.5 border-2 border-dashed border-[#2d2d2d] bg-[#FFFEF3] text-xs space-y-1"
                          style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                        >
                          <div className="font-bold text-[#EF3D8B] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" strokeWidth={2.5} />
                            Revisi Putaran ke-
                            {item.revisionHistory[item.revisionHistory.length - 1]?.round}
                          </div>
                          <p className="text-[#2d2d2d]">
                            {item.revisionHistory[item.revisionHistory.length - 1]?.note}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* State machine contextual action buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t-2 border-dashed border-[#2d2d2d]/20">
                      {item.status === 'Draft' && (
                        <SketchButton
                          variant="yellow"
                          size="sm"
                          disabled={role !== 'staf'}
                          title={role !== 'staf' ? 'Khusus Staf Humas' : undefined}
                          icon={<Send className="w-4 h-4" strokeWidth={2.5} />}
                          onClick={() => submitForApproval(item.id)}
                        >
                          Ajukan Persetujuan
                        </SketchButton>
                      )}

                      {item.status === 'Menunggu Persetujuan' &&
                        (role === 'atasan' ? (
                          <>
                            <SketchButton
                              variant="green"
                              size="sm"
                              icon={<CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />}
                              onClick={() => approveContent(item.id)}
                            >
                              Setujui
                            </SketchButton>
                            <SketchButton
                              variant="pink"
                              size="sm"
                              onClick={() => {
                                setRejectTarget(item);
                                setRejectNote('');
                                setRejectError('');
                              }}
                            >
                              Tolak + Catatan
                            </SketchButton>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-[#2d2d2d]/70">
                            Menunggu keputusan Atasan (pindah peran ke Atasan untuk memutuskan).
                          </span>
                        ))}

                      {item.status === 'Perlu Revisi Jadwal' && (
                        <SketchButton
                          variant="pink"
                          size="sm"
                          disabled={role !== 'staf'}
                          title={role !== 'staf' ? 'Khusus Staf Humas' : undefined}
                          icon={<Edit3 className="w-4 h-4" strokeWidth={2.5} />}
                          onClick={() => {
                            setEditingContent(item);
                            setContentModalMode('revise-schedule');
                            setContentModalOpen(true);
                          }}
                        >
                          Revisi Jadwal & Ajukan Ulang
                        </SketchButton>
                      )}

                      {item.status === 'Disetujui' && (
                        <SketchButton
                          variant="blue"
                          size="sm"
                          disabled={role !== 'staf'}
                          title={role !== 'staf' ? 'Khusus Staf Humas' : undefined}
                          onClick={() => queueForPublish(item.id)}
                        >
                          Masukkan Antrean Terbit
                        </SketchButton>
                      )}

                      {item.status === 'Terjadwal' && (
                        <SketchButton
                          variant="green"
                          size="sm"
                          disabled={role !== 'staf'}
                          title={role !== 'staf' ? 'Khusus Staf Humas' : undefined}
                          icon={<Upload className="w-4 h-4" strokeWidth={2.5} />}
                          onClick={() => markAsPublished(item.id)}
                        >
                          Tandai Sudah Terbit
                        </SketchButton>
                      )}

                      {(item.status === 'Terbit' ||
                        item.status === 'Dipantau' ||
                        item.status === 'Perlu Revisi Konten' ||
                        item.status === 'Diunggah Ulang' ||
                        item.status === 'Target Tercapai') && (
                        <SketchButton
                          variant="blue"
                          size="sm"
                          icon={<Sparkles className="w-4 h-4" strokeWidth={2.5} />}
                          onClick={() => setActivePage('performance')}
                        >
                          Pantau di Performa →
                        </SketchButton>
                      )}

                      {item.revisionHistory.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setHistoryTarget(item)}
                          className="min-h-10 px-2.5 py-1 border-2 border-[#2d2d2d] bg-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                        >
                          <History className="w-3.5 h-3.5" strokeWidth={2.5} />
                          Riwayat ({item.revisionHistory.length})
                        </button>
                      )}
                    </div>
                  </SketchCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {(viewedStep === 7 || viewedStep === 8) && (
        <SketchCard
          tone="blue"
          shadow="hard"
          tagLabel={`Langkah ${viewedStep}: Pantau Performa & Cek Target KPI`}
        >
          <div className="space-y-3">
            <p className="text-base text-[#2d2d2d]">
              Input metrik jangkauan, impresi, like, komentar, share, dan klik untuk membandingkan capaian dengan target kampanye, lalu putuskan apakah target sudah tercapai atau perlu revisi konten.
            </p>
            <SketchButton
              variant="pink"
              fullWidth={isMobile}
              onClick={() => setActivePage('performance')}
            >
              Buka Halaman Pantau Performa & Grafik →
            </SketchButton>
          </div>
        </SketchCard>
      )}

      {viewedStep >= 9 && (
        <SketchCard
          tone="green"
          shadow="hard"
          tagLabel={`Langkah ${viewedStep}: Evaluasi, Laporan Cetak & Selesai`}
        >
          <div className="space-y-3">
            <p className="text-base text-[#2d2d2d]">
              Isi formulir evaluasi kampanye (apa yang berhasil, kurang, pelajaran, dan rekomendasi), pratinjau laporan lengkap siap cetak PDF A4, dan beri stempel pink SELESAI untuk diarsipkan.
            </p>
            <SketchButton
              variant="pink"
              fullWidth={isMobile}
              onClick={() => setActivePage('evaluation')}
            >
              Buka Evaluasi & Laporan Kampanye →
            </SketchButton>
          </div>
        </SketchCard>
      )}

      {/* Create / Revise Content Modal */}
      <ContentEditorModal
        open={contentModalOpen}
        onClose={() => setContentModalOpen(false)}
        campaign={selectedCampaign}
        editingContent={editingContent}
        mode={contentModalMode}
      />

      {/* Reject + Note Modal */}
      <ResponsiveModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Tolak Jadwal & Tulis Catatan Revisi"
        subtitle={rejectTarget?.title}
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <SketchButton variant="white" onClick={() => setRejectTarget(null)}>
              Batal
            </SketchButton>
            <SketchButton
              variant="pink"
              onClick={() => {
                if (!rejectNote.trim()) {
                  setRejectError('Atasan wajib menulis catatan revisi saat menolak.');
                  return;
                }
                if (rejectTarget) {
                  rejectContentSchedule(rejectTarget.id, rejectNote);
                  setRejectTarget(null);
                }
              }}
            >
              Kirim Penolakan & Catatan
            </SketchButton>
          </div>
        }
      >
        <SketchTextarea
          label="Catatan Revisi untuk Staf Humas"
          required
          placeholder="Jelaskan alasan penolakan atau perbaikan jadwal/caption yang diperlukan..."
          value={rejectNote}
          onChange={(e) => {
            setRejectNote(e.target.value);
            setRejectError('');
          }}
          error={rejectError}
          rows={4}
        />
      </ResponsiveModal>

      {/* Revision History Modal */}
      <ResponsiveModal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title="Riwayat Putaran Revisi & Versi"
        subtitle={historyTarget?.title}
      >
        {historyTarget && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-heading text-lg text-[#2d2d2d]">
                Catatan Revisi ({historyTarget.revisionHistory.length})
              </h4>
              {historyTarget.revisionHistory.map((rev, i) => (
                <div
                  key={i}
                  className="p-3 border-2 border-[#2d2d2d] bg-[#FFFEF3]"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#EF3D8B]">
                    <span>
                      Putaran ke-{rev.round} ({rev.type === 'jadwal' ? 'Revisi Jadwal' : 'Revisi Konten'})
                    </span>
                    <span className="text-[#2d2d2d]/70">
                      {formatIndonesianDate(rev.date)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#2d2d2d] mt-1">
                    Oleh: {rev.reviewer}
                  </p>
                  <p className="text-sm text-[#2d2d2d] mt-0.5">{rev.note}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="font-heading text-lg text-[#2d2d2d]">
                Riwayat Versi Konten ({historyTarget.versions.length})
              </h4>
              {historyTarget.versions.map((ver) => (
                <div
                  key={ver.version}
                  className="p-3 border-2 border-dashed border-[#2d2d2d] bg-white text-sm"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                >
                  <div className="font-bold text-[#2d2d2d]">
                    Versi {ver.version} · {formatIndonesianDate(ver.updatedAt)}
                  </div>
                  <div className="text-xs text-[#2d2d2d]/75">{ver.summary}</div>
                  <div className="text-xs font-bold mt-1">
                    Jadwal: {formatIndonesianDate(ver.scheduledDate)} {ver.scheduledTime}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
