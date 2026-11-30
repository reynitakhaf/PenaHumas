import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Move,
  Upload,
} from 'lucide-react';
import {
  GRADIENTS,
  PLATFORMS,
  STATUS_META,
  WOBBLY_RADIUS,
} from '../config/tokens';
import { useApp } from '../context/AppContext';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { ContentItem, ContentStatus, Platform } from '../types/penahumas';
import { EmptyState } from '../components/ui/EmptyState';
import { ResponsiveModal } from '../components/ui/ResponsiveModal';
import { SketchBadge } from '../components/ui/SketchBadge';
import { SketchButton } from '../components/ui/SketchButton';
import { SketchCard } from '../components/ui/SketchCard';
import { SketchInput } from '../components/ui/SketchInput';
import { ContentEditorModal } from '../components/workflow/ContentEditorModal';
import {
  computeGoldenHours,
  formatIndonesianDate,
  formatIndonesianDayMonth,
  getWeekDates,
  isDueToPublish,
  isWithinGoldenHour,
  toISODate,
} from '../utils/workflow';

type CalendarView = 'day' | 'week' | 'month';

export const CalendarPage: React.FC = () => {
  const {
    role,
    campaigns,
    contents,
    selectedCampaign,
    rescheduleContent,
    markAsPublished,
    queueForPublish,
    submitForApproval,
    searchQuery,
  } = useApp();
  const { device, isMobile, isDesktop } = useBreakpoint();

  const [view, setView] = useState<CalendarView>(() =>
    device === 'mobile' ? 'day' : device === 'tablet' ? 'week' : 'month'
  );

  // Sync default when breakpoint category changes if user hasn't manually overridden
  const [userPickedView, setUserPickedView] = useState(false);
  useEffect(() => {
    if (userPickedView) return;
    setView(
      device === 'mobile' ? 'day' : device === 'tablet' ? 'week' : 'month'
    );
  }, [device, userPickedView]);

  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [platformFilter, setPlatformFilter] = useState<Platform | 'Semua'>(
    'Semua'
  );
  const [statusFilter, setStatusFilter] = useState<ContentStatus | 'Semua'>(
    'Semua'
  );

  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(
    null
  );
  const [moveTarget, setMoveTarget] = useState<ContentItem | null>(null);
  const [moveDate, setMoveDate] = useState('');
  const [moveTime, setMoveTime] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const filteredContents = useMemo(() => {
    return contents.filter((c) => {
      if (platformFilter !== 'Semua' && c.platform !== platformFilter)
        return false;
      if (statusFilter !== 'Semua' && c.status !== statusFilter) return false;
      if (
        searchQuery.trim() &&
        !c.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [contents, platformFilter, statusFilter, searchQuery]);

  const anchorISO = toISODate(anchorDate);
  const weekDates = useMemo(() => getWeekDates(anchorDate), [anchorDate]);

  const monthGridDates = useMemo(() => {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const first = new Date(year, month, 1);
    const startDay = first.getDay() === 0 ? 6 : first.getDay() - 1; // Monday=0
    const start = new Date(year, month, 1 - startDay);
    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [anchorDate]);

  const shiftPeriod = (dir: -1 | 1) => {
    const next = new Date(anchorDate);
    if (view === 'day') next.setDate(next.getDate() + dir);
    else if (view === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setAnchorDate(next);
  };

  const openMoveModal = (item: ContentItem) => {
    setMoveTarget(item);
    setMoveDate(item.scheduledDate);
    setMoveTime(item.scheduledTime);
  };

  const periodLabel = useMemo(() => {
    if (view === 'day') return formatIndonesianDate(anchorISO);
    if (view === 'week') {
      return `${formatIndonesianDayMonth(toISODate(weekDates[0]))} – ${formatIndonesianDayMonth(
        toISODate(weekDates[6])
      )}`;
    }
    return new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
    }).format(anchorDate);
  }, [view, anchorISO, weekDates, anchorDate]);

  const renderStickyItem = (item: ContentItem, compact = false) => {
    const camp = campaigns.find((c) => c.id === item.campaignId);
    const goldenOk = isWithinGoldenHour(camp, item.platform, item.scheduledTime);
    const due = isDueToPublish(item);
    const isActiveDetail = selectedContent?.id === item.id;

    return (
      <div
        key={item.id}
        draggable={isDesktop && role === 'staf'}
        onDragStart={() => setDraggedId(item.id)}
        onDragEnd={() => setDraggedId(null)}
        onClick={() => setSelectedContent(item)}
        className={`border-2 border-[#2d2d2d] p-2.5 cursor-pointer transition-transform duration-100 ${
          isActiveDetail ? 'ring-3 ring-[#EF3D8B]' : ''
        }`}
        style={{
          borderRadius: WOBBLY_RADIUS.wobblySm,
          background: due
            ? GRADIENTS.pink
            : item.status === 'Disetujui' || item.status === 'Target Tercapai'
              ? GRADIENTS.green
              : item.status === 'Terjadwal' || item.status === 'Terbit'
                ? GRADIENTS.blue
                : GRADIENTS.yellow,
          boxShadow: '2px 2px 0px #2d2d2d',
        }}
      >
        <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#2d2d2d]">
          <span className="tabular-nums">{item.scheduledTime}</span>
          <span className="truncate">{item.platform}</span>
        </div>

        <div
          className={`font-heading text-[#2d2d2d] leading-snug mt-0.5 ${
            compact ? 'text-sm line-clamp-2' : 'text-base md:text-lg'
          }`}
        >
          {item.title}
        </div>

        {!compact && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <SketchBadge status={item.status} />
            <div className="flex flex-wrap items-center gap-1.5">
              {!goldenOk && (
                <span
                  className="px-2 py-0.5 text-xs font-bold border border-[#2d2d2d] bg-white inline-flex items-center gap-1"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#EF3D8B]" strokeWidth={2.5} />
                  Luar Jam Emas
                </span>
              )}
              {due && (
                <span
                  className="px-2 py-0.5 text-xs font-bold border border-[#2d2d2d] bg-[#FFFFFF]"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                >
                  Waktunya Terbit!
                </span>
              )}
            </div>
          </div>
        )}

        {!compact && role === 'staf' && (
          <div
            className="mt-2.5 pt-2 border-t border-dashed border-[#2d2d2d]/30 flex flex-wrap gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => openMoveModal(item)}
              className="min-h-11 px-3 py-1 border-2 border-[#2d2d2d] bg-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer sketch-btn-press"
              style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
            >
              <Move className="w-4 h-4" strokeWidth={2.5} />
              Pindah Jadwal
            </button>

            {item.status === 'Terjadwal' && (
              <button
                type="button"
                onClick={() => markAsPublished(item.id)}
                className="min-h-11 px-3 py-1 border-2 border-[#2d2d2d] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer sketch-btn-press"
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblyTag,
                  background: GRADIENTS.green,
                }}
              >
                <Upload className="w-4 h-4" strokeWidth={2.5} />
                Tandai Sudah Terbit
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1
            className="font-heading text-[#2d2d2d]"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)' }}
          >
            Kalender Konten Kehumasan
          </h1>
          <p className="text-base text-[#2d2d2d]/80">
            {isDesktop
              ? 'Tarik & lepas sticky note ke tanggal lain, atau klik untuk melihat detail & memindahkan jadwal.'
              : 'Gunakan tombol Pindah Jadwal pada tiap kartu untuk mengubah tanggal atau jam tayang.'}
          </p>
        </div>

        {role === 'staf' && selectedCampaign && (
          <SketchButton
            variant="pink"
            fullWidth={isMobile}
            icon={<CalendarPlus className="w-5 h-5" strokeWidth={2.5} />}
            onClick={() => setCreateOpen(true)}
          >
            Jadwalkan Konten Baru
          </SketchButton>
        )}
      </div>

      {/* Controls: View switcher + Period nav + Filters */}
      <SketchCard tone="white" shadow="soft" className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Period navigation */}
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => shiftPeriod(-1)}
              aria-label="Periode sebelumnya"
              className="min-h-12 min-w-12 border-2 border-[#2d2d2d] bg-[#FFFEF3] flex items-center justify-center cursor-pointer sketch-btn-press"
              style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <div className="font-heading text-lg md:text-xl text-[#2d2d2d] px-2 text-center min-w-[170px]">
              {periodLabel}
            </div>
            <button
              type="button"
              onClick={() => shiftPeriod(1)}
              aria-label="Periode berikutnya"
              className="min-h-12 min-w-12 border-2 border-[#2d2d2d] bg-[#FFFEF3] flex items-center justify-center cursor-pointer sketch-btn-press"
              style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate(new Date())}
              className="min-h-11 px-3 border-2 border-[#2d2d2d] bg-white text-sm font-bold cursor-pointer sketch-btn-press"
              style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
            >
              Hari Ini
            </button>
          </div>

          {/* View mode buttons (Hari / Minggu / Bulan) */}
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'day', label: 'Hari' },
                { id: 'week', label: 'Minggu' },
                { id: 'month', label: 'Bulan' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setUserPickedView(true);
                  setView(opt.id);
                }}
                className="min-h-11 flex-1 sm:flex-initial px-4 py-1.5 border-2 border-[#2d2d2d] text-base font-bold cursor-pointer sketch-btn-press"
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                  background: view === opt.id ? GRADIENTS.pink : '#FFFFFF',
                  boxShadow:
                    view === opt.id ? '2px 2px 0px #2d2d2d' : 'none',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t-2 border-dashed border-[#2d2d2d]/20">
          <div className="flex items-center gap-2">
            <label
              htmlFor="cal-filter-platform"
              className="text-sm font-bold shrink-0"
            >
              Platform:
            </label>
            <select
              id="cal-filter-platform"
              value={platformFilter}
              onChange={(e) =>
                setPlatformFilter(e.target.value as Platform | 'Semua')
              }
              className="w-full min-h-11 bg-[#FFFEF3] border-2 border-[#2d2d2d] px-3 text-base"
              style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
            >
              <option value="Semua">Semua Platform</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="cal-filter-status"
              className="text-sm font-bold shrink-0"
            >
              Status:
            </label>
            <select
              id="cal-filter-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ContentStatus | 'Semua')
              }
              className="w-full min-h-11 bg-[#FFFEF3] border-2 border-[#2d2d2d] px-3 text-base"
              style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
            >
              <option value="Semua">Semua Status</option>
              {Object.keys(STATUS_META).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SketchCard>

      {/* CALENDAR BODY */}
      {view === 'day' && (
        <div className="space-y-4">
          {/* Swipeable week strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sketch-scroll">
            {weekDates.map((d) => {
              const iso = toISODate(d);
              const isSelected = iso === anchorISO;
              const count = filteredContents.filter(
                (c) => c.scheduledDate === iso
              ).length;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setAnchorDate(d)}
                  className="min-h-16 min-w-[74px] px-3 py-2 border-2 border-[#2d2d2d] flex flex-col items-center justify-center shrink-0 cursor-pointer sketch-btn-press"
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: isSelected ? GRADIENTS.pink : '#FFFFFF',
                    boxShadow: isSelected ? '3px 3px 0px #2d2d2d' : 'none',
                  }}
                >
                  <span className="text-xs font-bold">
                    {new Intl.DateTimeFormat('id-ID', {
                      weekday: 'short',
                    }).format(d)}
                  </span>
                  <span className="font-heading text-xl tabular-nums">
                    {d.getDate()}
                  </span>
                  {count > 0 && (
                    <span className="text-[11px] font-bold text-[#EF3D8B]">
                      {count} konten
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Day Agenda List */}
          {(() => {
            const dayItems = filteredContents
              .filter((c) => c.scheduledDate === anchorISO)
              .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
            if (dayItems.length === 0) {
              return (
                <EmptyState
                  variant="calendar"
                  title="Belum ada jadwal di tanggal ini"
                  description="Pilih hari lain di strip minggu di atas atau tambahkan konten baru ke tanggal ini."
                  actionLabel={role === 'staf' ? 'Tambah Konten' : undefined}
                  onAction={role === 'staf' ? () => setCreateOpen(true) : undefined}
                />
              );
            }
            return (
              <div className="space-y-3">
                {dayItems.map((item) => renderStickyItem(item, false))}
              </div>
            );
          })()}
        </div>
      )}

      {view === 'week' && (
        <div className="overflow-x-auto sketch-scroll pb-2">
          <div className="min-w-[840px] grid grid-cols-7 gap-2.5">
            {weekDates.map((d) => {
              const iso = toISODate(d);
              const dayItems = filteredContents
                .filter((c) => c.scheduledDate === iso)
                .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
              const isToday = iso === toISODate(new Date());

              return (
                <div
                  key={iso}
                  onDragOver={(e) => {
                    if (isDesktop && draggedId) e.preventDefault();
                  }}
                  onDrop={() => {
                    if (isDesktop && draggedId && role === 'staf') {
                      const dragged = contents.find((c) => c.id === draggedId);
                      if (dragged) {
                        rescheduleContent(
                          dragged.id,
                          iso,
                          dragged.scheduledTime
                        );
                      }
                      setDraggedId(null);
                    }
                  }}
                  className={`min-h-[280px] border-2 border-[#2d2d2d] p-2.5 flex flex-col gap-2 ${
                    isToday ? 'bg-[#FFFEF3]' : 'bg-white'
                  }`}
                  style={{ borderRadius: WOBBLY_RADIUS.wobblyMd }}
                >
                  <div className="pb-1.5 border-b-2 border-dashed border-[#2d2d2d]/30 flex items-center justify-between">
                    <span className="font-heading text-base text-[#2d2d2d]">
                      {formatIndonesianDayMonth(iso)}
                    </span>
                    {isToday && (
                      <span className="text-[11px] font-bold px-1.5 py-0.5 bg-[#FFE26F] border border-[#2d2d2d] rounded">
                        Hari Ini
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    {dayItems.length === 0 ? (
                      <p className="text-xs text-[#2d2d2d]/45 text-center pt-6">
                        Kosong
                      </p>
                    ) : (
                      dayItems.map((item) => renderStickyItem(item, true))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'month' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Month Grid */}
          <div className="xl:col-span-8 overflow-x-auto sketch-scroll pb-2">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center font-heading text-base text-[#2d2d2d]">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthGridDates.map((d) => {
                  const iso = toISODate(d);
                  const inMonth = d.getMonth() === anchorDate.getMonth();
                  const isToday = iso === toISODate(new Date());
                  const items = filteredContents
                    .filter((c) => c.scheduledDate === iso)
                    .sort((a, b) =>
                      a.scheduledTime.localeCompare(b.scheduledTime)
                    );

                  return (
                    <div
                      key={iso}
                      onDragOver={(e) => {
                        if (isDesktop && draggedId) e.preventDefault();
                      }}
                      onDrop={() => {
                        if (isDesktop && draggedId && role === 'staf') {
                          const dragged = contents.find(
                            (c) => c.id === draggedId
                          );
                          if (dragged) {
                            rescheduleContent(
                              dragged.id,
                              iso,
                              dragged.scheduledTime
                            );
                          }
                          setDraggedId(null);
                        }
                      }}
                      className={`min-h-[112px] border-2 border-[#2d2d2d] p-1.5 flex flex-col gap-1 ${
                        isToday
                          ? 'bg-[#FFFEF3] ring-2 ring-[#EF3D8B]/50'
                          : inMonth
                            ? 'bg-white'
                            : 'bg-[#E0E8FA]/35 opacity-75'
                      }`}
                      style={{ borderRadius: '10px 14px 12px 10px' }}
                    >
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-bold tabular-nums">
                          {d.getDate()}
                        </span>
                        {items.length > 0 && (
                          <span className="text-[10px] font-bold text-[#EF3D8B]">
                            {items.length}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 overflow-y-auto max-h-[86px]">
                        {items.map((item) => renderStickyItem(item, true))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop Side Detail Panel */}
          <div className="xl:col-span-4">
            <SketchCard
              tone="yellow"
              decoration="tack-blue"
              shadow="hard"
              tagLabel="Detail Sticky Note"
            >
              {selectedContent ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SketchBadge status={selectedContent.status} />
                    <span className="text-xs font-bold">
                      {selectedContent.platform} · {selectedContent.type}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl text-[#2d2d2d]">
                    {selectedContent.title}
                  </h3>
                  <p className="text-sm text-[#2d2d2d]/90">
                    {selectedContent.caption}
                  </p>
                  <div className="text-sm font-bold flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-4 h-4" strokeWidth={2.5} />
                    {formatIndonesianDate(selectedContent.scheduledDate)} ·{' '}
                    {selectedContent.scheduledTime}
                  </div>
                  <div className="text-xs text-[#2d2d2d]/75">
                    PIC: <strong>{selectedContent.pic}</strong>
                  </div>

                  {!isWithinGoldenHour(
                    campaigns.find((c) => c.id === selectedContent.campaignId),
                    selectedContent.platform,
                    selectedContent.scheduledTime
                  ) && (
                    <div
                      className="p-2.5 border-2 border-[#2d2d2d] bg-white text-xs font-bold flex items-start gap-1.5"
                      style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
                    >
                      <AlertTriangle
                        className="w-4 h-4 text-[#EF3D8B] shrink-0"
                        strokeWidth={2.5}
                      />
                      <span>
                        Jam tayang di luar Jam Emas{' '}
                        {selectedContent.platform}. Pertimbangkan memindahkan ke jam rekomendasi.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    {role === 'staf' && (
                      <SketchButton
                        variant="blue"
                        size="sm"
                        fullWidth
                        icon={<Move className="w-4 h-4" strokeWidth={2.5} />}
                        onClick={() => openMoveModal(selectedContent)}
                      >
                        Pindah Jadwal
                      </SketchButton>
                    )}

                    {selectedContent.status === 'Draft' && role === 'staf' && (
                      <SketchButton
                        variant="pink"
                        size="sm"
                        fullWidth
                        onClick={() => submitForApproval(selectedContent.id)}
                      >
                        Ajukan Persetujuan
                      </SketchButton>
                    )}

                    {selectedContent.status === 'Disetujui' && role === 'staf' && (
                      <SketchButton
                        variant="blue"
                        size="sm"
                        fullWidth
                        onClick={() => queueForPublish(selectedContent.id)}
                      >
                        Masukkan Antrean Terbit
                      </SketchButton>
                    )}

                    {selectedContent.status === 'Terjadwal' && role === 'staf' && (
                      <SketchButton
                        variant="green"
                        size="sm"
                        fullWidth
                        icon={<Upload className="w-4 h-4" strokeWidth={2.5} />}
                        onClick={() => markAsPublished(selectedContent.id)}
                      >
                        Tandai Sudah Terbit
                      </SketchButton>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-base text-[#2d2d2d]/80 py-6 text-center">
                  Klik salah satu sticky note di kalender untuk melihat detail lengkap, cek jam emas, atau memindahkan jadwal.
                </p>
              )}
            </SketchCard>
          </div>
        </div>
      )}

      {/* Mobile/Tablet detail modal when clicking compact sticky note in week view */}
      {!isDesktop && selectedContent && (
        <ResponsiveModal
          open={Boolean(selectedContent)}
          onClose={() => setSelectedContent(null)}
          title={selectedContent.title}
          subtitle={`${selectedContent.platform} · ${selectedContent.type}`}
        >
          <div className="space-y-3">
            <SketchBadge status={selectedContent.status} />
            <p className="text-base text-[#2d2d2d]">{selectedContent.caption}</p>
            <p className="text-sm font-bold tabular-nums">
              Jadwal: {formatIndonesianDate(selectedContent.scheduledDate)} ·{' '}
              {selectedContent.scheduledTime}
            </p>
            <p className="text-sm">PIC: {selectedContent.pic}</p>
            <div className="flex flex-col gap-2 pt-2">
              {role === 'staf' && (
                <SketchButton
                  variant="blue"
                  fullWidth
                  onClick={() => {
                    const target = selectedContent;
                    setSelectedContent(null);
                    openMoveModal(target);
                  }}
                >
                  Pindah Jadwal
                </SketchButton>
              )}
              {selectedContent.status === 'Terjadwal' && role === 'staf' && (
                <SketchButton
                  variant="green"
                  fullWidth
                  onClick={() => {
                    markAsPublished(selectedContent.id);
                    setSelectedContent(null);
                  }}
                >
                  Tandai Sudah Terbit
                </SketchButton>
              )}
            </div>
          </div>
        </ResponsiveModal>
      )}

      {/* Pindah Jadwal Modal / Bottom Sheet */}
      <ResponsiveModal
        open={Boolean(moveTarget)}
        onClose={() => setMoveTarget(null)}
        title="Pindah Jadwal Tayang"
        subtitle={moveTarget?.title}
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <SketchButton variant="white" onClick={() => setMoveTarget(null)}>
              Batal
            </SketchButton>
            <SketchButton
              variant="pink"
              onClick={() => {
                if (moveTarget && moveDate && moveTime) {
                  rescheduleContent(moveTarget.id, moveDate, moveTime);
                  setMoveTarget(null);
                }
              }}
            >
              Simpan Jadwal Baru
            </SketchButton>
          </div>
        }
      >
        {moveTarget && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SketchInput
                label="Tanggal Tayang Baru"
                type="date"
                value={moveDate}
                onChange={(e) => setMoveDate(e.target.value)}
              />
              <SketchInput
                label="Jam Tayang Baru"
                type="time"
                value={moveTime}
                onChange={(e) => setMoveTime(e.target.value)}
              />
            </div>

            {(() => {
              const camp = campaigns.find(
                (c) => c.id === moveTarget.campaignId
              );
              const golden = computeGoldenHours(
                moveTarget.platform,
                camp?.activeHours[moveTarget.platform]
              );
              const ok = isWithinGoldenHour(
                camp,
                moveTarget.platform,
                moveTime
              );
              return (
                <div
                  className="p-3 border-2 border-[#2d2d2d] text-sm font-bold flex flex-wrap items-center justify-between gap-2"
                  style={{
                    background: ok ? GRADIENTS.green : GRADIENTS.yellow,
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                  }}
                >
                  <span>
                    {ok
                      ? `Jam ${moveTime} masuk Jam Emas ${moveTarget.platform}!`
                      : `Di luar Jam Emas (${golden.peakLabel})`}
                  </span>
                  {!ok && (
                    <button
                      type="button"
                      onClick={() =>
                        setMoveTime(
                          `${String(golden.bestHours[0] ?? 19).padStart(
                            2,
                            '0'
                          )}:00`
                        )
                      }
                      className="px-2.5 py-1 border-2 border-[#2d2d2d] bg-white text-xs cursor-pointer"
                      style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}
                    >
                      Gunakan Jam Emas
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </ResponsiveModal>

      {/* Add Content from Calendar */}
      <ContentEditorModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        campaign={selectedCampaign}
        defaultDate={anchorISO}
      />
    </div>
  );
};
