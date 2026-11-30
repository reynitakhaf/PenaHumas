import React, { useMemo, useState } from 'react';
import {
  BarChart2,
  CheckCircle2,
  Edit3,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { ContentItem } from '../types/penahumas';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveModal } from '../components/ui/ResponsiveModal';
import { ResponsiveTable, TableColumn } from '../components/ui/ResponsiveTable';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchInput, SketchTextarea } from '../components/ui/SketchInput';
import { ContentEditorModal } from '../components/workflow/ContentEditorModal';
import { PerformanceCharts } from '../components/workflow/PerformanceCharts';
import { calculateEngagementRate, isKpiAchieved } from '../utils/workflow';

export const PerformancePage: React.FC = () => {
  const {
    role,
    campaigns,
    contents,
    selectedCampaign,
    setSelectedCampaignId,
    recordMetrics,
    markTargetAchieved,
    flagContentRevision,
    resumeMonitoring,
    searchQuery,
  } = useApp();
  const { isMobile } = useBreakpoint();

  const [metricTarget, setMetricTarget] = useState<ContentItem | null>(null);
  const [metricStep, setMetricStep] = useState<1 | 2>(1);
  const [reach, setReach] = useState('');
  const [impressions, setImpressions] = useState('');
  const [likes, setLikes] = useState('');
  const [comments, setComments] = useState('');
  const [shares, setShares] = useState('');
  const [clicks, setClicks] = useState('');

  const [reviseTarget, setReviseTarget] = useState<ContentItem | null>(null);
  const [flagTarget, setFlagTarget] = useState<ContentItem | null>(null);
  const [flagNote, setFlagNote] = useState('');

  const monitorableContents = useMemo(() => {
    const validStatuses = new Set([
      'Terbit',
      'Dipantau',
      'Perlu Revisi Konten',
      'Diunggah Ulang',
      'Target Tercapai',
      'Dievaluasi',
      'Selesai',
    ]);
    return contents.filter((c) => {
      if (!validStatuses.has(c.status)) return false;
      if (selectedCampaign && c.campaignId !== selectedCampaign.id) return false;
      if (
        searchQuery.trim() &&
        !c.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [contents, selectedCampaign, searchQuery]);

  const openMetricsModal = (item: ContentItem) => {
    setMetricTarget(item);
    setMetricStep(1);
    setReach(String(item.metrics?.reach ?? 12000));
    setImpressions(String(item.metrics?.impressions ?? 15500));
    setLikes(String(item.metrics?.likes ?? 420));
    setComments(String(item.metrics?.comments ?? 48));
    setShares(String(item.metrics?.shares ?? 85));
    setClicks(String(item.metrics?.clicks ?? 310));
  };

  const previewER = useMemo(() => {
    return calculateEngagementRate({
      reach: Number(reach) || 0,
      impressions: Number(impressions) || 0,
      likes: Number(likes) || 0,
      comments: Number(comments) || 0,
      shares: Number(shares) || 0,
    });
  }, [reach, impressions, likes, comments, shares]);

  const handleSaveMetrics = () => {
    if (!metricTarget) return;
    recordMetrics(metricTarget.id, {
      reach: Math.max(0, Number(reach) || 0),
      impressions: Math.max(0, Number(impressions) || 0),
      likes: Math.max(0, Number(likes) || 0),
      comments: Math.max(0, Number(comments) || 0),
      shares: Math.max(0, Number(shares) || 0),
      clicks: Math.max(0, Number(clicks) || 0),
    });
    setMetricTarget(null);
  };

  const columns: TableColumn<ContentItem>[] = [
    {
      key: 'title',
      header: 'Konten & Platform',
      render: (row) => (
        <div className="space-y-1">
          <div className="font-heading text-base md:text-lg text-[#2d2d2d]">
            {row.title}
          </div>
          <div className="text-xs font-bold text-[#2d2d2d]/70">
            {row.platform} · Versi {row.versions.length}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <SketchBadge status={row.status} />,
    },
    {
      key: 'reach',
      header: 'Jangkauan',
      align: 'right',
      render: (row) =>
        row.metrics ? row.metrics.reach.toLocaleString('id-ID') : 'Belum diisi',
    },
    {
      key: 'er',
      header: 'Eng. Rate',
      align: 'right',
      render: (row) =>
        row.metrics ? `${row.metrics.engagementRate}%` : '-',
    },
    {
      key: 'clicks',
      header: 'Klik',
      align: 'right',
      render: (row) =>
        row.metrics ? row.metrics.clicks.toLocaleString('id-ID') : '-',
    },
    {
      key: 'kpi',
      header: 'Indikator KPI',
      align: 'center',
      render: (row) => {
        if (!row.metrics) {
          return (
            <span className="text-xs font-bold text-[#2d2d2d]/60">
              Menunggu Metrik
            </span>
          );
        }
        const ok = isKpiAchieved(row, selectedCampaign);
        return (
          <span
            className="inline-block px-2.5 py-0.5 border-2 border-[#2d2d2d] text-xs font-bold text-[#2d2d2d] whitespace-nowrap"
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyTag,
              background: ok ? GRADIENTS.green : GRADIENTS.pink,
            }}
          >
            {ok ? 'Target Tercapai' : 'Belum Tercapai'}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      mobileHide: true,
      render: (row) => renderRowActions(row),
    },
  ];

  const renderRowActions = (row: ContentItem) => {
    if (role !== 'staf') {
      return (
        <span className="text-xs font-bold text-[#2d2d2d]/65">
          Khusus Staf Humas
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {(row.status === 'Terbit' || row.status === 'Dipantau') && (
          <SketchButton
            variant="blue"
            size="sm"
            icon={<BarChart2 className="w-4 h-4" strokeWidth={2.5} />}
            onClick={() => openMetricsModal(row)}
          >
            Input Metrik
          </SketchButton>
        )}

        {row.status === 'Dipantau' && row.metrics && (
          <>
            <SketchButton
              variant="green"
              size="sm"
              icon={<CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />}
              onClick={() => markTargetAchieved(row.id)}
            >
              Tercapai
            </SketchButton>
            <SketchButton
              variant="pink"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" strokeWidth={2.5} />}
              onClick={() => {
                setFlagTarget(row);
                setFlagNote(
                  'Performa belum mencapai target KPI. Perlu revisi caption/visual dan penjadwalan ulang.'
                );
              }}
            >
              Perlu Revisi
            </SketchButton>
          </>
        )}

        {row.status === 'Perlu Revisi Konten' && (
          <SketchButton
            variant="pink"
            size="sm"
            icon={<Edit3 className="w-4 h-4" strokeWidth={2.5} />}
            onClick={() => setReviseTarget(row)}
          >
            Revisi & Unggah Ulang
          </SketchButton>
        )}

        {row.status === 'Diunggah Ulang' && (
          <SketchButton
            variant="blue"
            size="sm"
            icon={<RefreshCw className="w-4 h-4" strokeWidth={2.5} />}
            onClick={() => resumeMonitoring(row.id)}
          >
            Pantau Ulang
          </SketchButton>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1
            className="font-heading text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
          >
            Pantau Performa Konten
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            Langkah 7 & 8: Input metrik manual, hitung Engagement Rate otomatis, dan evaluasi pencapaian target KPI.
          </p>
        </div>

        <select
          aria-label="Pilih kampanye"
          value={selectedCampaign?.id ?? ''}
          onChange={(e) => setSelectedCampaignId(e.target.value)}
          className="min-h-12 bg-white border-2 border-[#2d2d2d] px-3 py-2 text-base font-bold cursor-pointer"
          style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
        >
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Target KPI reminder */}
      {selectedCampaign && (
        <SketchCard tone="yellow" shadow="soft">
          <div className="flex flex-wrap items-center justify-between gap-2 text-base">
            <span className="font-heading text-lg">
              Patokan Target KPI ({selectedCampaign.name}):
            </span>
            <div className="flex flex-wrap gap-3 font-bold tabular-nums text-sm md:text-base">
              <span>
                Jangkauan ≥ {selectedCampaign.goals.kpiReach.toLocaleString('id-ID')}
              </span>
              <span>·</span>
              <span>ER ≥ {selectedCampaign.goals.kpiEngagementRate}%</span>
              <span>·</span>
              <span>
                Klik ≥ {selectedCampaign.goals.kpiClicks.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </SketchCard>
      )}

      {/* Charts */}
      <PerformanceCharts
        contents={monitorableContents}
        campaign={selectedCampaign}
      />

      {/* Responsive Table */}
      {monitorableContents.length === 0 ? (
        <EmptyState
          variant="chart"
          title="Belum ada konten yang terbit di kampanye ini"
          description="Konten yang sudah ditandai Sudah Terbit akan muncul di sini untuk dipantau performanya."
        />
      ) : (
        <ResponsiveTable
          data={monitorableContents}
          columns={columns}
          keyExtractor={(r) => r.id}
          renderMobileFooter={(r) => renderRowActions(r)}
        />
      )}

      {/* Input Metrics Modal (2-step wizard on mobile, 2-col on tablet/desktop) */}
      <ResponsiveModal
        open={Boolean(metricTarget)}
        onClose={() => setMetricTarget(null)}
        title="Input Metrik Performa Konten"
        subtitle={
          isMobile
            ? `Langkah ${metricStep} dari 2 — ${metricTarget?.title ?? ''}`
            : metricTarget?.title
        }
        footer={
          isMobile ? (
            <div className="flex gap-2">
              {metricStep === 2 && (
                <SketchButton
                  variant="white"
                  onClick={() => setMetricStep(1)}
                  className="flex-1"
                >
                  Kembali
                </SketchButton>
              )}
              {metricStep === 1 ? (
                <SketchButton
                  variant="blue"
                  fullWidth
                  onClick={() => setMetricStep(2)}
                >
                  Lanjut ke Interaksi
                </SketchButton>
              ) : (
                <SketchButton
                  variant="pink"
                  onClick={handleSaveMetrics}
                  className="flex-1"
                >
                  Simpan Metrik
                </SketchButton>
              )}
            </div>
          ) : (
            <div className="flex justify-end gap-2">
              <SketchButton
                variant="white"
                onClick={() => setMetricTarget(null)}
              >
                Batal
              </SketchButton>
              <SketchButton variant="pink" onClick={handleSaveMetrics}>
                Simpan & Hitung KPI
              </SketchButton>
            </div>
          )
        }
      >
        <div className="space-y-4">
          {(!isMobile || metricStep === 1) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SketchInput
                label="Jangkauan (Reach)"
                type="number"
                inputMode="numeric"
                min={0}
                value={reach}
                onChange={(e) => setReach(e.target.value)}
              />
              <SketchInput
                label="Impresi (Impressions)"
                type="number"
                inputMode="numeric"
                min={0}
                value={impressions}
                onChange={(e) => setImpressions(e.target.value)}
              />
            </div>
          )}

          {(!isMobile || metricStep === 2) && (
            <div className="grid grid-cols-2 gap-4">
              <SketchInput
                label="Jumlah Like"
                type="number"
                inputMode="numeric"
                min={0}
                value={likes}
                onChange={(e) => setLikes(e.target.value)}
              />
              <SketchInput
                label="Jumlah Komentar"
                type="number"
                inputMode="numeric"
                min={0}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
              <SketchInput
                label="Jumlah Share"
                type="number"
                inputMode="numeric"
                min={0}
                value={shares}
                onChange={(e) => setShares(e.target.value)}
              />
              <SketchInput
                label="Jumlah Klik Tautan"
                type="number"
                inputMode="numeric"
                min={0}
                value={clicks}
                onChange={(e) => setClicks(e.target.value)}
              />
            </div>
          )}

          <div
            className="p-3 border-2 border-[#2d2d2d] flex items-center justify-between text-base font-bold"
            style={{
              background: GRADIENTS.blue,
              borderRadius: WOBBLY_RADIUS.wobblySm,
            }}
          >
            <span>Engagement Rate Otomatis:</span>
            <span className="text-xl tabular-nums">{previewER}%</span>
          </div>
        </div>
      </ResponsiveModal>

      {/* Flag Content Revision Modal */}
      <ResponsiveModal
        open={Boolean(flagTarget)}
        onClose={() => setFlagTarget(null)}
        title="Tandai Perlu Revisi Konten"
        subtitle={flagTarget?.title}
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <SketchButton variant="white" onClick={() => setFlagTarget(null)}>
              Batal
            </SketchButton>
            <SketchButton
              variant="pink"
              onClick={() => {
                if (flagTarget) {
                  flagContentRevision(
                    flagTarget.id,
                    flagNote || 'Performa belum mencapai target KPI'
                  );
                  setFlagTarget(null);
                }
              }}
            >
              Simpan Status Revisi
            </SketchButton>
          </div>
        }
      >
        <SketchTextarea
          label="Catatan Perbaikan Konten"
          value={flagNote}
          onChange={(e) => setFlagNote(e.target.value)}
          rows={3}
        />
      </ResponsiveModal>

      {/* Revise & Reupload Content Modal */}
      <ContentEditorModal
        open={Boolean(reviseTarget)}
        onClose={() => setReviseTarget(null)}
        campaign={selectedCampaign}
        editingContent={reviseTarget}
        mode="revise-content"
      />
    </div>
  );
};
