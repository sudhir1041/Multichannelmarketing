const getApiBaseUrl = () => {
  if (process.env.REACT_APP_API_BASE_URL) return process.env.REACT_APP_API_BASE_URL;

  const { protocol, hostname } = window.location;
  // If we are on local network (IP or localhost), use port 8000
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.')) {
    return `${protocol}//${hostname}:8000/api`;
  }
  // Otherwise assume standard production port (80/443 handled by tunnel/proxy)
  return `${protocol}//${hostname}/api`;
};

const API_BASE_URL = getApiBaseUrl();
export { API_BASE_URL };

// Environment detection
const isProduction = process.env.NODE_ENV === 'production';

// Error handling utility
const handleApiError = (error, context = '') => {
  console.error(`API Error ${context}:`, error);

  if (!navigator.onLine) {
    return 'No internet connection. Please check your network.';
  }

  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    return isProduction
      ? 'Service temporarily unavailable. Please try again later.'
      : 'Cannot connect to backend server. Please ensure the backend is running.';
  }

  return error.message || 'An unexpected error occurred. Please try again.';
};

// Helper function to refresh token
const refreshAccessToken = async () => {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) return false;

  try {
    const response = await fetch(`${API_BASE_URL}/accounts/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
};

// Helper function to make authenticated requests with auto-refresh
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('access_token');
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...options.headers
  };

  try {
    let response = await fetch(url, { ...options, headers });

    // If 401, try to refresh token and retry
    if (response.status === 401) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        const newToken = localStorage.getItem('access_token');
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(url, { ...options, headers });
      } else {
        // Refresh failed, logout
        localStorage.clear();
        window.location.href = '/login';
        throw new Error('Session expired. Please login again.');
      }
    }

    // Handle other HTTP errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.detail || errorData.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    return response;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(handleApiError(error, `fetching ${url}`));
    }
    throw error;
  }
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

// Public headers for endpoints that don't require authentication (e.g. login, plans)
const getPublicHeaders = () => ({
  'Content-Type': 'application/json'
});

// Auth API
export const authAPI = {
  login: (credentials) =>
    fetch(`${API_BASE_URL}/accounts/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    }),

  refresh: (refreshToken) =>
    fetch(`${API_BASE_URL}/accounts/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken })
    }),

  registerAdmin: (adminData) =>
    fetch(`${API_BASE_URL}/accounts/register-admin/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminData)
    }),

  sendOTP: (email) =>
    fetch(`${API_BASE_URL}/accounts/register/send-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    })
};

// Super Admin API
export const superAdminAPI = {
  getDashboardStats: () =>
    fetch(`${API_BASE_URL}/accounts/super-admin/dashboard_stats/`, {
      headers: getAuthHeaders()
    }),

  getAdmins: () =>
    fetch(`${API_BASE_URL}/accounts/super-admin/admins/`, {
      headers: getAuthHeaders()
    }),

  getSystemHealth: () =>
    fetch(`${API_BASE_URL}/accounts/super-admin/system_health/`, {
      headers: getAuthHeaders()
    }),

  getSystemLogs: () =>
    fetch(`${API_BASE_URL}/accounts/super-admin/system_logs/`, {
      headers: getAuthHeaders()
    }),

  assignSubscription: (adminId, subscriptionData) =>
    fetch(`${API_BASE_URL}/accounts/super-admin/${adminId}/assign_subscription/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(subscriptionData)
    }),

  toggleAdminStatus: (adminId, statusData) =>
    fetch(`${API_BASE_URL}/accounts/super-admin/${adminId}/toggle_admin_status/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(statusData)
    })
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => fetchWithAuth(`${API_BASE_URL}/accounts/admin/dashboard_stats/`),
  getEmployeeDashboardStats: () => fetchWithAuth(`${API_BASE_URL}/accounts/admin/employee_dashboard_stats/`),

  // Stores Management
  getStores: () => fetchWithAuth(`${API_BASE_URL}/accounts/stores/`),

  createStore: (storeData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/stores/`, {
      method: 'POST',
      body: JSON.stringify(storeData)
    }),

  updateStore: (storeId, storeData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/stores/${storeId}/`, {
      method: 'PUT',
      body: JSON.stringify(storeData)
    }),

  deleteStore: (storeId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/stores/${storeId}/`, { method: 'DELETE' }),

  // Employees Management
  getEmployees: () => fetchWithAuth(`${API_BASE_URL}/accounts/employees/`),

  createEmployee: (employeeData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/employees/`, {
      method: 'POST',
      body: JSON.stringify(employeeData)
    }),

  updateEmployee: (employeeId, employeeData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/employees/${employeeId}/`, {
      method: 'PUT',
      body: JSON.stringify(employeeData)
    }),

  updateEmployeePartial: (employeeId, employeeData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/employees/${employeeId}/`, {
      method: 'PATCH',
      body: JSON.stringify(employeeData)
    }),

  deleteEmployee: (employeeId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/employees/${employeeId}/`, { method: 'DELETE' }),

  sendEmployeeCredentials: (employeeId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/employees/${employeeId}/send_credentials/`, {
      method: 'POST'
    }),

  // Permissions Management
  getPermissions: () => fetchWithAuth(`${API_BASE_URL}/accounts/permissions/`),

  createPermission: (permissionData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permissions/`, {
      method: 'POST',
      body: JSON.stringify(permissionData)
    }),

  deletePermission: (permissionId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permissions/${permissionId}/`, { method: 'DELETE' }),

  // Tasks Management
  getTasks: (params = '') => fetchWithAuth(`${API_BASE_URL}/accounts/tasks/${params}`),

  createTask: (taskData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/tasks/`, {
      method: 'POST',
      body: JSON.stringify(taskData)
    }),

  updateTask: (taskId, taskData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/tasks/${taskId}/`, {
      method: 'PUT',
      body: JSON.stringify(taskData)
    }),

  updateTaskPartial: (taskId, taskData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/tasks/${taskId}/`, {
      method: 'PATCH',
      body: JSON.stringify(taskData)
    }),

  deleteTask: (taskId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/tasks/${taskId}/`, { method: 'DELETE' }),

  // EOD Reports Management
  getEODReports: (params = '') => fetchWithAuth(`${API_BASE_URL}/accounts/eod-reports/${params}`),

  createEODReport: (reportData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/eod-reports/`, {
      method: 'POST',
      body: JSON.stringify(reportData)
    }),

  // Permission Groups Management
  getPermissionGroups: () => fetchWithAuth(`${API_BASE_URL}/accounts/permission-groups/`),

  createPermissionGroup: (groupData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permission-groups/`, {
      method: 'POST',
      body: JSON.stringify(groupData)
    }),

  updatePermissionGroup: (groupId, groupData) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permission-groups/${groupId}/`, {
      method: 'PUT',
      body: JSON.stringify(groupData)
    }),

  deletePermissionGroup: (groupId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permission-groups/${groupId}/`, { method: 'DELETE' }),

  assignGroupToEmployee: (groupId, employeeId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/permission-groups/${groupId}/assign_to_employee/`, {
      method: 'POST',
      body: JSON.stringify({ employee_id: employeeId })
    }),

  // Revenue Management
  getRevenues: () =>
    fetch(`${API_BASE_URL}/accounts/revenues/`, {
      headers: getAuthHeaders()
    }),

  createRevenue: (revenueData) =>
    fetch(`${API_BASE_URL}/accounts/revenues/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(revenueData)
    }),

  // Products Management
  getAllProducts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/products/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getProduct: (productId) =>
    fetch(`${API_BASE_URL}/v1/products/${productId}/`, {
      headers: getAuthHeaders()
    }),

  createProduct: (productData) =>
    fetch(`${API_BASE_URL}/v1/products/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(productData)
    }),

  updateProduct: (productId, productData) =>
    fetch(`${API_BASE_URL}/v1/products/${productId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(productData)
    }),

  deleteProduct: (productId) =>
    fetch(`${API_BASE_URL}/v1/products/${productId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    }),

  syncProduct: (productId) =>
    fetch(`${API_BASE_URL}/v1/products/${productId}/sync_to_platform/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  getCategories: () =>
    fetch(`${API_BASE_URL}/v1/products/categories/`, {
      headers: getAuthHeaders()
    }),

  // Orders Management
  getAllOrders: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/orders/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getOrder: (orderId) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/`, {
      headers: getAuthHeaders()
    }),

  updateOrderStatus: (orderId, statusData) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/update_status/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(statusData)
    }),

  shipParcelx: (orderId) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/ship_parcelx/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  getShipments: (orderId) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/get_shipments/`, {
      headers: getAuthHeaders()
    }),

  getShipmentDetails: (orderId) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/shipment_details/`, {
      headers: getAuthHeaders()
    }),

  getCourierRates: (orderId, data) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/courier_rates/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }),

  processShipment: (orderId, data) =>
    fetch(`${API_BASE_URL}/v1/orders/${orderId}/process_shipment/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }),

  bulkUpdateOrders: (bulkData) =>
    fetch(`${API_BASE_URL}/v1/orders/bulk_update/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bulkData)
    }),

  // Abandoned Checkouts
  getAbandonedCheckouts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/orders/abandoned/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getAbandonedSummary: () =>
    fetch(`${API_BASE_URL}/v1/orders/abandoned/summary/`, {
      headers: getAuthHeaders()
    }),

  updateAbandonedStatus: (id, status) =>
    fetch(`${API_BASE_URL}/v1/orders/abandoned/${id}/update_status/`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    }),

  addAbandonedNote: (id, notes) =>
    fetch(`${API_BASE_URL}/v1/orders/abandoned/${id}/add_note/`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ notes })
    }),

  // Customers Management
  getCustomers: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/customers/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getAllCustomers: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/customers/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getCustomer: (customerId) =>
    fetch(`${API_BASE_URL}/v1/customers/${customerId}/`, {
      headers: getAuthHeaders()
    }),

  // Chat API
  getConversations: () =>
    fetchWithAuth(`${API_BASE_URL}/accounts/conversations/`),

  getAvailableUsers: () =>
    fetchWithAuth(`${API_BASE_URL}/accounts/conversations/available_users/`),

  getOrCreateConversation: (userId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/conversations/get_or_create/`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId })
    }),

  getMessages: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/messages/?conversation=${conversationId}`),

  sendMessage: (conversationId, content, attachment = null) => {
    if (attachment) {
      const formData = new FormData();
      formData.append('conversation', conversationId);
      formData.append('content', content);
      formData.append('attachment', attachment);

      const token = localStorage.getItem('access_token');
      return fetch(`${API_BASE_URL}/accounts/messages/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
    } else {
      return fetchWithAuth(`${API_BASE_URL}/accounts/messages/`, {
        method: 'POST',
        body: JSON.stringify({ conversation: conversationId, content })
      });
    }
  },

  markMessagesRead: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/accounts/messages/mark_read/`, {
      method: 'POST',
      body: JSON.stringify({ conversation: conversationId })
    }),

  updateCustomer: (customerId, customerData) =>
    fetch(`${API_BASE_URL}/v1/customers/${customerId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(customerData)
    }),

  getCustomerAnalytics: () =>
    fetch(`${API_BASE_URL}/v1/customers/analytics/`, {
      headers: getAuthHeaders()
    }),

  getCustomerOrders: (customerId) =>
    fetch(`${API_BASE_URL}/v1/customers/${customerId}/orders/`, {
      headers: getAuthHeaders()
    }),

  // Integrations Management
  getPlatforms: () =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/`, {
      headers: getAuthHeaders()
    }),

  createPlatform: (platformData) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(platformData)
    }),

  updatePlatform: (platformId, platformData) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(platformData)
    }),

  deletePlatform: (platformId) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    }),

  generateWebhook: (platformId) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/generate_webhook/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  testPlatform: (platformId) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/test/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  syncPlatform: (platformId, syncData) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/sync/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(syncData)
    }),

  // Poll sync progress — returns { status, records_synced, errors, ... }
  syncStatus: (syncLogId) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/sync_status/?sync_log_id=${syncLogId}`, {
      headers: getAuthHeaders()
    }),

  checkAndUpdatePlatform: (platformId, syncData) =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/${platformId}/check_and_update/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(syncData)
    }),

  getIntegrationSummary: () =>
    fetch(`${API_BASE_URL}/v1/integrations/platforms/integration_summary/`, {
      headers: getAuthHeaders()
    }),

  getSyncLogs: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/integrations/sync-logs/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getCouriers: () =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/`, {
      headers: getAuthHeaders()
    }),

  createCourier: (courierData) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(courierData)
    }),

  updateCourier: (courierId, courierData) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/${courierId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(courierData)
    }),

  checkServiceability: (data) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/check_serviceability/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }),

  getShippingRates: (data) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/get_rates/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }),

  createShipment: (courierId, orderData) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/${courierId}/create_shipment_order/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ order_data: orderData })
    }),

  trackShipment: (courierId, trackingNumber) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/${courierId}/track_shipment/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ tracking_number: trackingNumber })
    }),

  generateLabel: (courierId, trackingNumber) =>
    fetch(`${API_BASE_URL}/v1/integrations/couriers/${courierId}/generate_label/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ tracking_number: trackingNumber })
    }),

  // Analytics & Reports
  getAnalytics: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/analytics/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  getReports: (reportType, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/v1/analytics/reports/${reportType}/?${queryString}`, {
      headers: getAuthHeaders()
    });
  },

  // Notifications
  getNotifications: () =>
    fetch(`${API_BASE_URL}/v1/notifications/`, {
      headers: getAuthHeaders()
    }),

  markNotificationRead: (notificationId) =>
    fetch(`${API_BASE_URL}/v1/notifications/${notificationId}/mark_as_read/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  markAllNotificationsRead: () =>
    fetch(`${API_BASE_URL}/v1/notifications/mark_all_read/`, {
      method: 'POST',
      headers: getAuthHeaders()
    }),

  getUnreadNotificationCount: () =>
    fetch(`${API_BASE_URL}/v1/notifications/unread_count/`, {
      headers: getAuthHeaders()
    }),

  broadcastToAdmins: (broadcastData) =>
    fetch(`${API_BASE_URL}/v1/notifications/broadcast_to_admins/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(broadcastData)
    }),

  sendToEmployees: (notificationData) =>
    fetch(`${API_BASE_URL}/v1/notifications/send_to_employees/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(notificationData)
    }),

  // Profile Management
  uploadProfileImage: (formData) =>
    fetch(`${API_BASE_URL}/accounts/profile/image/upload/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: formData
    }),

  updateProfile: (profileData) =>
    fetch(`${API_BASE_URL}/accounts/profile/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData)
    }),

  selectSubscription: (planId) =>
    fetch(`${API_BASE_URL}/accounts/admin/select-subscription/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ plan_id: planId })
    }),

  // Marketing
  getMarketingSettings: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/settings/my_settings/`),

  updateMarketingSettings: (settingsId, settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/settings/${settingsId}/`, {
      method: 'PUT',
      body: JSON.stringify(settingsData)
    }),

  createMarketingSettings: (settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/settings/`, {
      method: 'POST',
      body: JSON.stringify(settingsData)
    }),

  // Marketing Campaigns
  getCampaigns: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/campaigns/`),

  createCampaign: (campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/campaigns/`, {
      method: 'POST',
      body: JSON.stringify(campaignData)
    }),

  sendCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/campaigns/${campaignId}/send_campaign/`, {
      method: 'POST'
    }),

  // Email Lists
  getEmailLists: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/`),

  createEmailList: (listData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/`, {
      method: 'POST',
      body: JSON.stringify(listData)
    }),

  updateEmailList: (listId, listData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/${listId}/`, {
      method: 'PUT',
      body: JSON.stringify(listData)
    }),

  deleteEmailList: (listId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/${listId}/`, {
      method: 'DELETE'
    }),

  // Email Subscribers
  getEmailSubscribers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/subscribers/?${query}`);
  },

  importEmailCSV: (listId, formData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/${listId}/import_csv/`, {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': undefined } // browser will set boundary
    }),

  exportEmailCSV: (listId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/lists/${listId}/export_csv/`),

  importEmailsFromOrders: (listId, filters = {}) =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/email-subscribers/import_from_orders/`, {
      method: 'POST',
      body: JSON.stringify({ email_list_id: listId, filters })
    }),

  // Email Templates
  getEmailTemplates: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/`),

  createEmailTemplate: (templateData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/`, {
      method: 'POST',
      body: JSON.stringify(templateData)
    }),

  updateEmailTemplate: (templateId, templateData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/${templateId}/`, {
      method: 'PUT',
      body: JSON.stringify(templateData)
    }),

  deleteEmailTemplate: (templateId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/${templateId}/`, {
      method: 'DELETE'
    }),

  // Email Campaigns
  getEmailCampaigns: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/`),

  createEmailCampaign: (campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/`, {
      method: 'POST',
      body: JSON.stringify(campaignData)
    }),

  updateEmailCampaign: (campaignId, campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/`, {
      method: 'PUT',
      body: JSON.stringify(campaignData)
    }),

  deleteEmailCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/`, {
      method: 'DELETE'
    }),

  sendCampaignNow: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/send_now/`, {
      method: 'POST'
    }),

  sendCampaignTest: (campaignId, testEmail) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/send_test/`, {
      method: 'POST',
      body: JSON.stringify({ test_email: testEmail })
    }),

  getEmailCampaignReport: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/report/`),

  duplicateEmailCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/duplicate/`, {
      method: 'POST'
    }),

  // Email Settings
  getEmailSettings: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/settings/`),

  updateEmailSettings: (settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/settings/`, {
      method: 'POST', // The viewset list/create handles it
      body: JSON.stringify(settingsData)
    }),

  patchEmailSettings: (settingsId, settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/settings/${settingsId}/`, {
      method: 'PATCH',
      body: JSON.stringify(settingsData)
    }),

  testEmailConnection: (settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/settings/test_connection/`, {
      method: 'POST',
      body: JSON.stringify(settingsData)
    }),

  getRules: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/rules/`),

  createRule: (ruleData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/rules/`, {
      method: 'POST',
      body: JSON.stringify(ruleData)
    }),

  updateRule: (ruleId, ruleData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/rules/${ruleId}/`, {
      method: 'PUT',
      body: JSON.stringify(ruleData)
    }),

  deleteRule: (ruleId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/rules/${ruleId}/`, {
      method: 'DELETE'
    }),

  toggleRule: (ruleId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/rules/${ruleId}/toggle/`, {
      method: 'POST'
    }),

  deleteEmailTemplate: (templateId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/${templateId}/`, {
      method: 'DELETE'
    }),

  duplicateEmailTemplate: (templateId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/templates/${templateId}/duplicate/`, {
      method: 'POST'
    }),

  deleteEmailCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/`, {
      method: 'DELETE'
    }),

  duplicateEmailCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/email-marketing/campaigns/${campaignId}/duplicate/`, {
      method: 'POST'
    }),

  // Notification Logs
  getNotificationLogs: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchWithAuth(`${API_BASE_URL}/v1/marketing/notification-logs/?${queryString}`);
  },

  getNotificationStats: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/marketing/notification-logs/stats/`),

  // WhatsApp Marketing APIs
  getWhatsAppSettings: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/settings/`),

  createWhatsAppSettings: (settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/settings/`, {
      method: 'POST',
      body: JSON.stringify(settingsData)
    }),

  updateWhatsAppSettings: (settingsId, settingsData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/settings/${settingsId}/`, {
      method: 'PUT',
      body: JSON.stringify(settingsData)
    }),

  testWhatsAppConnection: (settingsId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/settings/${settingsId}/test_connection/`, {
      method: 'POST'
    }),

  getWhatsAppContacts: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/`),

  createWhatsAppContact: (contactData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/`, {
      method: 'POST',
      body: JSON.stringify(contactData)
    }),

  updateWhatsAppContact: (contactId, contactData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/${contactId}/`, {
      method: 'PUT',
      body: JSON.stringify(contactData)
    }),

  deleteWhatsAppContact: (contactId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/${contactId}/`, {
      method: 'DELETE'
    }),

  blockWhatsAppContact: (contactId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/${contactId}/block/`, {
      method: 'POST'
    }),

  unblockWhatsAppContact: (contactId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/${contactId}/unblock/`, {
      method: 'POST'
    }),

  importWhatsAppContactsCSV: (formData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/import_csv/`, {
      method: 'POST',
      body: formData
    }),

  exportWhatsAppContactsCSV: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/export_csv/`),

  getWhatsAppConversations: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/conversations/`),

  archiveWhatsAppConversation: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/conversations/${conversationId}/archive/`, {
      method: 'POST'
    }),

  unarchiveWhatsAppConversation: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/conversations/${conversationId}/unarchive/`, {
      method: 'POST'
    }),

  markWhatsAppConversationRead: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/conversations/${conversationId}/mark_read/`, {
      method: 'POST'
    }),

  getWhatsAppMessages: (conversationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/messages/?conversation=${conversationId}`),

  sendWhatsAppMessage: (messageData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/messages/send_message/`, {
      method: 'POST',
      body: JSON.stringify(messageData)
    }),

  getWhatsAppTemplates: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/`),

  createWhatsAppTemplate: (templateData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/`, {
      method: 'POST',
      body: JSON.stringify(templateData)
    }),

  updateWhatsAppTemplate: (templateId, templateData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/${templateId}/`, {
      method: 'PUT',
      body: JSON.stringify(templateData)
    }),

  deleteWhatsAppTemplate: (templateId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/${templateId}/`, {
      method: 'DELETE'
    }),

  submitWhatsAppTemplateForApproval: (templateId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/${templateId}/submit_for_approval/`, {
      method: 'POST'
    }),

  getWhatsAppCampaigns: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/`),

  createWhatsAppCampaign: (campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/`, {
      method: 'POST',
      body: JSON.stringify(campaignData)
    }),

  updateWhatsAppCampaign: (campaignId, campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/`, {
      method: 'PUT',
      body: JSON.stringify(campaignData)
    }),

  deleteWhatsAppCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/`, {
      method: 'DELETE'
    }),

  sendWhatsAppCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/send_now/`, {
      method: 'POST'
    }),

  pauseWhatsAppCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/pause/`, {
      method: 'POST'
    }),

  resumeWhatsAppCampaign: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/resume/`, {
      method: 'POST'
    }),

  getWhatsAppCampaignReport: (campaignId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/report/`),

  getWhatsAppChatbots: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbots/`),

  createWhatsAppChatbot: (chatbotData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbots/`, {
      method: 'POST',
      body: JSON.stringify(chatbotData)
    }),

  updateWhatsAppChatbot: (chatbotId, chatbotData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbots/${chatbotId}/`, {
      method: 'PUT',
      body: JSON.stringify(chatbotData)
    }),

  deleteWhatsAppChatbot: (chatbotId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbots/${chatbotId}/`, {
      method: 'DELETE'
    }),

  toggleWhatsAppChatbot: (chatbotId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbots/${chatbotId}/toggle/`, {
      method: 'POST'
    }),

  getWhatsAppChatbotFlows: (chatbotId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbot-flows/?chatbot=${chatbotId}`),

  createWhatsAppChatbotFlow: (flowData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbot-flows/`, {
      method: 'POST',
      body: JSON.stringify(flowData)
    }),

  updateWhatsAppChatbotFlow: (flowId, flowData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbot-flows/${flowId}/`, {
      method: 'PUT',
      body: JSON.stringify(flowData)
    }),

  deleteWhatsAppChatbotFlow: (flowId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/chatbot-flows/${flowId}/`, {
      method: 'DELETE'
    }),

  getWhatsAppAutomations: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/automations/`),

  createWhatsAppAutomation: (automationData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/automations/`, {
      method: 'POST',
      body: JSON.stringify(automationData)
    }),

  updateWhatsAppAutomation: (automationId, automationData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/automations/${automationId}/`, {
      method: 'PUT',
      body: JSON.stringify(automationData)
    }),

  deleteWhatsAppAutomation: (automationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/automations/${automationId}/`, {
      method: 'DELETE'
    }),

  toggleWhatsAppAutomation: (automationId) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/automations/${automationId}/toggle/`, {
      method: 'POST'
    }),

  getWhatsAppAPILogs: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/api-logs/`),

  // WhatsApp Campaign specific actions
  fetchWhatsAppTemplatesFromMeta: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/templates/fetch_from_meta/`),

  getWhatsAppContactLists: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/get_lists/`),

  createWhatsAppCampaignWithDetails: (campaignData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/create_campaign/`, {
      method: 'POST',
      body: JSON.stringify(campaignData)
    }),

  sendWhatsAppTestMessage: (campaignId, testData) =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/campaigns/${campaignId}/test_message/`, {
      method: 'POST',
      body: JSON.stringify(testData)
    }),

  importWhatsAppContactsFromOrders: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/whatsapp-marketing/contacts/import_from_orders/`, {
      method: 'POST'
    }),
};

// Analytics API
export const analyticsAPI = {
  getAdminDashboard: (period = '30') =>
    fetchWithAuth(`${API_BASE_URL}/v1/analytics/admin/dashboard/?period=${period}`).then(r => r.json()),

  getStoreAnalytics: (storeId, period = '30') =>
    fetchWithAuth(`${API_BASE_URL}/v1/analytics/store/${storeId}/?period=${period}`).then(r => r.json()),

  getCustomerAnalytics: (period = '30') =>
    fetchWithAuth(`${API_BASE_URL}/v1/analytics/customers/?period=${period}`).then(r => r.json()),

  getProductAnalytics: () =>
    fetchWithAuth(`${API_BASE_URL}/v1/analytics/products/`).then(r => r.json()),

  getRevenueReport: (period = '30') =>
    fetchWithAuth(`${API_BASE_URL}/v1/analytics/revenue/?period=${period}`).then(r => r.json()),
};

// Subscription Plans API
export const subscriptionAPI = {
  getPlans: () =>
    fetch(`${API_BASE_URL}/accounts/subscription-plans/`, {
      headers: getPublicHeaders()
    }),

  createPlan: (planData) =>
    fetch(`${API_BASE_URL}/accounts/subscription-plans/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(planData)
    }),

  updatePlan: (planId, planData) =>
    fetch(`${API_BASE_URL}/accounts/subscription-plans/${planId}/`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(planData)
    }),

  deletePlan: (planId) =>
    fetch(`${API_BASE_URL}/accounts/subscription-plans/${planId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    })
};

// ── Courier & Shipping API ────────────────────────────────────────────────────
export const courierAPI = {
  // Courier CRUD (integrations app)
  getCouriers: (params = '') =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/${params}`),

  getCourier: (id) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/${id}/`),

  createCourier: (data) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/`, {
      method: 'POST', body: JSON.stringify(data)
    }),

  updateCourier: (id, data) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/${id}/`, {
      method: 'PATCH', body: JSON.stringify(data)
    }),

  deleteCourier: (id) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/${id}/`, { method: 'DELETE' }),

  // Test courier connection
  testCourierConnection: (courierId, pincode = '110001') =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/check_serviceability/`, {
      method: 'POST',
      body: JSON.stringify({ delivery_pincode: pincode, courier_id: courierId })
    }),

  checkServiceability: (data) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/check_serviceability/`, {
      method: 'POST', body: JSON.stringify(data)
    }),

  getShippingRates: (data) =>
    fetchWithAuth(`${API_BASE_URL}/v1/integrations/couriers/get_rates/`, {
      method: 'POST', body: JSON.stringify(data)
    }),

  // ParcelX proxy endpoints (orders app)
  parcelx: {
    rates: (params) => {
      const qs = new URLSearchParams(params).toString();
      return fetchWithAuth(`${API_BASE_URL}/v1/shipping/rates/?${qs}`);
    },
    pincode: (params) => {
      const qs = new URLSearchParams(params).toString();
      return fetchWithAuth(`${API_BASE_URL}/v1/shipping/pincode/?${qs}`);
    },
    activeCouriers: () =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/couriers/`),
    tracking: (awb, provider = 'parcelx') =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/tracking/?awb=${awb}&provider=${provider}`),
    manifest: (params) => {
      const qs = new URLSearchParams(params).toString();
      return fetchWithAuth(`${API_BASE_URL}/v1/shipping/manifest/?${qs}`);
    },
    manifestPost: (data) =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/manifest/`, {
        method: 'POST', body: JSON.stringify(data)
      }),
    ndr: (page = 1, ndr_type = 'ACTIVE') =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/ndr/?page=${page}&ndr_type=${ndr_type}`),
    ndrAction: (data) =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/ndr-action/`, {
        method: 'POST', body: JSON.stringify(data)
      }),
    shipmentDetails: (params) => {
      const qs = new URLSearchParams(params).toString();
      return fetchWithAuth(`${API_BASE_URL}/v1/shipping/shipment-details/?${qs}`);
    },
    label: (awb, labelType = 'label') =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/label/?awb=${awb}&label_type=${labelType}`),
    pickup: (pickupId) =>
      fetchWithAuth(`${API_BASE_URL}/v1/shipping/pickup/?pickup_id=${pickupId}`),
    dtdcRates: (params) => {
      const qs = new URLSearchParams(params).toString();
      return fetchWithAuth(`${API_BASE_URL}/v1/shipping/dtdc-rates/?${qs}`);
    },
  },

};

