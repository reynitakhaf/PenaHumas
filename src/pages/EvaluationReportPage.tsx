import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, Copy, Printer } from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { EmptyState } from '../components/ui/EmptyState';
import { SelesaiStamp } from '../components/ui/SelesaiStamp';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchTextarea } from '../components/ui/SketchInput';
import { formatIndonesianDate, toISODate } from '../utils/workflow';

export const EvaluationReportPage: React.FC = () => {
  const {
    role,
    campaigns,
    contents,
    selectedCampaign,
    setSelectedCampaignId,
    saveCampaignEvaluation,
    completeCampaign,
    pushToast,
    setActivePage,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const [whatWorked, setWhatWorked] = useState('');
  const [whatLacked, setWhatLacked] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [nextRecommendations, setNextRecommendations] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!selectedCampaign) return;
    setWhatWorked(selectedCampaign.evaluation?.whatWorked ?? '');
    setWhatLacked(selectedCampaign.evaluation?.whatLacked ?? '');
    setLessonsLearned(selectedCampaign.evaluation?.lessonsLearned ?? '');
    setNextRecommendations(
      selectedCampaign.evaluation?.nextRecommendations ?? ''
    );
  }, [selectedCampaign]);

  const campContents = useMemo(
    () => contents.filter((c) => c.campaignId === selectedCampaign?.id),
    [contents, selectedCampaign?.id]
  );

  const summaryStats = useMemo(() => {
    const measured = campContents.filter((c) => Boolean(c.metrics));
    const totalReach = measured.reduce(
      (sum, c) => sum + (c.metrics?.reach ?? 0),
      0
    );
    const totalClicks = measured.reduce(
      (sum, c) => sum + (c.metrics?.clicks ?? 0),
      0
    );
    const avgER =
      measured.length > 0
        ? (
            measured.reduce(
              (sum, c) => sum + (c.metrics?.engagementRate ?? 0),
              0
            ) / measured.length
          ).toFixed(2)
        : '0';
    return {
      totalContents: campContents.length,
      measuredCount: measured.length,
      totalReach,
      totalClicks,
      avgER,
    };
  }, [campContents]);

  if (!selectedCampaign) {
    return (
      <EmptyState
        title="Pilih kampanye terlebih dahulu"
        description="Buka atau buat kampanye untuk mengisi evaluasi dan mencetak laporan."
      />
    );
  }

  const isCompleted = selectedCampaign.status === 'Selesai';

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatWorked.trim() || !lessonsLearned.trim()) {
      pushToast(
        'Mohon isi minimal poin "Apa yang berhasil" dan "Pelajaran utama".',
        'pink'
      );
      return;
    }
    saveCampaignEvaluation(selectedCampaign.id, {
      whatWorked: whatWorked.trim(),
      whatLacked: whatLacked.trim() || '-',
      lessonsLearned: lessonsLearned.trim(),
      nextRecommendations: nextRecommendations.trim() || '-',
      evaluatedAt: toISODate(new Date()),
      evaluator: 'Tim Humas PenaHumas',
    });
  };

  const handleCopySummary = async () => {
    const text = [
      `LAPORAN KAMPANYE KEHUMASAN — ${selectedCampaign.name}`,
      `Status: ${selectedCampaign.status}`,
      `Tujuan: ${selectedCampaign.goals.objective}`,
      `Target KPI: Jangkauan ${selectedCampaign.goals.kpiReach.toLocaleString('id-ID')}, ER ${selectedCampaign.goals.kpiEngagementRate}%, Klik ${selectedCampaign.goals.kpiClicks}`,
      `Capaian Aktual: ${summaryStats.totalContents} konten, Total Jangkauan ${summaryStats.totalReach.toLocaleString('id-ID')}, Rata-rata ER ${summaryStats.avgER}%, Total Klik ${summaryStats.totalClicks.toLocaleString('id-ID')}`,
      `Yang Berhasil: ${whatWorked || '-'}`,
      `Yang Kurang: ${whatLacked || '-'}`,
      `Pelajaran Utama: ${lessonsLearned || '-'}`,
      `Rekomendasi Berikutnya: ${nextRecommendations || '-'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      pushToast('Ringkasan laporan berhasil disalin ke papan klip!', 'green');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      pushToast('Gagal menyalin otomatis. Gunakan Cetak PDF.', 'yellow');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Controls (hidden on print) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div>
          <h1
            className="font-heading text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
          >
            Evaluasi & Laporan Kampanye
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Langkah 9–11: Catat pembelajaran, pratinjau laporan A4, cetak PDF, lalu selesaikan kampanye ke Arsip.
          </p>
        </div>

        <select
          aria-label="Pilih kampanye laporan"
          value={selectedCampaign.id}
          onChange={(e) => setSelectedCampaignId(e.target.value)}
          className="min-h-12 bg-white border-2 border-[#2d2d2d] px-3 py-2 text-base font-bold cursor-pointer"
          style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
        >
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.status})
            </option>
          ))}
        </select>
      </div>

      {/* Step 9: Evaluation Form (hidden on print) */}
      <SketchCard
        tone="white"
        shadow="soft"
        tagLabel="Langkah 9: Formulir Evaluasi Kampanye"
        className="no-print"
      >
        <form onSubmit={handleSaveEvaluation} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SketchTextarea
              label="Apa yang Berhasil?"
              required
              placeholder="Contoh: Konten infografis dan video singkat di Jam Emas 19:00 paling banyak disimpan..."
              value={whatWorked}
              onChange={(e) => setWhatWorked(e.target.value)}
              disabled={role !== 'staf' || isCompleted}
            />
            <SketchTextarea
              label="Apa yang Masih Kurang?"
              placeholder="Contoh: Siaran pers tertulis perlu dikirim lebih awal..."
              value={whatLacked}
              onChange={(e) => setWhatLacked(e.target.value)}
              disabled={role !== 'staf' || isCompleted}
            />
            <SketchTextarea
              label="Pelajaran Utama (Lessons Learned)"
              required
              placeholder="Intisari pembelajaran untuk tim kehumasan..."
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              disabled={role !== 'staf' || isCompleted}
            />
            <SketchTextarea
              label="Rekomendasi Kampanye Berikutnya"
              placeholder="Langkah perbaikan konkret untuk kampanye mendatang..."
              value={nextRecommendations}
              onChange={(e) => setNextRecommendations(e.target.value)}
              disabled={role !== 'staf' || isCompleted}
            />
          </div>

          {role === 'staf' && !isCompleted && (
            <div className="flex flex-wrap justify-end gap-3">
              <SketchButton type="submit" variant="blue" fullWidth={isMobile}>
                Simpan Evaluasi & Perbarui Laporan
              </SketchButton>
            </div>
          )}
        </form>
      </SketchCard>

      {/* Step 10 & 11: Action bar for Report & Complete (hidden on print) */}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap gap-2">
          <SketchButton
            variant="yellow"
            icon={<Printer className="w-5 h-5" strokeWidth={2.5} />}
            onClick={() => window.print()}
            fullWidth={isMobile}
          >
            Cetak / Simpan PDF
          </SketchButton>
          <SketchButton
            variant="blue"
            icon={
              copied ? (
                <Check className="w-5 h-5" strokeWidth={2.5} />
              ) : (
                <Copy className="w-5 h-5" strokeWidth={2.5} />
              )
            }
            onClick={handleCopySummary}
            fullWidth={isMobile}
          >
            {copied ? 'Ringkasan Disalin!' : 'Salin Ringkasan'}
          </SketchButton>
        </div>

        {!isCompleted ? (
          <SketchButton
            variant="pink"
            disabled={role !== 'staf'}
            title={
              role !== 'staf'
                ? 'Hanya Staf Humas yang dapat menyelesaikan kampanye'
                : undefined
            }
            icon={<Award className="w-5 h-5" strokeWidth={2.5} />}
            onClick={() => {
              completeCampaign(selectedCampaign.id);
              setActivePage('archive');
            }}
            fullWidth={isMobile}
          >
            Tandai SELESAI & Arsipkan
          </SketchButton>
        ) : (
          <SelesaiStamp
            size="sm"
            dateLabel={
              selectedCampaign.completedAt
                ? formatIndonesianDate(selectedCampaign.completedAt)
                : undefined
            }
          />
        )}
      </div>

      {/* Step 10: A4 Printable Report Preview */}
      <article
        className="print-container bg-white border-[3px] border-[#2d2d2d] p-5 md:p-8 space-y-6"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyMd,
          boxShadow: '6px 6px 0px #2d2d2d',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#2d2d2d] pb-4">
          <div>
            <p className="text-xs font-bold text-[#EF3D8B] tracking-wide">
              LAPORAN RESMI KAMPANYE KEHUMASAN · PENAHUMAS
            </p>
            <h2 className="font-heading text-2xl md:text-3xl text-[#2d2d2d] mt-1">
              {selectedCampaign.name}
            </h2>
            <p className="text-sm text-[#2d2d2d]/75 mt-1">
              Dibuat: {formatIndonesianDate(selectedCampaign.createdAt)} · Status:{' '}
              <strong>{selectedCampaign.status}</strong>
            </p>
          </div>
          {isCompleted && (
            <SelesaiStamp
              size="lg"
              dateLabel={
                selectedCampaign.completedAt
                  ? formatIndonesianDate(selectedCampaign.completedAt)
                  : undefined
              }
            />
          )}
        </div>

        {/* Section 1: Tujuan & Audiens */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="font-heading text-xl text-[#2d2d2d]">
            1. Tujuan, Target Audiens & Patokan KPI
          </h3>
          <p className="text-base text-[#2d2d2d]">
            {selectedCampaign.goals.objective}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-sm">
            <div className="p-3 border border-[#2d2d2d] bg-[#FFFEF3]">
              <div className="font-bold">Usia Audiens</div>
              <div>{selectedCampaign.goals.audienceAge}</div>
            </div>
            <div className="p-3 border border-[#2d2d2d] bg-[#FFFEF3]">
              <div className="font-bold">Platform Target</div>
              <div>{selectedCampaign.goals.targetPlatforms.join(', ')}</div>
            </div>
            <div className="p-3 border border-[#2d2d2d] bg-[#FFFEF3] tabular-nums">
              <div className="font-bold">Target KPI per Konten</div>
              <div>
                {selectedCampaign.goals.kpiReach.toLocaleString('id-ID')} jangkauan ·{' '}
                {selectedCampaign.goals.kpiEngagementRate}% ER ·{' '}
                {selectedCampaign.goals.kpiClicks} klik
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Rekap Performa */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="font-heading text-xl text-[#2d2d2d]">
            2. Ringkasan Performa Konten
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
            {[
              { label: 'Total Konten', val: summaryStats.totalContents },
              {
                label: 'Total Jangkauan',
                val: summaryStats.totalReach.toLocaleString('id-ID'),
              },
              { label: 'Rata-rata ER', val: `${summaryStats.avgER}%` },
              {
                label: 'Total Klik',
                val: summaryStats.totalClicks.toLocaleString('id-ID'),
              },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="p-3 border-2 border-[#2d2d2d]"
                style={{
                  background:
                    i === 0
                      ? GRADIENTS.yellow
                      : i === 1
                        ? GRADIENTS.blue
                        : i === 2
                          ? GRADIENTS.green
                          : GRADIENTS.pinkSoft,
                }}
              >
                <div className="text-xs font-bold">{stat.label}</div>
                <div className="font-heading text-2xl tabular-nums">
                  {stat.val}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Daftar Kalender & Metrik */}
        <section className="space-y-2">
          <h3 className="font-heading text-xl text-[#2d2d2d]">
            3. Rincian Jadwal & Capaian Konten
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-[#2d2d2d] text-sm">
              <thead>
                <tr className="bg-[#FFFEF3]">
                  <th className="border border-[#2d2d2d] px-3 py-2 text-left">
                    Judul Konten
                  </th>
                  <th className="border border-[#2d2d2d] px-3 py-2 text-left">
                    Platform
                  </th>
                  <th className="border border-[#2d2d2d] px-3 py-2 text-left">
                    Jadwal
                  </th>
                  <th className="border border-[#2d2d2d] px-3 py-2 text-right">
                    Jangkauan
                  </th>
                  <th className="border border-[#2d2d2d] px-3 py-2 text-right">
                    ER
                  </th>
                </tr>
              </thead>
              <tbody>
                {campContents.map((c) => (
                  <tr key={c.id}>
                    <td className="border border-[#2d2d2d] px-3 py-2">
                      {c.title}
                    </td>
                    <td className="border border-[#2d2d2d] px-3 py-2">
                      {c.platform}
                    </td>
                    <td className="border border-[#2d2d2d] px-3 py-2 tabular-nums">
                      {formatIndonesianDate(c.scheduledDate)} {c.scheduledTime}
                    </td>
                    <td className="border border-[#2d2d2d] px-3 py-2 text-right tabular-nums">
                      {c.metrics
                        ? c.metrics.reach.toLocaleString('id-ID')
                        : '-'}
                    </td>
                    <td className="border border-[#2d2d2d] px-3 py-2 text-right tabular-nums">
                      {c.metrics ? `${c.metrics.engagementRate}%` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Hasil Evaluasi */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="font-heading text-xl text-[#2d2d2d]">
            4. Hasil Evaluasi & Rekomendasi
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="p-3 border border-[#2d2d2d] bg-[#E8F7D0]/45">
              <div className="font-bold">Hal yang Berhasil:</div>
              <p className="mt-1">{whatWorked || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border border-[#2d2d2d] bg-[#FAD0E4]/35">
              <div className="font-bold">Hal yang Perlu Ditingkatkan:</div>
              <p className="mt-1">{whatLacked || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border border-[#2d2d2d] bg-[#FFFEF3]">
              <div className="font-bold">Pelajaran Utama:</div>
              <p className="mt-1">{lessonsLearned || 'Belum diisi'}</p>
            </div>
            <div className="p-3 border border-[#2d2d2d] bg-[#E0E8FA]/50">
              <div className="font-bold">Rekomendasi Berikutnya:</div>
              <p className="mt-1">{nextRecommendations || 'Belum diisi'}</p>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};
