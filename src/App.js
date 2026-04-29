import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorProvider } from './contexts/ErrorContext';
import Login from './pages/auth/Login';
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import SuperAdminSettings from './pages/superadmin/SuperAdminSettings';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRegistration from './pages/admin/AdminRegistration';
import Dashboard from './pages/dashboard/Dashboard';
import AdminsPage from './pages/superadmin/AdminsPage';
import SubscriptionPlansPage from './pages/superadmin/SubscriptionPlansPage';
import SubscriptionPlansManagement from './pages/superadmin/SubscriptionPlansManagement';
import StoresPage from './pages/admin/StoresPage';
import EmployeesPage from './pages/admin/EmployeesPage';
import MyTasks from './pages/employee/MyTasks';
import MyEODReports from './pages/employee/MyEODReports';
import SettingsPage from './pages/settings/SettingsPage';
import ProfilePage from './pages/settings/ProfilePage';
import Products from './pages/ecommerce/products/Products';
import Orders from './pages/ecommerce/orders/Orders';
import Customers from './pages/ecommerce/customers/Customers';
import Analytics from './pages/analytics/Analytics';
import Reports from './pages/reports/Reports';
import Integrations from './pages/integrations/Integrations';
import Shipping from './pages/ecommerce/shipping/Shipping';
import NotificationsPage from './pages/notifications/NotificationsPage';
import BroadcastNotification from './pages/notifications/BroadcastNotification';
import EmailMarketing from './pages/marketing/EmailMarketing';
import ChatPage from './pages/common/ChatPage';
import MarketingDashboard from './pages/dashboard/MarketingDashboard';
import MarketingTypesPage from './pages/marketing/MarketingTypesPage';
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard';

import WhatsAppLayout from './components/WhatsAppLayout';
import { Dashboard as WhatsAppDashboard, Inbox as WhatsAppInbox, Settings as WhatsAppSettings, Automations as WhatsAppAutomations, Phonebook as WhatsAppPhonebook, ContactList as WhatsAppContactList, Chatbot as WhatsAppChatbot, ChatbotFlow as WhatsAppChatbotFlow } from './pages/whatsapp';
import { InboxPage, AutomationsPage, CampaignsPage as WACampaignsPage, CreateCampaignPage as WACreateCampaignPage, PhonebookPage, ApiAccessPage, BroadcastPage, ChatbotPage, ChatbotFlowPage, MoreFeaturesPage } from './pages/whatsapp/WhatsAppPages';
import WhatsAppTemplates from './pages/whatsapp/Templates';
import SMSDashboard from './pages/sms/SMSDashboard';
import SMSLayout from './components/SMSLayout';
import SMSDashboardMain from './pages/sms/SMSDashboardMain';
import { CreateCampaignPage, AllCampaignsPage, ScheduledSMSPage, ContactsPage, ImportCSVPage, GroupsPage, BlacklistPage as SMSBlacklistPage, TemplatesPage as SMSTemplatesPage, ReportsPage as SMSReportsPage, SettingsPage as SMSSettingsPage } from './pages/sms/SMSPages';
import CreateTemplatePage from './pages/marketing/templates/CreateTemplatePage';
import EmailCreateCampaignPage from './pages/marketing/campaigns/CreateCampaignPage';
import CampaignsPage from './pages/marketing/campaigns/CampaignsPage';
import TemplatesPage from './pages/marketing/templates/TemplatesPage';
import ListsPage from './pages/marketing/lists/ListsPage';
import HousekeepingPage from './pages/marketing/settings/HousekeepingPage';
import BlacklistPage from './pages/marketing/settings/BlacklistPage';
import RulesPage from './pages/marketing/automation/RulesPage';
import ReportsPage from './pages/marketing/reports/ReportsPage';
import EmailMarketingDashboard from './pages/marketing/EmailMarketingDashboard';
import EmailSettingsPage from './pages/marketing/settings/EmailSettingsPage';
import ListsManagementPage from './pages/marketing/lists/ListsManagementPage';
import SubscribersPage from './pages/marketing/lists/SubscribersPage';
import EmailCampaignsListPage from './pages/marketing/campaigns/EmailCampaignsListPage';
import EmailTemplatesListPage from './pages/marketing/templates/EmailTemplatesListPage';
import AutorespondersPage from './pages/marketing/automation/AutorespondersPage';
import SegmentsPage from './pages/marketing/automation/SegmentsPage';
import SuppressionListPage from './pages/marketing/settings/SuppressionListPage';
import BlockedDomainsPage from './pages/marketing/settings/BlockedDomainsPage';
import AutomationRulesPage from './pages/marketing/automation/AutomationRulesPage';
import Layout from './components/Layout';
import MarketingLayout from './components/MarketingLayout';