// Settings API
export const settingsAPI = {
  getSettings: () =>
    fetch(`${API_BASE_URL}/v1/settings/settings/`, {
      headers: getAuthHeaders()
    }),

  updateSettings: (settingsId, settingsData) =>
    fetch(`${API_BASE_URL}/v1/settings/settings/${settingsId}/`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(settingsData)
    }),

  testEmail: (testEmailData) =>
    fetch(`${API_BASE_URL}/v1/settings/settings/test_email/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(testEmailData)
    }),

  sendEmailToAdmins: (emailData) =>
    fetch(`${API_BASE_URL}/v1/settings/email/send-to-admins/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(emailData)
    }),

  getPaymentSettings: () =>
    fetch(`${API_BASE_URL}/v1/settings/settings/`, {
      headers: getPublicHeaders()
    })
};

const apiService = {
  get: (url) => {
    const fullUrl = url.startsWith('/v1/') ? `${API_BASE_URL}${url}` : `${API_BASE_URL}/v1${url}`;
    return fetchWithAuth(fullUrl).then(r => r.json());
  },
  post: (url, data) => {
    const fullUrl = url.startsWith('/v1/') ? `${API_BASE_URL}${url}` : `${API_BASE_URL}/v1${url}`;
    return fetchWithAuth(fullUrl, {
      method: 'POST',
      body: JSON.stringify(data)
    }).then(r => r.json());
  },
  put: (url, data) => {
    const fullUrl = url.startsWith('/v1/') ? `${API_BASE_URL}${url}` : `${API_BASE_URL}/v1${url}`;
    return fetchWithAuth(fullUrl, {
      method: 'PUT',
      body: JSON.stringify(data)
    }).then(r => r.json());
  },
  patch: (url, data) => {
    const fullUrl = url.startsWith('/v1/') ? `${API_BASE_URL}${url}` : `${API_BASE_URL}/v1${url}`;
    return fetchWithAuth(fullUrl, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }).then(r => r.json());
  },
  delete: (url) => {
    const fullUrl = url.startsWith('/v1/') ? `${API_BASE_URL}${url}` : `${API_BASE_URL}/v1${url}`;
    return fetchWithAuth(fullUrl, {
      method: 'DELETE'
    }).then(r => r.ok ? {} : r.json());
  },
  authAPI,
  superAdminAPI,
  adminAPI,
  subscriptionAPI,
  settingsAPI
};

export default apiService;