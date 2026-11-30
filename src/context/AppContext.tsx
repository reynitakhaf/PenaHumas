import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedData } from '../data/seedData';
import {
  ActiveHourGrid,
  AppNotification,
  Campaign,
  CampaignEvaluation,
  CampaignGoals,
  ContentItem,
  ContentMetrics,
  ContentStatus,
  NavPage,
  Platform,
  UserRole,
} from '../types/penahumas';
import {
  buildNotifications,
  calculateEngagementRate,
  canTransition,
  createDefaultActiveHourGrid,
  toISODate,
} from '../utils/workflow';

const STORAGE_KEY = 'penahumas_state_v1';

interface StoredState {
  campaigns: Campaign[];
  contents: ContentItem[];
  role: UserRole;
  selectedCampaignId: string;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'pink' | 'green' | 'blue' | 'yellow';
}

interface AppContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  campaigns: Campaign[];
  contents: ContentItem[];
  selectedCampaignId: string;
  setSelectedCampaignId: (id: string) => void;
  selectedCampaign: Campaign | undefined;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  notifications: AppNotification[];
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Campaign actions
  createCampaign: (payload: {
    name: string;
    description: string;
    goals: CampaignGoals;
  }) => Campaign;
  updateCampaignGoals: (campaignId: string, goals: CampaignGoals) => void;
  updateCampaignActiveHours: (
    campaignId: string,
    platform: Platform,
    grid: ActiveHourGrid
  ) => void;
  setCampaignStep: (campaignId: string, step: number) => void;
  saveCampaignEvaluation: (
    campaignId: string,
    evaluation: CampaignEvaluation
  ) => void;
  completeCampaign: (campaignId: string) => void;

  // Content actions & state machine transitions
  addContent: (
    payload: Omit<
      ContentItem,
      'id' | 'status' | 'revisionHistory' | 'versions' | 'metrics' | 'publishedAt'
    >
  ) => ContentItem;
  updateContentDetails: (
    contentId: string,
    updates: Partial<
      Pick<
        ContentItem,
        'title' | 'caption' | 'platform' | 'type' | 'scheduledDate' | 'scheduledTime' | 'pic'
      >
    >
  ) => void;
  rescheduleContent: (
    contentId: string,
    scheduledDate: string,
    scheduledTime: string
  ) => void;
  submitForApproval: (contentId: string) => void;
  approveContent: (contentId: string) => void;
  rejectContentSchedule: (contentId: string, note: string) => void;
  reviseAndResubmitSchedule: (
    contentId: string,
    updates: {
      title: string;
      caption: string;
      scheduledDate: string;
      scheduledTime: string;
      platform: Platform;
    }
  ) => void;
  queueForPublish: (contentId: string) => void;
  markAsPublished: (contentId: string) => void;
  startMonitoring: (contentId: string) => void;
  recordMetrics: (
    contentId: string,
    rawMetrics: Omit<ContentMetrics, 'engagementRate' | 'recordedAt'>
  ) => void;
  markTargetAchieved: (contentId: string) => void;
  flagContentRevision: (contentId: string, note: string) => void;
  reviseAndReuploadContent: (
    contentId: string,
    updates: {
      title: string;
      caption: string;
      scheduledDate: string;
      scheduledTime: string;
      summary: string;
    }
  ) => void;
  resumeMonitoring: (contentId: string) => void;
  resetSeedData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredState;
      if (Array.isArray(parsed.campaigns) && Array.isArray(parsed.contents)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  const seed = createSeedData();
  return {
    campaigns: seed.campaigns,
    contents: seed.contents,
    role: 'staf',
    selectedCampaignId: seed.campaigns[0]?.id ?? '',
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [initial] = useState<StoredState>(loadInitialState);
  const [campaigns, setCampaigns] = useState<Campaign[]>(initial.campaigns);
  const [contents, setContents] = useState<ContentItem[]>(initial.contents);
  const [role, setRoleState] = useState<UserRole>(initial.role);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    initial.selectedCampaignId
  );
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: StoredState = {
        campaigns,
        contents,
        role,
        selectedCampaignId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [campaigns, contents, role, selectedCampaignId]);

  const pushToast = (text: string, tone: ToastMessage['tone'] = 'green') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    pushToast(
      nextRole === 'atasan'
        ? 'Berperan sebagai Atasan (Persetujuan & Pengawasan)'
        : 'Berperan sebagai Staf Humas (Penyusun & Pelaksana)',
      'blue'
    );
  };

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) ?? campaigns[0],
    [campaigns, selectedCampaignId]
  );

  const notifications = useMemo(
    () => buildNotifications(campaigns, contents),
    [campaigns, contents]
  );

  const createCampaign: AppContextValue['createCampaign'] = ({
    name,
    description,
    goals,
  }) => {
    const newId = `camp-${Date.now()}`;
    const newCamp: Campaign = {
      id: newId,
      name: name.trim(),
      description: description.trim(),
      createdAt: toISODate(new Date()),
      currentStep: 2,
      status: 'Aktif',
      goals,
      activeHours: {
        Instagram: createDefaultActiveHourGrid(1),
        TikTok: createDefaultActiveHourGrid(2),
        X: createDefaultActiveHourGrid(3),
        Facebook: createDefaultActiveHourGrid(4),
        YouTube: createDefaultActiveHourGrid(5),
        LinkedIn: createDefaultActiveHourGrid(6),
        'Website/Siaran Pers': createDefaultActiveHourGrid(0),
      },
    };
    setCampaigns((prev) => [newCamp, ...prev]);
    setSelectedCampaignId(newId);
    pushToast(`Kampanye "${newCamp.name}" berhasil dibuat!`, 'green');
    return newCamp;
  };

  const updateCampaignGoals = (campaignId: string, goals: CampaignGoals) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, goals, currentStep: Math.max(c.currentStep, 3) }
          : c
      )
    );
    pushToast('Tujuan, audiens & target KPI tersimpan!', 'green');
  };

  const updateCampaignActiveHours = (
    campaignId: string,
    platform: Platform,
    grid: ActiveHourGrid
  ) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              currentStep: Math.max(c.currentStep, 4),
              activeHours: { ...c.activeHours, [platform]: grid },
            }
          : c
      )
    );
    pushToast(`Data jam aktif ${platform} & Jam Emas diperbarui!`, 'blue');
  };

  const setCampaignStep = (campaignId: string, step: number) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, currentStep: Math.min(11, Math.max(1, step)) }
          : c
      )
    );
  };

  const addContent: AppContextValue['addContent'] = (payload) => {
    const newItem: ContentItem = {
      ...payload,
      id: `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      status: 'Draft',
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: toISODate(new Date()),
          summary: 'Draft awal dibuat',
          title: payload.title,
          caption: payload.caption,
          scheduledDate: payload.scheduledDate,
          scheduledTime: payload.scheduledTime,
        },
      ],
    };
    setContents((prev) => [newItem, ...prev]);
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === payload.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 4) }
          : c
      )
    );
    pushToast(`Konten "${newItem.title}" ditambahkan ke kalender.`, 'yellow');
    return newItem;
  };

  const updateContentDetails: AppContextValue['updateContentDetails'] = (
    contentId,
    updates
  ) => {
    setContents((prev) =>
      prev.map((item) => (item.id === contentId ? { ...item, ...updates } : item))
    );
    pushToast('Detail konten diperbarui.', 'blue');
  };

  const rescheduleContent = (
    contentId: string,
    scheduledDate: string,
    scheduledTime: string
  ) => {
    setContents((prev) =>
      prev.map((item) =>
        item.id === contentId
          ? { ...item, scheduledDate, scheduledTime }
          : item
      )
    );
    pushToast('Jadwal konten berhasil dipindahkan!', 'blue');
  };

  const transitionStatus = (
    contentId: string,
    nextStatus: ContentStatus,
    mutator?: (item: ContentItem) => Partial<ContentItem>
  ) => {
    setContents((prev) =>
      prev.map((item) => {
        if (item.id !== contentId) return item;
        if (!canTransition(item.status, nextStatus)) return item;
        const extra = mutator ? mutator(item) : {};
        return { ...item, ...extra, status: nextStatus };
      })
    );
  };

  const submitForApproval = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Menunggu Persetujuan')) return;
    transitionStatus(contentId, 'Menunggu Persetujuan');
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 5) }
          : c
      )
    );
    pushToast('Konten diajukan ke Atasan untuk persetujuan.', 'yellow');
  };

  const approveContent = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Disetujui')) return;
    transitionStatus(contentId, 'Disetujui');
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 6) }
          : c
      )
    );
    pushToast(`"${target.title}" disetujui! Siap masuk antrean terbit.`, 'green');
  };

  const rejectContentSchedule = (contentId: string, note: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Perlu Revisi Jadwal')) return;
    const round =
      target.revisionHistory.filter((r) => r.type === 'jadwal').length + 1;
    transitionStatus(contentId, 'Perlu Revisi Jadwal', (item) => ({
      revisionHistory: [
        ...item.revisionHistory,
        {
          round,
          date: new Date().toISOString(),
          reviewer: 'Atasan (Pimpinan Humas)',
          note: note.trim(),
          type: 'jadwal',
        },
      ],
    }));
    pushToast(`Konten ditolak dengan catatan revisi putaran ke-${round}.`, 'pink');
  };

  const reviseAndResubmitSchedule: AppContextValue['reviseAndResubmitSchedule'] =
    (contentId, updates) => {
      const target = contents.find((c) => c.id === contentId);
      if (!target || !canTransition(target.status, 'Menunggu Persetujuan'))
        return;
      transitionStatus(contentId, 'Menunggu Persetujuan', (item) => ({
        ...updates,
        versions: [
          ...item.versions,
          {
            version: item.versions.length + 1,
            updatedAt: new Date().toISOString(),
            summary: 'Revisi jadwal & diajukan ulang ke Atasan',
            title: updates.title,
            caption: updates.caption,
            scheduledDate: updates.scheduledDate,
            scheduledTime: updates.scheduledTime,
          },
        ],
      }));
      pushToast('Revisi jadwal tersimpan dan diajukan ulang ke Atasan!', 'yellow');
    };

  const queueForPublish = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Terjadwal')) return;
    transitionStatus(contentId, 'Terjadwal');
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 6) }
          : c
      )
    );
    pushToast(`"${target.title}" masuk antrean terjadwal.`, 'blue');
  };

  const markAsPublished = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Terbit')) return;
    transitionStatus(contentId, 'Terbit', () => ({
      publishedAt: toISODate(new Date()),
    }));
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 7) }
          : c
      )
    );
    pushToast(`"${target.title}" ditandai Sudah Terbit!`, 'blue');
  };

  const startMonitoring = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Dipantau')) return;
    transitionStatus(contentId, 'Dipantau');
    pushToast('Konten masuk pemantauan performa.', 'blue');
  };

  const recordMetrics: AppContextValue['recordMetrics'] = (
    contentId,
    rawMetrics
  ) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target) return;
    const engagementRate = calculateEngagementRate(rawMetrics);
    const fullMetrics: ContentMetrics = {
      ...rawMetrics,
      engagementRate,
      recordedAt: new Date().toISOString(),
    };

    setContents((prev) =>
      prev.map((item) => {
        if (item.id !== contentId) return item;
        const nextStatus =
          item.status === 'Terbit' || item.status === 'Diunggah Ulang'
            ? 'Dipantau'
            : item.status;
        return {
          ...item,
          status: nextStatus,
          metrics: fullMetrics,
        };
      })
    );
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 8) }
          : c
      )
    );
    pushToast(`Metrik tersimpan! Engagement Rate: ${engagementRate}%`, 'blue');
  };

  const markTargetAchieved = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Target Tercapai')) return;
    transitionStatus(contentId, 'Target Tercapai');
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === target.campaignId
          ? { ...c, currentStep: Math.max(c.currentStep, 9) }
          : c
      )
    );
    pushToast(`Selamat! Target KPI "${target.title}" tercapai!`, 'green');
  };

  const flagContentRevision = (contentId: string, note: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Perlu Revisi Konten')) return;
    const round =
      target.revisionHistory.filter((r) => r.type === 'konten').length + 1;
    transitionStatus(contentId, 'Perlu Revisi Konten', (item) => ({
      revisionHistory: [
        ...item.revisionHistory,
        {
          round,
          date: new Date().toISOString(),
          reviewer: 'Evaluasi Performa KPI',
          note: note.trim(),
          type: 'konten',
        },
      ],
    }));
    pushToast('Konten ditandai Perlu Revisi Konten.', 'pink');
  };

  const reviseAndReuploadContent: AppContextValue['reviseAndReuploadContent'] = (
    contentId,
    updates
  ) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Diunggah Ulang')) return;
    transitionStatus(contentId, 'Diunggah Ulang', (item) => ({
      title: updates.title,
      caption: updates.caption,
      scheduledDate: updates.scheduledDate,
      scheduledTime: updates.scheduledTime,
      publishedAt: toISODate(new Date()),
      versions: [
        ...item.versions,
        {
          version: item.versions.length + 1,
          updatedAt: new Date().toISOString(),
          summary: updates.summary || 'Revisi konten & unggah ulang',
          title: updates.title,
          caption: updates.caption,
          scheduledDate: updates.scheduledDate,
          scheduledTime: updates.scheduledTime,
        },
      ],
    }));
    pushToast('Konten direvisi & diunggah ulang! Siap dipantau lagi.', 'blue');
  };

  const resumeMonitoring = (contentId: string) => {
    const target = contents.find((c) => c.id === contentId);
    if (!target || !canTransition(target.status, 'Dipantau')) return;
    transitionStatus(contentId, 'Dipantau');
    pushToast('Konten kembali ke tahap pantau performa.', 'blue');
  };

  const saveCampaignEvaluation = (
    campaignId: string,
    evaluation: CampaignEvaluation
  ) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              evaluation,
              status: c.status === 'Selesai' ? 'Selesai' : 'Dievaluasi',
              currentStep: Math.max(c.currentStep, 10),
            }
          : c
      )
    );
    setContents((prev) =>
      prev.map((item) =>
        item.campaignId === campaignId && item.status === 'Target Tercapai'
          ? { ...item, status: 'Dievaluasi' }
          : item
      )
    );
    pushToast('Evaluasi kampanye tersimpan! Lanjut ke pratinjau laporan.', 'green');
  };

  const completeCampaign = (campaignId: string) => {
    const completedAt = toISODate(new Date());
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              status: 'Selesai',
              currentStep: 11,
              completedAt,
            }
          : c
      )
    );
    setContents((prev) =>
      prev.map((item) =>
        item.campaignId === campaignId ? { ...item, status: 'Selesai' } : item
      )
    );
    pushToast('Kampanye SELESAI dan dipindahkan ke Arsip!', 'pink');
  };

  const resetSeedData = () => {
    const fresh = createSeedData();
    setCampaigns(fresh.campaigns);
    setContents(fresh.contents);
    setSelectedCampaignId(fresh.campaigns[0]?.id ?? '');
    setRoleState('staf');
    localStorage.removeItem(STORAGE_KEY);
    pushToast('Data contoh berhasil dikembalikan seperti semula!', 'yellow');
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        activePage,
        setActivePage,
        campaigns,
        contents,
        selectedCampaignId,
        setSelectedCampaignId,
        selectedCampaign,
        searchQuery,
        setSearchQuery,
        notifications,
        toasts,
        pushToast,
        dismissToast,
        createCampaign,
        updateCampaignGoals,
        updateCampaignActiveHours,
        setCampaignStep,
        saveCampaignEvaluation,
        completeCampaign,
        addContent,
        updateContentDetails,
        rescheduleContent,
        submitForApproval,
        approveContent,
        rejectContentSchedule,
        reviseAndResubmitSchedule,
        queueForPublish,
        markAsPublished,
        startMonitoring,
        recordMetrics,
        markTargetAchieved,
        flagContentRevision,
        reviseAndReuploadContent,
        resumeMonitoring,
        resetSeedData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