const ProtectedRoute = ({ children, allowWithoutSubscription = false }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Super admin doesn't need subscription
  if (user?.role === 'super_admin') {
    return children;
  }

  // Check if admin needs subscription (skip for subscription page itself)
  if (!allowWithoutSubscription && user?.role === 'admin' && user?.needs_subscription) {
    return <Navigate to="/subscription-plans" />;
  }

  return children;
};

const RouteGuard = ({ children, requiredPermission }) => {
  const { user } = useAuth();
  if (user?.role === 'admin' || user?.role === 'super_admin') return children;

  if (user?.role === 'employee' && requiredPermission) {
    const codes = (user?.employee_profile?.all_permissions || []).map(p => p.code);
    if (!codes.includes(requiredPermission)) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center min-h-[60vh] bg-white rounded-3xl shadow-sm border border-gray-100 m-6">
          <div className="bg-red-50 p-6 rounded-full mb-6">
            <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2">Access Restricted</h2>
          <p className="text-gray-500 font-medium text-lg">You do not have clearance for this module.</p>
        </div>
      );
    }
  }
  return children;
};


const RoleBasedDashboard = () => {
  const { user } = useAuth();

  // Super admin doesn't need subscription
  if (user?.role === 'super_admin') {
    return <SuperAdminDashboard />;
  }

  // Redirect admin to subscription if needed
  if (user?.role === 'admin' && user?.needs_subscription) {
    return <Navigate to="/subscription-plans" />;
  }

  if (user?.role === 'admin') {
    return <AdminDashboard />;
  } else if (user?.role === 'employee') {
    return <EmployeeDashboard />;
  } else {
    return <Dashboard />;
  }
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<AdminRegistration />} />
          <Route
            path="/subscription-plans"
            element={
              <ErrorProvider>
                <ProtectedRoute allowWithoutSubscription={true}>
                  <SubscriptionPlansPage />
                </ProtectedRoute>
              </ErrorProvider>
            }
          />

          <Route
            path="/"
            element={
              <ErrorProvider>
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              </ErrorProvider>
            }
          >
            <Route index element={<RoleBasedDashboard />} />
            <Route path="admins" element={<AdminsPage />} />
            <Route path="plans" element={<SubscriptionPlansPage />} />
            <Route path="subscription-management" element={<SubscriptionPlansManagement />} />
            <Route path="system-settings" element={<SuperAdminSettings />} />
            <Route path="stores" element={<RouteGuard requiredPermission="none"><StoresPage /></RouteGuard>} />
            <Route path="employees" element={<RouteGuard requiredPermission="none"><EmployeesPage /></RouteGuard>} />
            <Route path="my-tasks" element={<MyTasks />} />
            <Route path="my-eod-reports" element={<MyEODReports />} />
            <Route path="products" element={<RouteGuard requiredPermission="view_products"><Products /></RouteGuard>} />
            <Route path="orders" element={<RouteGuard requiredPermission="view_orders"><Orders /></RouteGuard>} />
            <Route path="customers" element={<RouteGuard requiredPermission="view_customers"><Customers /></RouteGuard>} />
            <Route path="analytics" element={<RouteGuard requiredPermission="none"><Analytics /></RouteGuard>} />
            <Route path="reports" element={<RouteGuard requiredPermission="none"><Reports /></RouteGuard>} />
            <Route path="integrations" element={<RouteGuard requiredPermission="none"><Integrations /></RouteGuard>} />
            <Route path="shipping" element={<RouteGuard requiredPermission="view_shipping"><Shipping /></RouteGuard>} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="broadcast" element={<RouteGuard requiredPermission="view_marketing"><BroadcastNotification /></RouteGuard>} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="marketing" element={<RouteGuard requiredPermission="view_marketing"><MarketingTypesPage /></RouteGuard>} />
            <Route path="settings" element={<RouteGuard requiredPermission="none"><SettingsPage /></RouteGuard>} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="/marketing/email" element={
            <ErrorProvider>
              <ProtectedRoute><RouteGuard requiredPermission="view_marketing"><MarketingLayout /></RouteGuard></ProtectedRoute>
            </ErrorProvider>
          }>
            <Route index element={<EmailMarketingDashboard />} />
            <Route path="campaigns" element={<EmailCampaignsListPage />} />
            <Route path="campaigns/new" element={<EmailCreateCampaignPage />} />
            <Route path="templates" element={<EmailTemplatesListPage />} />
            <Route path="templates/new" element={<CreateTemplatePage />} />
            <Route path="lists" element={<ListsManagementPage />} />
            <Route path="lists/:listId/subscribers" element={<SubscribersPage />} />
            <Route path="autoresponders" element={<AutorespondersPage />} />
            <Route path="segments" element={<SegmentsPage />} />
            <Route path="suppression" element={<SuppressionListPage />} />
            <Route path="blocked-domains" element={<BlockedDomainsPage />} />
            <Route path="rules" element={<AutomationRulesPage />} />
            <Route path="settings" element={<EmailSettingsPage />} />
            <Route path="housekeeping" element={<HousekeepingPage />} />
            <Route path="blacklist" element={<BlacklistPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>

          <Route path="/marketing/whatsapp" element={
            <ErrorProvider>
              <ProtectedRoute><RouteGuard requiredPermission="view_marketing"><WhatsAppLayout /></RouteGuard></ProtectedRoute>
            </ErrorProvider>
          }>
            <Route index element={<WhatsAppDashboard />} />
            <Route path="inbox" element={<WhatsAppInbox />} />
            <Route path="templates" element={<WhatsAppTemplates />} />
            <Route path="settings" element={<WhatsAppSettings />} />
            <Route path="automations" element={<WhatsAppAutomations />} />
            <Route path="phonebook" element={<WhatsAppPhonebook />} />
            <Route path="phonebook/:listName" element={<WhatsAppContactList />} />
            <Route path="chatbot" element={<WhatsAppChatbot />} />
            <Route path="chatbot-flow" element={<WhatsAppChatbotFlow />} />
            <Route path="campaigns" element={<WACampaignsPage />} />
            <Route path="campaigns/create" element={<WACreateCampaignPage />} />
            <Route path="api" element={<ApiAccessPage />} />
            <Route path="broadcast" element={<BroadcastPage />} />
            <Route path="more" element={<MoreFeaturesPage />} />
          </Route>
          <Route path="/marketing/sms" element={
            <ErrorProvider>
              <ProtectedRoute><RouteGuard requiredPermission="view_marketing"><SMSLayout /></RouteGuard></ProtectedRoute>
            </ErrorProvider>
          }>
            <Route index element={<SMSDashboardMain />} />
            <Route path="create-campaign" element={<CreateCampaignPage />} />
            <Route path="campaigns" element={<AllCampaignsPage />} />
            <Route path="scheduled" element={<ScheduledSMSPage />} />
            <Route path="contacts" element={<ContactsPage />} />
            <Route path="import" element={<ImportCSVPage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="blacklist" element={<SMSBlacklistPage />} />
            <Route path="templates" element={<SMSTemplatesPage />} />
            <Route path="reports" element={<SMSReportsPage />} />
            <Route path="settings" element={<SMSSettingsPage />} />
          </Route>
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;