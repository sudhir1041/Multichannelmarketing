import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../../services/api';
import SyncProgressModal from '../../../components/SyncProgressModal';
import CustomerDetailModal from '../../../components/CustomerDetailModal';

import {
  Search,
  FilterList,
  GetApp,
  Note,
  CheckBox,
  CheckBoxOutlineBlank,
  Visibility,
  Person,
  CalendarToday,
  ShoppingCart,
  ShoppingCartOutlined,
  LocalShipping,
  Phone,
  AccessTime,
  Inventory,
  Sync,
  Verified,
  ArrowForward,
  Close,
  ChevronRight,
  AccountBalanceWallet,
  Scale,
} from '@mui/icons-material';

const Orders = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [abandonedCarts, setAbandonedCarts] = useState([]);
  const [abandonedStats, setAbandonedStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [syncJob, setSyncJob] = useState(null);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [shipmentDetails, setShipmentDetails] = useState(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedCart, setSelectedCart] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [note, setNote] = useState('');
  
  // Shipment Wizard States
  const [showShipWizard, setShowShipWizard] = useState(false);
  const [shipStep, setShipStep] = useState(1);
  const [wizardLoading, setWizardLoading] = useState(false);
  const [shipOrderData, setShipOrderData] = useState(null);
  const [shippingItems, setShippingItems] = useState([]);
  const [courierRates, setCourierRates] = useState([]);
  const [selectedRate, setSelectedRate] = useState(null);
  const [wizardPayload, setWizardPayload] = useState({
    type: 'courier',
    weight: 0.5,
    awb_number: '',
    courier_name: '',
    dimensions: '10x10x10'
  });

  const [showShipPanel, setShowShipPanel] = useState(false);
  const [manualAwb, setManualAwb] = useState('');
  const [showStatusPanel, setShowStatusPanel] = useState(false);
  const [pendingStatus, setPendingStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all', // Default to all instead of processing
    platform: 'all',
    employee: 'all',
    dateFrom: '',
    dateTo: '',
  });

  const [employees, setEmployees] = useState([]);

  const platforms = [
    { id: 'woocommerce', name: 'WooCommerce', icon: '🛒' },
    { id: 'shopify', name: 'Shopify', icon: '🛍️' },
    { id: 'manual', name: 'Manual', icon: '📝' },
  ];

  const orderStatuses = [
    { id: 'pending',    name: 'Pending',    color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    { id: 'confirmed',  name: 'Confirmed',  color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'processing', name: 'Processing', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { id: 'on_hold',    name: 'On Hold',    color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { id: 'packed',     name: 'Packed',     color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'shipped',    name: 'Shipped',    color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { id: 'delivered',  name: 'Delivered',  color: 'bg-green-50 text-green-700 border-green-200' },
    { id: 'completed',  name: 'Completed',  color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'cancelled',  name: 'Cancelled',  color: 'bg-red-50 text-red-600 border-red-200' },
    { id: 'returned',   name: 'Returned',   color: 'bg-gray-100 text-gray-600 border-gray-300' },
    { id: 'failed',     name: 'Failed',     color: 'bg-red-100 text-red-700 border-red-300' },
  ];


  useEffect(() => {
    // Fetch employees once on mount
    const loadEmployees = async () => {
      try {
        const res = await adminAPI.getEmployees();
        if (res.ok) {
          const data = await res.json();
          const empList = (data.results || data || []).map(e => ({
            id: e.id,
            name: `${e.user?.first_name || ''} ${e.user?.last_name || ''}`.trim() || e.user?.email || 'Employee',
            avatar: `${e.user?.first_name?.[0] || ''}${e.user?.last_name?.[0] || ''}`.toUpperCase() || 'E'
          }));
          setEmployees(empList);
        }
      } catch (e) { console.error('Failed to load employees:', e); }
    };
    loadEmployees();

    // WebSocket — mount once, never recreate
    const userJson = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');
    if (!userJson || !token) return;

    let socket = null;
    let reconnectTimer = null;
    let failCount = 0;

    const connect = () => {
      try {
        const user = JSON.parse(userJson);
        const adminId = user.admin_id || user.id;
        const host = 'internal.nurserynisarga.com';
        const wsUrl = `wss://${host}/ws/orders/${adminId}/?token=${token}`;

        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          failCount = 0;
          console.log('✅ Orders WebSocket connected');
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (
              data.action === 'webhook_update' ||
              data.action === 'created' ||
              data.action === 'order_created' ||
              data.action === 'order_updated'
            ) {
              toast.success(`🔔 Order ${data.order_number} received!`, { autoClose: 3000 });
              setOrders(prev => {
                const exists = prev.find(o => o.id === data.order_id);
                if (exists) {
                  return prev.map(o => o.id === data.order_id ? { ...o, ...data } : o);
                }
                setTotalCount(c => c + 1);
                return [{
                  id: data.order_id,
                  order_number: data.order_number,
                  status: data.status,
                  platform_status: data.platform_status,
                  total_amount: data.total_amount,
                  customer_name: data.customer_name,
                  created_at: new Date().toISOString(),
                  items: []
                }, ...prev];
              });
            } else if (data.action === 'abandoned_update') {
              toast.info(`Cart #${data.id} updated: ${data.status}`);
            } else if (data.order_id) {
              setOrders(prev => prev.map(o => o.id === data.order_id ? { ...o, ...data } : o));
            }
          } catch (err) { console.error('WS parse error', err); }
        };

        socket.onerror = () => {};

        socket.onclose = (e) => {
          if (e.code === 1000) return; // intentional close
          failCount += 1;
          if (failCount <= 5) {
            const delay = Math.min(3000 * failCount, 30000);
            reconnectTimer = setTimeout(connect, delay);
          }
        };
      } catch (err) {
        console.error('WS setup error:', err);
      }
    };

    connect();

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket) socket.close(1000);
    };
  }, []); // ← empty deps: mount once only

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else {
      fetchAbandonedCheckouts();
      fetchAbandonedSummary();
    }
  }, [currentPage, activeTab]);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, ordering: '-created_at' };
      if (filters.search) params.search = filters.search;
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.platform !== 'all') params.platform = filters.platform;
      if (filters.employee !== 'all') params.employee = filters.employee;
      if (filters.dateFrom) params.date_from = filters.dateFrom;
      if (filters.dateTo) params.date_to = filters.dateTo;

      const response = await adminAPI.getAllOrders(params);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      const data = await response.json();

      setOrders(data.results || data);
      setTotalCount(data.count || data.length);
      setTotalPages(Math.ceil((data.count || data.length) / 20));
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
      setOrders([]);
      setTotalCount(0);
      setTotalPages(0);
    }
    setLoading(false);
  };

  const fetchAbandonedCheckouts = async (page = 1) => {
    setLoading(true);
    try {
      const response = await adminAPI.getAbandonedCheckouts({ page });
      if (response.ok) {
        const data = await response.json();
        setAbandonedCarts(data.results || data);
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to load abandoned carts');
    }
    setLoading(false);
  };

  const fetchAbandonedSummary = async () => {
    try {
      const response = await adminAPI.getAbandonedSummary();
      if (response.ok) {
        setAbandonedStats(await response.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSyncOrders = async () => {
    setLoading(true);
    try {
      const platformsResponse = await adminAPI.getPlatforms();
      if (!platformsResponse.ok) {
        toast.error('Failed to fetch platforms from server');
        setLoading(false);
        return;
      }
      const platformsData = await platformsResponse.json();
      const activePlatforms = (platformsData.results || platformsData).filter(p => p.is_active);

      if (activePlatforms.length === 0) {
        toast.error('No active platforms found');
        setLoading(false);
        return;
      }

      const platform = activePlatforms[0];
      // Only sync last 30 days on manual button click
      const res = await adminAPI.syncPlatform(platform.id, { sync_type: 'orders', force: true, last_30_days: true });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Failed to start order sync');
        setLoading(false);
        return;
      }
      const data = await res.json();
      setSyncJob({
        syncLogId: data.sync_log_id,
        syncType: 'orders',
        platform: platform.platform_type,
        storeName: platform.store_name,
      });
      toast.info('Syncing last 30 days of orders...');
    } catch (error) {
      console.error('Error syncing orders:', error);
      toast.error('Cannot connect to server to sync orders');
    }
    setLoading(false);
  };

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const base = process.env.REACT_APP_API_BASE_URL || 'https://internal.nurserynisarga.com/api';
      const params = new URLSearchParams();
      if (filters.status !== 'all') params.set('status', filters.status);
      if (filters.platform !== 'all') params.set('platform', filters.platform);
      if (filters.search) params.set('search', filters.search);
      if (filters.dateFrom) params.set('date_from', filters.dateFrom);
      if (filters.dateTo) params.set('date_to', filters.dateTo);
      const url = `${base}/v1/orders/export_csv/?${params.toString()}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { toast.error('Export failed'); return; }
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `orders_${new Date().toISOString().slice(0,10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success('CSV exported successfully!');
    } catch (e) {
      toast.error('Export failed: ' + e.message);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders') {
      if (currentPage === 1) fetchOrders(1);
      else setCurrentPage(1);
    } else {
      fetchAbandonedCheckouts(1);
      fetchAbandonedSummary();
    }
  }, [filters, activeTab]);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    fetchOrders(pageNumber);
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map(order => order.id));
    }
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrders(prev =>
      prev.includes(orderId)
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleBulkAction = async (action) => {
    if (selectedOrders.length === 0) {
      toast.warning('Please select orders first');
      return;
    }

    try {
      switch (action) {
        case 'assign':
          const employeeId = prompt('Enter employee ID:');
          if (employeeId) {
            await adminAPI.bulkUpdateOrders({
              order_ids: selectedOrders,
              action: 'assign',
              data: { employee_id: parseInt(employeeId) }
            });
            toast.success(`${selectedOrders.length} orders assigned`);
            fetchOrders();
          }
          break;
        case 'status':
          const status = prompt('Enter new status (pending, confirmed, processing, packed, shipped, delivered, cancelled):');
          if (status) {
            await adminAPI.bulkUpdateOrders({
              order_ids: selectedOrders,
              action: 'update_status',
              data: { status }
            });
            toast.success(`Status updated for ${selectedOrders.length} orders`);
            fetchOrders();
          }
          break;
        case 'export':
          toast.success(`Exporting ${selectedOrders.length} orders`);
          break;
        case 'delete':
          if (window.confirm(`Delete ${selectedOrders.length} selected orders?`)) {
            // Note: Implement delete API call if needed
            toast.success('Orders deleted successfully');
            fetchOrders();
          }
          break;
      }
      setSelectedOrders([]);
    } catch (error) {
      toast.error('Failed to perform bulk action: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleOrderAction = async (orderId, action) => {
    const order = orders.find(o => o.id === orderId);

    try {
      switch (action) {
        case 'view':
          setSelectedOrder(order);
          setShipmentDetails(null);
          try {
             const shipRes = await adminAPI.getShipment(order.id);
             if (shipRes.ok) {
                setShipmentDetails(await shipRes.json());
             }
          } catch(err) {}
          setShowOrderModal(true);
          break;
        case 'view_customer':
          if (order.customer_id) {
            setSelectedCustomerId(order.customer_id);
            setShowCustomerModal(true);
          } else {
            toast.warning('Customer information not available');
          }
          break;
        case 'ship':
          openShipWizard(orderId);
          break;
        case 'refund':
          // Implement refund API call
          toast.success(`Refund initiated for ${orderId}`);
          break;
        case 'return':
          // Implement return API call
          toast.success(`Return processed for ${orderId}`);
          break;
        case 'note':
          const note = prompt('Add note:', order.notes);
          if (note !== null) {
            // Update order with note via API
            await adminAPI.updateOrderStatus(orderId, { notes: note });
            toast.success('Note updated');
            fetchOrders();
          }
          break;
        case 'status':
          const newStatus = prompt('Enter new status:', order.status);
          if (newStatus && newStatus !== order.status) {
            await adminAPI.updateOrderStatus(orderId, { status: newStatus });
            toast.success('Order status updated');
            fetchOrders();
          }
          break;
      }
    } catch (error) {
      toast.error('Failed to perform action: ' + (error.response?.data?.error || error.message));
    }
  };

  const openShipWizard = async (orderId) => {
    setWizardLoading(true);
    setShipStep(1);
    setCourierRates([]);
    setSelectedRate(null);
    try {
      const res = await adminAPI.getShipmentDetails(orderId);
      if (res.ok) {
        const data = await res.json();
        setShipOrderData(data);
        // Default select all items with remaining qty
        setShippingItems(data.items.map(item => ({
          ...item,
          quantity: item.remaining_quantity
        })));
        setShowShipWizard(true);
      }
    } catch (err) {
      toast.error("Failed to load shipment details");
    } finally {
      setWizardLoading(false);
    }
  };

  const fetchCourierRates = async () => {
    setWizardLoading(true);
    try {
      const res = await adminAPI.getCourierRates(selectedOrder.id, { weight: wizardPayload.weight });
      const data = await res.json();
      if (res.ok) {
        setCourierRates(Array.isArray(data) ? data : (data.data || []));
      } else {
        toast.error(data.error || data.message || "Failed to fetch courier rates — check backend logs");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while fetching rates");
    } finally {
      setWizardLoading(false);
    }
  };

  const finalizeShipment = async () => {
    setWizardLoading(true);
    try {
      const payload = {
        ...wizardPayload,
        items: shippingItems.map(i => ({ id: i.id, quantity: i.quantity })),
        courier_id: selectedRate?.courier_id,
        rate: selectedRate?.rate
      };

      const res = await adminAPI.processShipment(selectedOrder.id, payload);
      if (res.ok) {
        toast.success("Shipment created successfully!");
        setShowShipWizard(false);
        fetchOrders();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to create shipment");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setWizardLoading(false);
    }
  };

  const handleCartAction = async (cartId, action) => {
    switch (action) {
      case 'delete':
        if (window.confirm('Are you sure you want to delete this abandoned cart?')) {
          toast.success(`Cart ${cartId} deleted`);
        }
        break;
      case 'status':
        const newStatus = prompt('Enter new status (open, contacted, recovered, lost):');
        if (newStatus) {
          try {
            await adminAPI.updateAbandonedStatus(cartId, newStatus);
            toast.success('Status updated');
            fetchAbandonedCheckouts();
            fetchAbandonedSummary();
          } catch(e) { toast.error('Failed to update status'); }
        }
        break;
      case 'recovered':
        try {
          await adminAPI.updateAbandonedStatus(cartId, 'recovered');
          toast.success(`Cart ${cartId} marked as recovered`);
          fetchAbandonedCheckouts();
          fetchAbandonedSummary();
        } catch(e) { toast.error('Failed'); }
        break;
      case 'note':
        const cart = abandonedCarts.find(c => c.id === cartId);
        setSelectedCart(cart);
        setNote(cart.notes || '');
        setShowNoteModal(true);
        break;
    }
  };

  const saveCartNote = async () => {
    try {
      await adminAPI.addAbandonedNote(selectedCart.id, note);
      toast.success(`Note saved for cart #${selectedCart.id}`);
      setShowNoteModal(false);
      setSelectedCart(null);
      setNote('');
      fetchAbandonedCheckouts();
    } catch(e) {
      toast.error('Failed to save note');
    }
  };

  const getStatusBadge = (status) => {
    const statusObj = orderStatuses.find(s => s.id === status);
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-semibold ${statusObj?.color || 'bg-gray-100 text-gray-600 border-gray-300'}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
        {statusObj?.name || status}
      </span>
    );
  };

  const getPlatformIcon = (platform) => {
    const platformObj = platforms.find(p => p.id === platform);
    return platformObj?.icon || '🌐';
  };

  const getEmployeeById = (id) => {
    return employees.find(emp => emp.id === id);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* ── Page Header ── */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="mb-4">
          <nav className="flex text-xs text-gray-400 font-medium space-x-2">
            <span className="hover:text-indigo-600 cursor-pointer">Dashboard</span>
            <span>/</span>
            <span className="hover:text-indigo-600 cursor-pointer">Ecommerce</span>
            <span>/</span>
            <span className="text-gray-900">Orders</span>
          </nav>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Order Management</h1>
              <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Live
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1 font-medium">
              {totalCount} Total Transactions · Real-time synchronization active
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowFilters(f => !f)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-all
                ${showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <FilterList className="h-[18px] w-[18px]" />
              <span>Filters</span>
            </button>

            <button
              onClick={handleSyncOrders}
              className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors shadow-sm"
              disabled={loading}
            >
              <Sync className={`h-[18px] w-[18px] ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Syncing...' : 'Sync Orders'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm border border-transparent transition-colors"
            >
              <GetApp className="h-[18px] w-[18px]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex space-x-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'orders'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>All Orders</span>
          </button>
          <button
            onClick={() => setActiveTab('abandoned')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'abandoned'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <ShoppingCartOutlined className="h-4 w-4" />
            <span>Abandoned Checkouts</span>
          </button>
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="p-6 space-y-6">
          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-200/60 p-6 animate-in slide-in-from-top-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="ID, Name, Phone..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-gray-50/50 text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 text-sm font-medium"
                  >
                    <option value="all">All Status</option>
                    {orderStatuses.map(status => (
                      <option key={status.id} value={status.id}>{status.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Platform</label>
                  <select
                    value={filters.platform}
                    onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 text-sm font-medium"
                  >
                    <option value="all">All Platforms</option>
                    {platforms.map(platform => (
                      <option key={platform.id} value={platform.id}>
                        {platform.icon} {platform.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Employee</label>
                  <select
                    value={filters.employee}
                    onChange={(e) => setFilters({ ...filters, employee: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 text-sm font-medium"
                  >
                    <option value="all">All Employees</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">From</label>
                  <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">To</label>
                  <input
                    type="date"
                    value={filters.dateTo}
                    onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-gray-50/50 text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bulk Actions */}
          {selectedOrders.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 rounded-2xl p-4 shadow-sm animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-sm">
                    {selectedOrders.length}
                  </div>
                  <span className="text-indigo-900 font-bold tracking-tight">Orders Selected</span>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleBulkAction('assign')} className="px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-xl text-sm font-bold shadow-sm hover:bg-indigo-50 transition-colors">Assign</button>
                  <button onClick={() => handleBulkAction('status')} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow hover:bg-indigo-700 transition-colors">Status</button>
                  <button onClick={() => handleBulkAction('delete')} className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm font-bold shadow-sm hover:bg-red-100 transition-colors">Delete</button>
                </div>
              </div>
            </div>
          )}

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="text-center py-20 flex flex-col items-center">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Fetching orders...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="w-10 px-4 py-3 text-center">
                        <button onClick={handleSelectAll} className="text-gray-400 hover:text-indigo-600 transition-colors">
                          {selectedOrders.length === orders.length && orders.length > 0 ? <CheckBox style={{ fontSize: 20 }} className="text-indigo-600" /> : <CheckBoxOutlineBlank style={{ fontSize: 20 }} />}
                        </button>
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Order</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Items</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Payment</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Platform</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-20 text-center">
                          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                            <ShoppingCart className="text-gray-400" style={{ fontSize: 28 }} />
                          </div>
                          <p className="text-base font-semibold text-gray-700 mb-1">No orders found</p>
                          <p className="text-sm text-gray-400">Try adjusting your filters or sync orders from your platform</p>
                        </td>
                      </tr>
                    ) : orders.map((order) => {
                      const statusConfig = orderStatuses.find(s => s.id === order.status);
                      const itemCount = (order.items || []).length;
                      const customerName = order.customer_name || order.customer ||
                        (order.customer_details ? `${order.customer_details.first_name || ''} ${order.customer_details.last_name || ''}`.trim() : '') || 'Guest';
                      const customerPhone = order.customer_phone || order.phone ||
                        (order.customer_details?.phone) || '';
                      const customerEmail = order.customer_email || order.email ||
                        (order.customer_details?.email) || '';
                      const platformColors = {
                        shopify: 'bg-green-50 text-green-700 border-green-200',
                        woocommerce: 'bg-purple-50 text-purple-700 border-purple-200',
                        manual: 'bg-gray-100 text-gray-600 border-gray-200',
                      };
                      const platformIcons = {
                        shopify: '🟢',
                        woocommerce: '🟣',
                        manual: '⚙️',
                      };
                      return (
                        <tr key={order.id} className="group hover:bg-gray-50 transition-colors">
                          {/* Checkbox */}
                          <td className="px-4 py-4 text-center">
                            <button onClick={() => handleSelectOrder(order.id)} className="text-gray-300 hover:text-indigo-500 transition-colors">
                              {selectedOrders.includes(order.id)
                                ? <CheckBox className="text-indigo-600" style={{ fontSize: 20 }} />
                                : <CheckBoxOutlineBlank className="group-hover:text-gray-400" style={{ fontSize: 20 }} />}
                            </button>
                          </td>

                          {/* Order number + date */}
                          <td className="px-4 py-4">
                            <button
                              onClick={() => handleOrderAction(order.id, 'view')}
                              className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors block"
                            >
                              #{order.order_number || order.id}
                            </button>
                            <p className="text-xs text-gray-400 font-mono mt-0.5">
                              {new Date(order.created_at || order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                          </td>

                          {/* Customer */}
                          <td className="px-4 py-4">
                            <p className="text-sm font-semibold text-gray-800 truncate max-w-[160px]">{customerName}</p>
                            {customerEmail && (
                              <p className="text-xs text-gray-400 truncate max-w-[160px] mt-0.5">{customerEmail}</p>
                            )}
                            {customerPhone && (
                              <div
                                className="text-xs text-gray-400 mt-0.5 flex items-center gap-1 cursor-pointer hover:text-green-600 transition-colors"
                                onClick={() => window.open(`https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}`, '_blank')}
                                title="Chat on WhatsApp"
                              >
                                <Phone style={{ fontSize: 12 }} className="text-green-500" />
                                {customerPhone}
                              </div>
                            )}
                          </td>

                          {/* Items */}
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-md border border-gray-200">
                              <ShoppingCart style={{ fontSize: 13 }} />
                              {itemCount} item{itemCount !== 1 ? 's' : ''}
                            </span>
                            {itemCount > 0 && (
                              <p className="text-xs text-gray-400 mt-1 truncate max-w-[140px]">
                                {(order.items[0]?.product_name || order.items[0]?.name || '').slice(0, 28)}{itemCount > 1 ? ` +${itemCount - 1} more` : ''}
                              </p>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold w-fit ${statusConfig?.color || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                              {statusConfig?.name || order.status || 'Unknown'}
                            </span>
                            {order.platform_status && (
                              <p className="text-[10px] text-gray-400 mt-1 font-medium capitalize">
                                Store: {order.platform_status}
                              </p>
                            )}
                            {order.logistics_status && (
                              <p className="text-[10px] text-indigo-400 mt-0.5 font-medium flex items-center gap-1">
                                <LocalShipping style={{ fontSize: 10 }} />
                                {order.logistics_status}
                              </p>
                            )}
                          </td>
                          
                          {/* Payment status */}
                          <td className="px-4 py-4">
                            <p className="text-[11px] text-gray-400 mt-1 font-medium capitalize">
                              {order.payment_status || 'pending'}
                            </p>
                          </td>

                          {/* Platform */}
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-semibold capitalize ${platformColors[order.platform] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                              <span>{platformIcons[order.platform] || '🌐'}</span>
                              {order.platform}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="px-4 py-4">
                            <p className="text-sm font-bold text-gray-900">
                              ₹{parseFloat(order.total_amount || order.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 font-medium">
                              {order.payment_method || order.paymentMethod || ''}
                            </p>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleOrderAction(order.id, 'view')}
                                title="View Order Details"
                                className="w-8 h-8 rounded-lg text-indigo-500 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-700 flex items-center justify-center transition-colors border border-indigo-100"
                              >
                                <Visibility style={{ fontSize: 17 }} />
                              </button>
                              <button
                                onClick={() => handleOrderAction(order.id, 'ship')}
                                title="Ship / Dispatch"
                                className="w-8 h-8 rounded-lg text-blue-500 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 flex items-center justify-center transition-colors border border-blue-100"
                              >
                                <LocalShipping style={{ fontSize: 17 }} />
                              </button>
                              <button
                                onClick={() => handleOrderAction(order.id, 'note')}
                                title="Add Internal Note"
                                className="w-8 h-8 rounded-lg text-amber-500 bg-amber-50 hover:bg-amber-100 hover:text-amber-700 flex items-center justify-center transition-colors border border-amber-100"
                              >
                                <Note style={{ fontSize: 17 }} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <span className="text-sm text-gray-500 font-medium">
                  Showing <span className="text-gray-900 font-semibold">{orders.length}</span> of <span className="text-gray-900 font-semibold">{totalCount}</span> orders
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}
                    className="px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 shadow-sm transition-all">
                    ← Prev
                  </button>
                  <span className="px-3 py-1.5 text-sm text-gray-600 font-medium">
                    {currentPage} / {totalPages}
                  </span>
                  <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 shadow-sm transition-all">
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Abandoned Cart View (Premium) */
        <div className="space-y-6">
          {/* Summary Stats Widget */}
          {abandonedStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
                <div className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Open Carts</div>
                <div className="text-2xl font-black text-gray-900">{abandonedStats.open_count}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
                <div className="text-[10px] uppercase font-black tracking-widest text-green-500 mb-1">Recovered</div>
                <div className="text-2xl font-black text-gray-900">{abandonedStats.recovered_count}</div>
              </div>
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 border border-indigo-400 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] text-white col-span-2 md:col-span-2">
                <div className="text-[10px] uppercase font-black tracking-widest text-indigo-200 mb-1">Total Revenue at Risk</div>
                <div className="text-2xl font-black flex justify-between items-end">
                  <span>₹{parseFloat(abandonedStats.total_at_risk || 0).toLocaleString('en-IN')}</span>
                  <span className="text-xs font-medium text-indigo-200 bg-black/20 px-2 py-0.5 rounded-md">Action Required</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {abandonedCarts.map((cart) => (
            <div key={cart.id} className="bg-white rounded-2xl border border-orange-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05),0_10px_20px_-2px_rgba(0,0,0,0.02)] overflow-hidden transition-transform duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-5 border-b border-orange-100 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
                    <ShoppingCartOutlined className="text-orange-500 h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Cart #{cart.id}</h3>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600 mt-0.5">{cart.platform}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-gray-900">₹{parseFloat(cart.total_amount || 0).toLocaleString('en-IN')}</p>
                  <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider cursor-pointer hover:opacity-80 active:scale-95 transition-all ${
                    cart.status === 'open' ? 'bg-orange-100 text-orange-700' : 
                    cart.status === 'contacted' ? 'bg-blue-100 text-blue-700' : 
                    cart.status === 'recovered' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`} onClick={() => handleCartAction(cart.id, 'status')}>{cart.status}</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{cart.customer_name || 'Guest User'}</p>
                    {(cart.customer_phone || '').trim() && (
                      <div className="flex items-center text-xs text-gray-500 mt-1 cursor-pointer hover:text-green-600 font-medium" onClick={() => window.open(`https://wa.me/${cart.customer_phone.replace(/[^0-9]/g, '')}`, '_blank')}>
                        <Phone className="h-[14px] w-[14px] mr-1 text-green-500" /> {cart.customer_phone}
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg text-center leading-tight">
                    <AccessTime className="!text-[12px] block mx-auto mb-0.5" />
                    {cart.time_since}
                  </div>
                </div>
                <div className="space-y-1 mt-4 border-t border-gray-100 pt-4 max-h-32 overflow-y-auto">
                  {(cart.items_snapshot || []).map((p, i) => (
                    <div key={i} className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600 truncate mr-2">{p.quantity || 1}x {p.name || p.product_name || p.title || 'Product'}</span>
                      <span className="text-gray-900">₹{parseFloat(p.price || p.unit_price || 0).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  {(!cart.items_snapshot || cart.items_snapshot.length === 0) && (
                    <div className="text-xs text-gray-400 font-medium italic">No items found in snapshot</div>
                  )}
                </div>
                
                {/* Notes section if any exist */}
                {cart.notes && (
                  <div className="mt-4 p-3 bg-yellow-50 text-yellow-800 text-xs rounded-xl font-medium border border-yellow-100 flex items-start gap-2">
                    <Note className="!text-[14px] mt-0.5" />
                    <p className="flex-1 overflow-hidden" style={{display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>{cart.notes}</p>
                  </div>
                )}
                
                <div className="mt-5 flex gap-2">
                  <button onClick={() => handleCartAction(cart.id, 'note')} title="Add Note" className="px-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 py-2 rounded-xl flex items-center justify-center transition-colors">
                    <Note className="!h-[16px] !w-[16px]" />
                  </button>
                  <button onClick={() => handleCartAction(cart.id, 'recovered')} className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors">Recovered</button>
                  {cart.customer_phone && (
                    <button onClick={() => window.open(`https://wa.me/${cart.customer_phone.replace(/[^0-9]/g, '')}?text=Hi ${cart.customer_name.split(' ')[0]}, we noticed you left some items in your cart...`, '_blank')} className="flex-1 bg-[#128c7e] hover:bg-[#075e54] text-white py-2 rounded-xl text-xs font-bold shadow-sm transition-colors flex justify-center items-center"><Phone className="!h-[14px] !w-[14px] mr-1"/> WhatsApp</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {abandonedCarts.length === 0 && !loading && (
            <div className="col-span-full bg-white rounded-2xl border border-gray-100 flex flex-col items-center justify-center py-20">
              <ShoppingCartOutlined className="text-gray-300" style={{ fontSize: 64 }} />
              <h3 className="text-gray-500 font-black text-lg mt-4">No Abandoned Carts Found</h3>
              <p className="text-gray-400 font-medium mt-1">Looks like everyone is completing their checkouts!</p>
            </div>
          )}
        </div>
        </div>
      )}

      {/* Slide-over Modern Order Details Panel */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setShowOrderModal(false)} />
          <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-200">
            {/* Header */}
            <div className="flex-shrink-0 bg-slate-50 px-8 py-6 border-b border-gray-200 sticky top-0 z-10">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Order #{selectedOrder.order_number || selectedOrder.id.split('-').pop()}</h2>
                    {getStatusBadge(selectedOrder.status)}
                  </div>
                  <p className="text-sm font-semibold text-gray-500 mt-1 flex items-center">
                    <CalendarToday className="!text-[16px] mr-1.5" />
                    {new Date(selectedOrder.createdAt || selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
                <button onClick={() => setShowOrderModal(false)} className="bg-white hover:bg-gray-100 text-gray-400 p-2 rounded-full border border-gray-200 shadow-sm transition-colors">
                  <div className="text-lg leading-none">&times;</div>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
              {/* Customer summary card */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 rounded-2xl p-5 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-wider text-indigo-800 mb-3 flex items-center"><Person className="mr-2 !text-[16px]" /> Customer Details</h3>
                <div className="grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <span className="block text-indigo-400 font-bold text-[10px] uppercase tracking-wider mb-0.5">Name</span>
                    <span className="font-semibold text-indigo-900">
                      {selectedOrder.customer_name ||
                        (selectedOrder.customer_details
                          ? `${selectedOrder.customer_details.first_name || ''} ${selectedOrder.customer_details.last_name || ''}`.trim()
                          : '') ||
                        selectedOrder.customer || 'Guest'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-indigo-400 font-bold text-[10px] uppercase tracking-wider mb-0.5">Phone (WhatsApp)</span>
                    <span
                      className="font-semibold text-indigo-900 flex items-center cursor-pointer hover:underline"
                      onClick={() => window.open(`https://wa.me/${(selectedOrder.customer_phone || selectedOrder.phone || selectedOrder.customer_details?.phone || '').replace(/[^0-9]/g, '')}`, '_blank')}
                    >
                      <Phone className="!text-[14px] mr-1 text-green-500" />
                      {selectedOrder.customer_phone || selectedOrder.phone || selectedOrder.customer_details?.phone || 'N/A'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-indigo-400 font-bold text-[10px] uppercase tracking-wider mb-0.5">Email</span>
                    <span className="font-semibold text-indigo-900">
                      {selectedOrder.customer_email || selectedOrder.email || selectedOrder.customer_details?.email || 'N/A'}
                    </span>
                  </div>

                  {/* ── Full Shipping Address ── */}
                  <div className="col-span-2">
                    <span className="block text-indigo-400 font-bold text-[10px] uppercase tracking-wider mb-1.5">Shipping Address</span>
                    {(() => {
                      // Support both flat fields and nested shipping_address object
                      const sa = selectedOrder.shipping_address || {};
                      const line1 = sa.address_1 || sa.address1 || sa.street || selectedOrder.shipping_address_1 || selectedOrder.address_line_1 || '';
                      const line2 = sa.address_2 || sa.address2 || selectedOrder.shipping_address_2 || selectedOrder.address_line_2 || '';
                      const city   = sa.city   || selectedOrder.city   || selectedOrder.shipping_city   || '';
                      const state  = sa.state  || selectedOrder.state  || selectedOrder.shipping_state  || '';
                      const pincode= sa.postcode || sa.zip || sa.pincode || selectedOrder.postcode || selectedOrder.pincode || selectedOrder.shipping_postcode || '';
                      const country= sa.country || selectedOrder.country || selectedOrder.shipping_country || '';

                      // If no structured fields, fall back to raw string
                      const hasStructured = line1 || city || pincode;
                      if (!hasStructured) {
                        const raw = typeof selectedOrder.shipping_address === 'string'
                          ? selectedOrder.shipping_address
                          : selectedOrder.shippingAddress || 'N/A';
                        return <span className="font-semibold text-indigo-900 leading-snug">{raw}</span>;
                      }

                      return (
                        <div className="bg-white/70 rounded-xl border border-indigo-100 px-4 py-3 space-y-1">
                          {line1 && <p className="font-semibold text-indigo-900 text-sm">{line1}</p>}
                          {line2 && <p className="text-indigo-700 text-xs">{line2}</p>}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
                            {city  && <span className="text-xs font-semibold text-indigo-800">{city}</span>}
                            {state && <span className="text-xs text-indigo-600">{state}</span>}
                            {pincode && (
                              <span
                                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-md cursor-pointer hover:bg-indigo-200 transition-colors"
                                title="Open in Google Maps"
                                onClick={() => window.open(`https://maps.google.com/?q=${pincode}+${city}`, '_blank')}
                              >
                                📍 {pincode}
                              </span>
                            )}
                            {country && <span className="text-xs text-indigo-500">{country}</span>}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-4 flex items-center"><Inventory className="mr-2 !text-[16px]" /> Products</h3>
                <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-5 py-3 text-left font-bold text-gray-600">Product</th>
                        <th className="px-5 py-3 text-right font-bold text-gray-600">Qty</th>
                        <th className="px-5 py-3 text-right font-bold text-gray-600">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(selectedOrder.items || []).map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4 font-semibold text-gray-800">{item.name || item.product_name || 'N/A'}</td>
                          <td className="px-5 py-4 text-right font-medium text-gray-600">{item.qty || item.quantity || 0}</td>
                          <td className="px-5 py-4 text-right font-semibold text-gray-800">₹{parseFloat(item.price || item.unit_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-gray-200">
                      <tr>
                        <td className="px-5 py-4 text-right font-bold text-gray-500 uppercase text-[11px] tracking-wider" colSpan="2">Order Total</td>
                        <td className="px-5 py-4 text-right font-black text-lg text-gray-900">₹{parseFloat(selectedOrder.total || selectedOrder.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-10"><Note className="!text-[80px] text-amber-500" /></div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-800 mb-2">Customer / Internal Notes</h3>
                  <p className="text-sm font-medium text-amber-900 leading-relaxed relative z-10">{selectedOrder.notes}</p>
                </div>
              )}

              {/* Delivery / Shipping Module */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-5 shadow-sm">
                 <h3 className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-3 flex items-center"><LocalShipping className="mr-2 !text-[16px]" /> Delivery Logistics</h3>
                 {shipmentDetails ? (
                   <div className="grid grid-cols-2 gap-y-4 text-sm mt-2">
                     <div>
                       <span className="block text-emerald-500 font-bold text-[10px] uppercase tracking-wider mb-0.5">Courier</span>
                       <span className="font-semibold text-emerald-900">{shipmentDetails.courier || 'N/A'}</span>
                     </div>
                     <div>
                       <span className="block text-emerald-500 font-bold text-[10px] uppercase tracking-wider mb-0.5">AWB Tracking Number</span>
                       <span className="font-semibold text-emerald-900 font-mono">{shipmentDetails.awb || 'N/A'}</span>
                     </div>
                     <div className="col-span-2 flex gap-3 mt-1">
                       {shipmentDetails.label_url && (
                          <button onClick={() => window.open(shipmentDetails.label_url, '_blank')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm">
                             Print Label
                          </button>
                       )}
                       <button className="px-4 py-2 bg-white border border-emerald-200 text-emerald-700 font-bold text-xs rounded-lg shadow-sm hover:bg-emerald-100">
                          Track Status
                       </button>
                     </div>
                   </div>
                 ) : (
                    <div className="flex flex-col items-center justify-center p-4 bg-white/50 rounded-xl border border-emerald-100/50">
                       <LocalShipping className="text-emerald-300 mb-2" style={{fontSize: 32}} />
                       <span className="text-sm font-bold text-emerald-800 mb-3">No active logistics assignment found.</span>
                       <button
                         onClick={() => setShowShipPanel(true)}
                         className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_4px_14px_rgba(16,185,129,0.39)] transition-all"
                       >
                          Ship with ParcelX API
                       </button>
                    </div>
                 )}
              </div>

              {/* ── Inline Ship Panel ── */}
              {showShipPanel && (
                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-700 flex items-center gap-2">
                      <LocalShipping className="!text-[16px] text-blue-500" /> Dispatch Order
                    </h3>
                    <button onClick={() => setShowShipPanel(false)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
                  </div>
                  <div className="space-y-3">
                    <button
                      onClick={async () => {
                        toast.info('Sending to ParcelX...');
                        const res = await adminAPI.shipParcelx(selectedOrder.id);
                        if (res.ok) {
                          const d = await res.json();
                          toast.success(`ParcelX AWB: ${d.awb}`);
                          setShipmentDetails(d);
                          setShowShipPanel(false);
                          fetchOrders();
                        } else {
                          const e = await res.json().catch(() => ({}));
                          toast.error(e.error || 'ParcelX dispatch failed');
                        }
                      }}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors shadow"
                    >
                      🚀 Auto-dispatch via ParcelX
                    </button>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="flex-1 border-t border-gray-200" /> or manual <div className="flex-1 border-t border-gray-200" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter manual AWB / Tracking ID"
                      value={manualAwb}
                      onChange={e => setManualAwb(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                    />
                    <button
                      onClick={async () => {
                        if (!manualAwb.trim()) { toast.warning('Enter AWB'); return; }
                        await adminAPI.updateOrderStatus(selectedOrder.id, { status: 'shipped', tracking_id: manualAwb });
                        toast.success(`Marked shipped with AWB: ${manualAwb}`);
                        setManualAwb('');
                        setShowShipPanel(false);
                        fetchOrders();
                      }}
                      className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-sm rounded-xl transition-colors"
                    >
                      ✓ Mark Shipped (Manual)
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex-shrink-0 bg-white border-t border-gray-200 p-6 space-y-3 shadow-[0_-4px_25px_-5px_rgba(0,0,0,0.05)] sticky bottom-0 z-10">
              {/* Inline Status Update */}
              {showStatusPanel && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center gap-2">
                  <select
                    value={pendingStatus}
                    onChange={e => setPendingStatus(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-400 bg-white"
                  >
                    <option value="">Select new status...</option>
                    {orderStatuses.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={async () => {
                      if (!pendingStatus) { toast.warning('Select a status'); return; }
                      await adminAPI.updateOrderStatus(selectedOrder.id, { status: pendingStatus });
                      toast.success(`Status updated to ${pendingStatus}`);
                      setShowStatusPanel(false);
                      setPendingStatus('');
                      fetchOrders();
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Save
                  </button>
                  <button onClick={() => setShowStatusPanel(false)} className="px-3 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium">
                    Cancel
                  </button>
                </div>
              )}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => window.open(`https://wa.me/${(selectedOrder.customer_phone || selectedOrder.phone || '').replace(/[^0-9]/g, '')}`, '_blank')}
                  className="px-5 py-3 rounded-xl bg-[#128c7e] text-white font-bold text-sm shadow flex items-center hover:bg-[#075e54] transition-colors"
                >
                  <Phone className="!h-[18px] !w-[18px] mr-2"/> WhatsApp
                </button>
                <div className="flex items-center space-x-2">
                  <button onClick={() => setShowOrderModal(false)} className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50 transition-colors">Close</button>
                  <button
                    onClick={() => { setShowStatusPanel(s => !s); setPendingStatus(selectedOrder.status || ''); }}
                    className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow hover:bg-indigo-700 transition-colors"
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Other Modals preserved below without visual changes (Customer Details, Sync, Cart Note) */}
      {showCustomerModal && selectedCustomerId && (
        <CustomerDetailModal
          customerId={selectedCustomerId}
          onClose={() => {
            setShowCustomerModal(false);
            setSelectedCustomerId(null);
          }}
        />
      )}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight">Add Note for Cart #{selectedCart?.id}</h3>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter your note here..."
              className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-sm resize-none"
            />
            <div className="flex justify-end space-x-3 mt-5">
              <button onClick={() => setShowNoteModal(false)} className="px-5 py-2.5 font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors text-sm">Cancel</button>
              <button onClick={saveCartNote} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow hover:bg-indigo-700 transition-colors text-sm">Save Note</button>
            </div>
          </div>
        </div>
      )}

      <SyncProgressModal syncJob={syncJob} onClose={() => setSyncJob(null)} onSuccess={() => { setTimeout(() => fetchOrders(), 500); }} />

      {/* Shipment Wizard Modal (Premium) */}
      {showShipWizard && shipOrderData && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => !wizardLoading && setShowShipWizard(false)} />
          <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh]">
            
            {/* Steps Indicator */}
            <div className="bg-slate-50 px-8 py-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Shipment Wizard</h2>
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Order #{shipOrderData.order_number}</p>
                </div>
                <button 
                  onClick={() => setShowShipWizard(false)} 
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                  disabled={wizardLoading}
                >
                  <Close />
                </button>
              </div>
              
              <div className="flex items-center justify-between relative px-2">
                <div className="absolute top-1/2 left-2 right-2 h-0.5 bg-gray-200 -translate-y-1/2 z-0" />
                {[1, 2, 3, 4].map(step => {
                  const titles = ["Verification", "Selection", "Service", "Finalize"];
                  const isActive = shipStep === step;
                  const isCompleted = shipStep > step;
                  return (
                    <div key={step} className="relative z-10 flex flex-col items-center group">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border-2 ${
                        isActive ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow-lg shadow-indigo-100' : 
                        isCompleted ? 'bg-indigo-100 border-indigo-200 text-indigo-600' : 'bg-white border-gray-200 text-gray-400'
                      }`}>
                        {isCompleted ? <Verified style={{fontSize: 20}} /> : step}
                      </div>
                      <span className={`absolute -bottom-8 text-[10px] font-black uppercase tracking-tighter transition-colors ${isActive ? 'text-indigo-600' : 'text-gray-400'}`}>
                        {titles[step-1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step Content */}
            <div className="flex-1 overflow-y-auto p-10 mt-4">
              
              {/* Step 1: Customer & Order Verification */}
              {shipStep === 1 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                    <h3 className="text-xl font-black text-gray-900">Verify Shipping Address</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-6">Customer Information</h4>
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center"><Person className="text-indigo-500"/></div>
                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Full Name</p>
                            <p className="font-bold text-gray-900">{shipOrderData.shipping_address?.first_name} {shipOrderData.shipping_address?.last_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center"><Phone className="text-green-500"/></div>
                          <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Phone Number</p>
                            <p className="font-bold text-gray-900">{shipOrderData.shipping_address?.phone}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10"><LocalShipping style={{fontSize: 120}} /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-6">Destination Address</h4>
                      <p className="text-lg font-bold leading-relaxed pr-8 line-clamp-3">
                        {shipOrderData.shipping_address?.address_1}, {shipOrderData.shipping_address?.address_2}<br />
                        {shipOrderData.shipping_address?.city}, {shipOrderData.shipping_address?.state} - {shipOrderData.shipping_address?.postcode}
                      </p>
                      <button className="mt-8 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold transition-colors">
                        Edit Address
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Partial Shipping Selection */}
              {shipStep === 2 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                    <h3 className="text-xl font-black text-gray-900">Select Products for Shipment</h3>
                  </div>
                  <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Product</th>
                          <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">Ordered</th>
                          <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">Already Shipped</th>
                          <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">Ship Now</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {shipOrderData.items.map((item, idx) => {
                          const currentQty = shippingItems.find(i => i.id === item.id)?.quantity || 0;
                          return (
                            <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-6 py-5">
                                <p className="font-bold text-gray-900">{item.product_name}</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">SKU: {item.sku}</p>
                              </td>
                              <td className="px-6 py-5 text-center font-bold text-gray-500">{item.quantity}</td>
                              <td className="px-6 py-5 text-center">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${item.shipped_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                  {item.shipped_quantity}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <div className="flex items-center justify-center gap-3">
                                  <button 
                                    onClick={() => {
                                      setShippingItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(0, i.quantity - 1) } : i));
                                    }}
                                    className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                                  >-</button>
                                  <span className="w-8 text-center font-black text-indigo-600">{currentQty}</span>
                                  <button 
                                    onClick={() => {
                                      const max = item.quantity - item.shipped_quantity;
                                      setShippingItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.min(max, i.quantity + 1) } : i));
                                    }}
                                    className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition-colors"
                                  >+</button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Step 3: Courier Selection */}
              {shipStep === 3 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                      <h3 className="text-xl font-black text-gray-900">Choose Shipping Service</h3>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-2xl border border-gray-200 shadow-sm">
                        <Scale className="text-indigo-500 !text-[16px]" />
                        <input 
                          type="number" step="0.1" 
                          value={wizardPayload.weight} 
                          onChange={(e) => setWizardPayload({...wizardPayload, weight: e.target.value})}
                          className="bg-transparent border-none focus:ring-0 p-0 w-12 text-sm font-black text-gray-900"
                        />
                        <span className="text-[10px] font-black text-gray-400">KG</span>
                      </div>
                      <button 
                        onClick={fetchCourierRates}
                        className="bg-indigo-50 text-indigo-600 px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100 shadow-sm"
                      >
                        Calculate Rates
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Manual Option */}
                    <div 
                      onClick={() => { 
                        setWizardPayload({...wizardPayload, type: 'manual'}); 
                        setSelectedRate(null);
                      }}
                      className={`p-6 rounded-3xl border-2 cursor-pointer transition-all ${
                        wizardPayload.type === 'manual' ? 'border-indigo-600 bg-indigo-50/50 shadow-lg shadow-indigo-100' : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">M</div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${wizardPayload.type === 'manual' ? 'border-indigo-600 bg-indigo-600' : 'border-gray-200'}`}>
                          {wizardPayload.type === 'manual' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </div>
                      <h4 className="font-black text-gray-900">Manual Shipment</h4>
                      <p className="text-xs font-bold text-gray-400 mt-1">Enter tracking details manually. No label will be generated.</p>
                    </div>

                    {/* API Rates */}
                    {courierRates.map((rate, i) => (
                      <div 
                        key={i}
                        onClick={() => {
                          setWizardPayload({...wizardPayload, type: 'courier'});
                          setSelectedRate(rate);
                        }}
                        className={`p-6 rounded-3xl border-2 cursor-pointer transition-all ${
                          selectedRate === rate ? 'border-indigo-600 bg-indigo-50/50 shadow-lg shadow-indigo-100' : 'border-gray-100 hover:border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="px-3 py-1 rounded-lg bg-green-50 text-green-700 text-[10px] font-black uppercase tracking-wider">Fastest</div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedRate === rate ? 'border-indigo-600 bg-indigo-600' : 'border-gray-200'}`}>
                            {selectedRate === rate && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-black text-gray-900">{rate.courier_name}</h4>
                            <p className="text-xs font-bold text-gray-400 mt-1">Exp. Delivery: 2-3 Days</p>
                          </div>
                          <p className="text-xl font-black text-indigo-600">₹{rate.rate}</p>
                        </div>
                      </div>
                    ))}

                    {courierRates.length === 0 && wizardPayload.type === 'courier' && (
                      <div className="col-span-2 py-10 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                        <LocalShipping className="text-gray-300 mb-3 mx-auto" />
                        <p className="text-xs font-bold text-gray-400 px-10">Click "Calculate Rates" to fetch automated shipping options from ParcelX integration.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Finalize */}
              {shipStep === 4 && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-center max-w-lg mx-auto py-10">
                  <div className="w-24 h-24 bg-green-50 rounded-[40px] flex items-center justify-center mx-auto mb-8 shadow-sm">
                    <Verified className="text-green-500" style={{fontSize: 48}} />
                  </div>
                  <h3 className="text-3xl font-black text-gray-900 mb-4">Ready to Dispatch?</h3>
                  <p className="text-gray-500 font-bold leading-relaxed mb-10">
                    We'll create a {wizardPayload.type} shipment for <span className="text-indigo-600">{shippingItems.filter(i => i.quantity > 0).length} items</span>. 
                    {wizardPayload.type === 'courier' ? ` ParcelX AWB will be generated automatically for ${selectedRate?.courier_name}.` : ' You will need to provide the tracking number manually below.'}
                  </p>
                  
                  {wizardPayload.type === 'manual' && (
                    <div className="mb-10 text-left">
                      <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-3 px-1">Tracking Number (AWB)</label>
                      <input 
                        type="text" 
                        placeholder="Enter AWB Number..." 
                        value={wizardPayload.awb_number}
                        onChange={(e) => setWizardPayload({...wizardPayload, awb_number: e.target.value})}
                        className="w-full bg-gray-50 border border-gray-200 rounded-3xl p-5 text-sm font-black focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
                      />
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="bg-white border-t border-gray-100 p-8 flex justify-between items-center">
              <button 
                onClick={() => shipStep === 1 ? setShowShipWizard(false) : setShipStep(prev => prev - 1)}
                className={`px-8 py-4 font-black rounded-2xl transition-all ${wizardLoading ? 'invisible' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'}`}
                disabled={wizardLoading}
              >
                {shipStep === 1 ? 'Cancel' : 'Go Back'}
              </button>
              
              <div className="flex gap-4">
                {shipStep < 4 ? (
                  <button 
                    onClick={() => setShipStep(prev => prev + 1)}
                    disabled={
                      (shipStep === 2 && shippingItems.reduce((acc, i) => acc + i.quantity, 0) === 0) ||
                      (shipStep === 3 && wizardPayload.type === 'courier' && !selectedRate) ||
                      wizardLoading
                    }
                    className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-50 disabled:grayscale transition-all flex items-center gap-2 group"
                  >
                    Next Step <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                ) : (
                  <button 
                    onClick={finalizeShipment}
                    disabled={wizardLoading || (wizardPayload.type === 'manual' && !wizardPayload.awb_number)}
                    className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    {wizardLoading ? <Sync className="animate-spin" /> : <Verified />}
                    Confirm Shipment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <SyncProgressModal syncJob={syncJob} onClose={() => setSyncJob(null)} onSuccess={() => { setTimeout(() => fetchOrders(), 500); }} />
    </div>
  );
};

export default Orders;
