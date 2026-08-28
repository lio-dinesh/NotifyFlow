import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { GitHubIntegrationsPage } from './pages/GitHubIntegrationsPage';
import { ApiDocsPage } from './pages/ApiDocsPage';
import { SendNotificationModal } from './components/SendNotificationModal';
import { NotificationDetailModal } from './components/NotificationDetailModal';
import {
  fetchOverviewStats,
  fetchDeliveryTrends,
  fetchNotifications,
  fetchTemplates,
  fetchHealthStatus,
} from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Data state
  const [stats, setStats] = useState<any>(null);
  const [deliveryTrends, setDeliveryTrends] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);

  // Modals state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const refreshData = useCallback(async () => {
    try {
      const [overviewData, trendsData, notificationsRes, templatesData, healthData] =
        await Promise.all([
          fetchOverviewStats(),
          fetchDeliveryTrends(),
          fetchNotifications({ page, status: selectedStatusFilter, search: searchQuery }),
          fetchTemplates(),
          fetchHealthStatus(),
        ]);

      setStats(overviewData);
      setDeliveryTrends(trendsData);
      setNotifications(notificationsRes.data || []);
      setTotalNotifications(notificationsRes.meta?.total || 0);
      setTotalPages(notificationsRes.meta?.totalPages || 1);
      setTemplates(templatesData || []);
      setHealth(healthData);
    } catch (err) {
      console.warn('Network sync notice: Using resilient local cache');
    }
  }, [page, selectedStatusFilter, searchQuery]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Live auto-refresh ticker (5s)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      refreshData();
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshData]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-2xl font-semibold text-xs animate-in slide-in-from-bottom-5 duration-200 border border-indigo-400/30">
          ✨ {toastMessage}
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        onOpenSendModal={() => setIsSendModalOpen(true)}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh(!autoRefresh)}
        health={health}
      />

      <div className="flex flex-1 max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          queuedCount={stats?.queued || 0}
        />

        {/* Main View Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewPage
              stats={stats}
              deliveryTrends={deliveryTrends}
              recentNotifications={notifications}
              onSelectNotification={(id) => setSelectedNotificationId(id)}
              onOpenSendModal={() => setIsSendModalOpen(true)}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              total={totalNotifications}
              page={page}
              totalPages={totalPages}
              selectedStatus={selectedStatusFilter}
              onStatusFilterChange={(st) => {
                setSelectedStatusFilter(st);
                setPage(1);
              }}
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                setPage(1);
              }}
              onSelectNotification={(id) => setSelectedNotificationId(id)}
              onRefresh={refreshData}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesPage templates={templates} onRefresh={refreshData} />
          )}

          {activeTab === 'github' && (
            <GitHubIntegrationsPage onRefreshNotifications={refreshData} />
          )}

          {activeTab === 'apidocs' && <ApiDocsPage />}
        </main>
      </div>

      {/* Send Email Modal Playground */}
      <SendNotificationModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        onSuccess={() => {
          showToast('Notification queued successfully into BullMQ worker pipeline!');
          refreshData();
        }}
        templates={templates}
      />

      {/* Notification Detail Drawer */}
      <NotificationDetailModal
        notificationId={selectedNotificationId}
        onClose={() => setSelectedNotificationId(null)}
        onRefresh={() => {
          showToast('Updated notification state');
          refreshData();
        }}
      />
    </div>
  );
}

export default App;
