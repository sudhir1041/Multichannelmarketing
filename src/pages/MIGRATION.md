# Import Path Migration Guide

## Quick Reference for Updating Imports

### Auth Pages
```javascript
// Old → New
'./pages/Login' → './pages/auth'
```

### Admin Pages
```javascript
// Old → New
'./pages/AdminDashboard' → './pages/admin'
'./pages/AdminRegistration' → './pages/admin'
'./pages/AdminSettings' → './pages/admin'
'./pages/Employees' → './pages/admin'
'./pages/EmployeesPage' → './pages/admin'
'./pages/StoresPage' → './pages/admin'
```

### Super Admin Pages
```javascript
// Old → New
'./pages/SuperAdminDashboard' → './pages/superadmin'
'./pages/SuperAdminSettings' → './pages/superadmin'
'./pages/AdminsPage' → './pages/superadmin'
'./pages/SubscriptionPlansManagement' → './pages/superadmin'
'./pages/SubscriptionPlansPage' → './pages/superadmin'
```

### Dashboard Pages
```javascript
// Old → New
'./pages/Dashboard' → './pages/dashboard'
'./pages/MarketingDashboard' → './pages/dashboard'
```

### Marketing Pages
```javascript
// Old → New
'./pages/EmailMarketing' → './pages/marketing'
'./pages/Marketing' → './pages/marketing'
'./pages/MarketingTypesPage' → './pages/marketing'
'./pages/marketing/EmailMarketingDashboard' → './pages/marketing'

// Campaigns
'./pages/marketing/CampaignsPage' → './pages/marketing/campaigns'
'./pages/marketing/CreateCampaignPage' → './pages/marketing/campaigns'
'./pages/marketing/EmailCampaignsListPage' → './pages/marketing/campaigns'

// Templates
'./pages/marketing/TemplatesPage' → './pages/marketing/templates'
'./pages/marketing/CreateTemplatePage' → './pages/marketing/templates'
'./pages/marketing/EmailTemplatesListPage' → './pages/marketing/templates'

// Lists
'./pages/marketing/ListsPage' → './pages/marketing/lists'
'./pages/marketing/ListsManagementPage' → './pages/marketing/lists'
'./pages/marketing/SubscribersPage' → './pages/marketing/lists'

// Automation
'./pages/marketing/AutomationRulesPage' → './pages/marketing/automation'
'./pages/marketing/AutorespondersPage' → './pages/marketing/automation'
'./pages/marketing/RulesPage' → './pages/marketing/automation'
'./pages/marketing/SegmentsPage' → './pages/marketing/automation'

// Settings
'./pages/marketing/EmailSettingsPage' → './pages/marketing/settings'
'./pages/marketing/BlacklistPage' → './pages/marketing/settings'
'./pages/marketing/BlockedDomainsPage' → './pages/marketing/settings'
'./pages/marketing/SuppressionListPage' → './pages/marketing/settings'
'./pages/marketing/HousekeepingPage' → './pages/marketing/settings'

// Reports
'./pages/marketing/ReportsPage' → './pages/marketing/reports'
```

### SMS & WhatsApp Pages
```javascript
// Old → New
'./pages/SMSDashboard' → './pages/sms'
'./pages/sms/SMSDashboardMain' → './pages/sms'
'./pages/sms/SMSPages' → './pages/sms'

'./pages/WhatsAppDashboard' → './pages/whatsapp'
'./pages/whatsapp/WhatsAppDashboardMain' → './pages/whatsapp'
'./pages/whatsapp/WhatsAppPages' → './pages/whatsapp'
```

### Ecommerce Pages
```javascript
// Old → New
'./pages/Products' → './pages/ecommerce'
'./pages/Orders' → './pages/ecommerce'
'./pages/Customers' → './pages/ecommerce'
'./pages/Shipping' → './pages/ecommerce'
'./pages/Bookings' → './pages/ecommerce'
```

### Notification Pages
```javascript
// Old → New
'./pages/Notifications' → './pages/notifications'
'./pages/NotificationsOld' → './pages/notifications'
'./pages/NotificationsPage' → './pages/notifications'
'./pages/NotificationLogs' → './pages/notifications'
'./pages/BroadcastNotification' → './pages/notifications'
'./pages/SendNotification' → './pages/notifications'
```

### Settings Pages
```javascript
// Old → New
'./pages/Settings' → './pages/settings'
'./pages/SettingsPage' → './pages/settings'
'./pages/Profile' → './pages/settings'
'./pages/ProfilePage' → './pages/settings'
```

### Integration Pages
```javascript
// Old → New
'./pages/Integrations' → './pages/integrations'
'./pages/Tokens' → './pages/integrations'
```

### Report Pages
```javascript
// Old → New
'./pages/Reports' → './pages/reports'
'./pages/Logs' → './pages/reports'
'./pages/SystemLogs' → './pages/reports'
```

### Analytics Pages
```javascript
// Old → New
'./pages/Analytics' → './pages/analytics'
'./pages/SystemHealth' → './pages/analytics'
```

### Common Pages
```javascript
// Old → New
'./pages/Pricing' → './pages/common'
'./pages/UserDetail' → './pages/common'
'./pages/Users' → './pages/common'
'./pages/Chats' → './pages/common'
'./pages/ChatPage' → './pages/common'
'./pages/KanbanBoard' → './pages/common'
'./pages/CartAbandoned' → './pages/common'
```

## Example Updates

### Router File (App.js or Routes.js)

**Before:**
```javascript
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import CreateTemplatePage from './pages/marketing/CreateTemplatePage';
import EmailCampaignsListPage from './pages/marketing/EmailCampaignsListPage';
import Products from './pages/Products';
```

**After:**
```javascript
import { Login } from './pages/auth';
import { AdminDashboard } from './pages/admin';
import { SuperAdminDashboard } from './pages/superadmin';
import { CreateTemplatePage, EmailCampaignsListPage } from './pages/marketing';
import { Products } from './pages/ecommerce';
```

### Lazy Loading

**Before:**
```javascript
const Login = lazy(() => import('./pages/Login'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const CreateTemplatePage = lazy(() => import('./pages/marketing/CreateTemplatePage'));
```

**After:**
```javascript
const Login = lazy(() => import('./pages/auth/Login'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const CreateTemplatePage = lazy(() => import('./pages/marketing/templates/CreateTemplatePage'));
```

## Files to Update

1. **src/App.js** - Main routing configuration
2. **src/routes/** - Any route configuration files
3. **src/components/** - Any components importing pages
4. **Test files** - Update test imports

## Search & Replace Patterns

Use these patterns in your IDE's find-and-replace:

1. `from './pages/Login'` → `from './pages/auth'`
2. `from './pages/AdminDashboard'` → `from './pages/admin'`
3. `from './pages/marketing/CreateTemplatePage'` → `from './pages/marketing/templates'`

## Verification

After migration, verify:
1. ✅ All imports resolve correctly
2. ✅ No broken routes
3. ✅ Application builds without errors
4. ✅ All pages load correctly
