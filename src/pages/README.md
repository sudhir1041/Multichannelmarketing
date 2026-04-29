# Frontend Pages Structure

This document describes the organized folder structure for all frontend pages.

## 📁 Folder Structure

```
pages/
├── auth/                          # Authentication pages
│   ├── Login.js
│   └── index.js
│
├── admin/                         # Admin dashboard & management
│   ├── AdminDashboard.js
│   ├── AdminRegistration.js
│   ├── AdminSettings.js
│   ├── Employees.js
│   ├── EmployeesPage.js
│   ├── StoresPage.js
│   └── index.js
│
├── superadmin/                    # Super admin pages
│   ├── SuperAdminDashboard.js
│   ├── SuperAdminSettings.js
│   ├── AdminsPage.js
│   ├── SubscriptionPlansManagement.js
│   ├── SubscriptionPlansPage.js
│   └── index.js
│
├── dashboard/                     # General dashboards
│   ├── Dashboard.js
│   ├── MarketingDashboard.js
│   └── index.js
│
├── marketing/                     # Email marketing module
│   ├── EmailMarketingDashboard.js
│   ├── EmailMarketing.js
│   ├── Marketing.js
│   ├── MarketingTypesPage.js
│   ├── index.js
│   │
│   ├── campaigns/                 # Campaign management
│   │   ├── CampaignsPage.js
│   │   ├── CreateCampaignPage.js
│   │   ├── EmailCampaignsListPage.js
│   │   └── index.js
│   │
│   ├── templates/                 # Email templates
│   │   ├── TemplatesPage.js
│   │   ├── CreateTemplatePage.js
│   │   ├── EmailTemplatesListPage.js
│   │   └── index.js
│   │
│   ├── lists/                     # Email lists & subscribers
│   │   ├── ListsPage.js
│   │   ├── ListsManagementPage.js
│   │   ├── SubscribersPage.js
│   │   └── index.js
│   │
│   ├── automation/                # Marketing automation
│   │   ├── AutomationRulesPage.js
│   │   ├── AutorespondersPage.js
│   │   ├── RulesPage.js
│   │   ├── SegmentsPage.js
│   │   └── index.js
│   │
│   ├── settings/                  # Email marketing settings
│   │   ├── EmailSettingsPage.js
│   │   ├── BlacklistPage.js
│   │   ├── BlockedDomainsPage.js
│   │   ├── SuppressionListPage.js
│   │   ├── HousekeepingPage.js
│   │   └── index.js
│   │
│   └── reports/                   # Marketing reports
│       ├── ReportsPage.js
│       └── index.js
│
├── sms/                           # SMS marketing
│   ├── SMSDashboardMain.js
│   ├── SMSPages.js
│   ├── SMSDashboard.js
│   └── index.js
│
├── whatsapp/                      # WhatsApp marketing
│   ├── WhatsAppDashboardMain.js
│   ├── WhatsAppPages.js
│   ├── WhatsAppDashboard.js
│   └── index.js
│
├── ecommerce/                     # Ecommerce features
│   ├── index.js
│   ├── products/
│   │   └── Products.js
│   ├── orders/
│   │   └── Orders.js
│   ├── customers/
│   │   └── Customers.js
│   ├── shipping/
│   │   └── Shipping.js
│   └── bookings/
│       └── Bookings.js
│
├── notifications/                 # Notification system
│   ├── Notifications.js
│   ├── NotificationsOld.js
│   ├── NotificationsPage.js
│   ├── NotificationLogs.js
│   ├── BroadcastNotification.js
│   ├── SendNotification.js
│   └── index.js
│
├── settings/                      # User settings & profile
│   ├── Settings.js
│   ├── SettingsPage.js
│   ├── Profile.js
│   ├── ProfilePage.js
│   └── index.js
│
├── integrations/                  # Third-party integrations
│   ├── Integrations.js
│   ├── Tokens.js
│   └── index.js
│
├── reports/                       # System reports
│   ├── Reports.js
│   ├── Logs.js
│   ├── SystemLogs.js
│   └── index.js
│
├── analytics/                     # Analytics & monitoring
│   ├── Analytics.js
│   ├── SystemHealth.js
│   └── index.js
│
├── common/                        # Shared/common pages
│   ├── Pricing.js
│   ├── UserDetail.js
│   ├── Users.js
│   ├── Chats.js
│   ├── ChatPage.js
│   ├── KanbanBoard.js
│   ├── CartAbandoned.js
│   └── index.js
│
└── index.js                       # Main export file
```

## 🎯 Import Examples

### Before (Old Structure)
```javascript
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CreateTemplatePage from './pages/marketing/CreateTemplatePage';
```

### After (New Structure)
```javascript
// Single imports
import { Login } from './pages/auth';
import { AdminDashboard } from './pages/admin';
import { CreateTemplatePage } from './pages/marketing';

// Multiple imports from same module
import { 
  EmailMarketingDashboard,
  CreateTemplatePage,
  EmailCampaignsListPage,
  RulesPage 
} from './pages/marketing';

// Import from main index
import { 
  Login,
  AdminDashboard,
  SuperAdminDashboard,
  CreateTemplatePage 
} from './pages';
```

## 📋 Module Descriptions

### Auth Module
- User authentication and login pages

### Admin Module
- Admin dashboard and management
- Employee management
- Store management

### Super Admin Module
- Platform-wide administration
- Admin approval and management
- Subscription plan management

### Marketing Module
- **Campaigns**: Create and manage email campaigns
- **Templates**: Email template management
- **Lists**: Email list and subscriber management
- **Automation**: Rules, autoresponders, and segments
- **Settings**: Email service settings, blacklists, suppressions
- **Reports**: Marketing analytics and reports

### SMS Module
- SMS marketing dashboard and pages

### WhatsApp Module
- WhatsApp marketing dashboard and pages

### Ecommerce Module
- Product management
- Order management
- Customer management
- Shipping management
- Booking management

### Notifications Module
- Push notifications
- Broadcast notifications
- Notification logs

### Settings Module
- User settings
- Profile management

### Integrations Module
- Third-party integrations
- API tokens management

### Reports Module
- System reports
- Activity logs
- System logs

### Analytics Module
- Platform analytics
- System health monitoring

### Common Module
- Shared pages across modules
- Chat functionality
- Kanban boards
- User management

## 🔄 Migration Guide

If you need to update imports in your routing or other files:

1. **Update Route Imports**:
```javascript
// Old
import Login from './pages/Login';

// New
import { Login } from './pages/auth';
```

2. **Update Lazy Loading**:
```javascript
// Old
const Login = lazy(() => import('./pages/Login'));

// New
const Login = lazy(() => import('./pages/auth/Login'));
```

3. **Batch Updates**: Use find-and-replace to update multiple imports at once

## ✅ Benefits

1. **Better Organization**: Related pages grouped together
2. **Easier Navigation**: Clear module boundaries
3. **Scalability**: Easy to add new pages to existing modules
4. **Clean Imports**: Import multiple components from one module
5. **Maintainability**: Easier to locate and update pages
6. **Team Collaboration**: Clear ownership of modules

## 🚀 Next Steps

1. Update routing configuration to use new import paths
2. Update any lazy-loaded components
3. Update test files to use new import paths
4. Remove any old import references
