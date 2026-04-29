import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../services/api';
import {
  Store,
  People,
  TrendingUp,
  AttachMoney,
  Add,
  Edit,
  Delete,
  Business,
  Key,
  Language
} from '@mui/icons-material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    stores_count: 0,
    employees_count: 0,
    total_revenue: 0,
    total_orders: 0,
    total_products: 0,
    total_customers: 0,
    monthly_revenue: [],
    monthly_orders: [],
    order_status_breakdown: [],
    top_products: []
  });
  const [employees, setEmployees] = useState([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const [employeeForm, setEmployeeForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    employee_code: '',
    department: '',
    position: '',
    phone: '',
    salary: '',
    store_id: ''
  });

  const formatCurrency = (value) => {
    if (value == null) return '₹0';
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)} Lakh`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(2)} K`;
    return `₹${value.toLocaleString('en-IN')}`;
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [statsRes, employeesRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getEmployees()
      ]);


      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData || {});
      } else {
        setStats({});
      }

      if (employeesRes.ok) {
        const employeesData = await employeesRes.json();
        setEmployees(employeesData.results || employeesData || []);
      } else {
        console.error('Employees API failed:', await employeesRes.text());
        setEmployees([]);
      }
    } catch (error) {
      console.error('Network error loading admin data:', error);
      setStats({});
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = { ...employeeForm };
      if (editingEmployee) {
        delete submitData.password;
        delete submitData.email;
      }

      const response = editingEmployee
        ? await adminAPI.updateEmployee(editingEmployee.id, submitData)
        : await adminAPI.createEmployee(submitData);

      if (response.ok) {
        toast.success(editingEmployee ? 'Employee updated successfully!' : 'Employee created successfully!');
        setShowEmployeeModal(false);
        setEditingEmployee(null);
        setEmployeeForm({
          email: '', password: '', first_name: '', last_name: '',
          employee_code: '', department: '', position: '', phone: '', salary: '', store_id: ''
        });
        loadData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to save employee');
      }
    } catch (error) {
      console.error('Error saving employee:', error);
      toast.error('Error saving employee');
    }
  };

  const deleteEmployee = async (employeeId) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      const response = await adminAPI.deleteEmployee(employeeId);

      if (response.ok) {
        toast.success('Employee deleted successfully!');
        loadData();
      } else {
        toast.error('Failed to delete employee');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Error deleting employee');
    }
  };

  const openEmployeeModal = (employee = null) => {
    if (employee) {
      setEditingEmployee(employee);
      setEmployeeForm({
        email: employee.user.email,
        password: '',
        first_name: employee.user.first_name,
        last_name: employee.user.last_name,
        employee_code: employee.employee_code,
        department: employee.department,
        position: employee.position,
        phone: employee.phone,
        salary: employee.salary || '',
        store_id: employee.store?.id || ''
      });
    } else {
      setEditingEmployee(null);
      setEmployeeForm({
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        employee_code: '',
        department: '',
        position: '',
        phone: '',
        salary: '',
        store_id: ''
      });
    }
    setShowEmployeeModal(true);
  };

  const chartData = {
    labels: (stats.monthly_revenue || []).map(item => item.month),
    datasets: [
      {
        label: 'Revenue ($)',
        data: (stats.monthly_revenue || []).map(item => item.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly Revenue Trend',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return '$' + value.toLocaleString();
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 min-h-screen bg-gray-50 font-sans">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600 mb-1 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
            {user?.admin_profile?.company_name || 'Nursery Nisarga'} HQ
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-gray-700 font-bold text-xs uppercase tracking-wider">
              {user?.admin_profile?.subscription_plan?.name || 'Pro Plan'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          {
            label: 'Total Revenue',
            val: formatCurrency(stats.total_revenue || 0),
            icon: <AttachMoney style={{ fontSize: 28 }} />,
            color: 'from-emerald-500 to-teal-500',
            bg: 'bg-emerald-50'
          },
          {
            label: 'Total Orders',
            val: stats.orders_count || 0,
            icon: <TrendingUp style={{ fontSize: 26 }} />,
            color: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50'
          },
          {
            label: 'Total Products',
            val: stats.products_count || 0,
            icon: <Store style={{ fontSize: 26 }} />,
            color: 'from-purple-500 to-fuchsia-600',
            bg: 'bg-purple-50'
          },
          {
            label: 'Total Customers',
            val: stats.customers_count || 0,
            icon: <People style={{ fontSize: 26 }} />,
            color: 'from-orange-400 to-rose-500',
            bg: 'bg-orange-50'
          }
        ].map((s, i) => (
          <div key={i} className="group relative bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            {/* Subtle background glow */}
            <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${s.color}`}></div>

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
                <p className="text-3xl font-black text-gray-900 tracking-tight">{s.val}</p>
              </div>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br ${s.color} shadow-lg shadow-${s.color.split('-')[1]}-500/30 group-hover:scale-110 transition-transform duration-300`}>
                {s.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Revenue Trend */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:p-8">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span> Revenue Trend
          </h3>
          <div className="h-72">
            <Line data={{
              labels: (stats.monthly_revenue || []).map(item => item.month),
              datasets: [{
                label: 'Revenue (₹)',
                data: (stats.monthly_revenue || []).map(item => item.revenue),
                borderColor: '#8B5CF6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#8B5CF6',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
              }]
            }} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false }, border: { display: false } },
                y: {
                  border: { display: false },
                  grid: { color: '#F3F4F6' },
                  ticks: { callback: (val) => formatCurrency(val) }
                }
              }
            }} />
          </div>
        </div>

        {/* Orders Trend */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:p-8">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Orders Trend
          </h3>
          <div className="h-72">
            <Bar data={{
              labels: (stats.monthly_orders || []).map(item => item.month),
              datasets: [{
                label: 'Orders',
                data: (stats.monthly_orders || []).map(item => item.orders),
                backgroundColor: '#3B82F6',
                borderRadius: 6,
                barPercentage: 0.5,
              }]
            }} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false }, border: { display: false } },
                y: { border: { display: false }, grid: { color: '#F3F4F6' } }
              }
            }} />
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:p-8">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Order Status
          </h3>
          <div className="h-64 flex justify-center">
            {(stats.order_status_breakdown || []).length > 0 ? (
              <Doughnut data={{
                labels: stats.order_status_breakdown.map(item => item.status),
                datasets: [{
                  data: stats.order_status_breakdown.map(item => item.count),
                  backgroundColor: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'],
                  borderWidth: 0,
                  hoverOffset: 4
                }]
              }} options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                  legend: { position: 'right', labels: { usePointStyle: true, boxWidth: 8 } }
                }
              }} />
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <Store style={{ fontSize: 40 }} className="mb-2 opacity-50" />
                <p className="text-sm font-semibold">No order data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:p-8">
          <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span> Top Selling Products
          </h3>
          <div className="space-y-4">
            {(stats.top_products || []).length > 0 ? (
              stats.top_products.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-black text-sm">
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 line-clamp-1">{item.product_name}</p>
                      <p className="text-xs font-semibold text-gray-400 uppercase">{item.total_sold} units sold</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                <Store style={{ fontSize: 40 }} className="mb-2 opacity-50" />
                <p className="text-sm font-semibold">No product data yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Management Grids ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* Integrated Stores List */}
        <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
              <Language className="text-purple-500" /> Web Stores
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {(stats.integrated_stores || []).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <Language style={{ fontSize: 48 }} className="mb-3 opacity-20" />
                <p className="font-bold">No integrations found</p>
                <p className="text-xs">Connect Shopify or WooCommerce in Integrations</p>
              </div>
            ) : (
              (stats.integrated_stores || []).map(store => (
                <div key={store.id} className="group p-5 border border-gray-100 rounded-2xl hover:border-purple-200 hover:shadow-md transition-all bg-white relative">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-fuchsia-100 flex items-center justify-center flex-shrink-0">
                        <Language className="text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 leading-tight mb-1">{store.name}</h4>
                        <p className="text-xs text-gray-500 mb-2 capitalize font-semibold">{store.platform}</p>
                        <a href={store.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-purple-600 hover:text-purple-800 truncate block max-w-[200px] mb-3 font-medium">
                          {store.url}
                        </a>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md ${store.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {store.is_active ? 'Active' : 'Offline'}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-purple-50 text-purple-700">
                            {formatCurrency(store.revenue)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Employees List */}
        <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
              <People className="text-indigo-500" /> Team Members
            </h2>
            <button onClick={() => openEmployeeModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-xl shadow-md transition-all">
              <Add fontSize="small" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {employees.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <People style={{ fontSize: 48 }} className="mb-3 opacity-20" />
                <p className="font-bold">No employees found</p>
                <p className="text-xs">Click + to add a team member</p>
              </div>
            ) : (
              employees.map(emp => (
                <div key={emp.id} className="group p-4 border border-gray-100 rounded-2xl hover:border-indigo-200 hover:shadow-md transition-all bg-white relative flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0">
                      <span className="font-black text-indigo-700 text-sm">
                        {(emp.user.first_name?.[0] || '') + (emp.user.last_name?.[0] || '')}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 leading-none mb-1">{emp.user.first_name} {emp.user.last_name}</h4>
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{emp.position || 'Staff'} • {emp.department || 'General'}</p>
                      <div className="flex gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded-md">ID: {emp.employee_code}</span>
                        {(emp.store_name || emp.store?.name) && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-600 rounded-md truncate max-w-[120px]">
                            📍 {emp.store_name || emp.store?.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEmployeeModal(emp)} className="w-8 h-8 rounded-lg text-gray-400 hover:text-indigo-600 flex items-center justify-center transition-colors">
                      <Edit style={{ fontSize: 18 }} />
                    </button>
                    <button onClick={() => deleteEmployee(emp.id)} className="w-8 h-8 rounded-lg text-gray-400 hover:text-red-600 flex items-center justify-center transition-colors">
                      <Delete style={{ fontSize: 18 }} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ── Modals ── */}
      {/* Employee Modal */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out]">
            <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/50 flex-shrink-0">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-wider">
                {editingEmployee ? 'Edit Team Member' : 'Onboard New Member'}
              </h3>
            </div>
            <div className="p-8 overflow-y-auto flex-1">
              <form id="employeeForm" onSubmit={handleEmployeeSubmit} className="space-y-6">

                {/* Account Details */}
                {!editingEmployee && (
                  <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100/50 space-y-4">
                    <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-widest flex items-center gap-2"><Key style={{ fontSize: 14 }} /> Account Access</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <input type="email" placeholder="Email Address *" value={employeeForm.email} onChange={e => setEmployeeForm({ ...employeeForm, email: e.target.value })} required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-semibold" />
                      </div>
                      <div>
                        <input type="password" placeholder="Temp Password *" value={employeeForm.password} onChange={e => setEmployeeForm({ ...employeeForm, password: e.target.value })} required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Profile Details */}
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">First Name *</label>
                    <input type="text" value={employeeForm.first_name} onChange={e => setEmployeeForm({ ...employeeForm, first_name: e.target.value })} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Last Name *</label>
                    <input type="text" value={employeeForm.last_name} onChange={e => setEmployeeForm({ ...employeeForm, last_name: e.target.value })} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold" />
                  </div>
                </div>

                {/* Role Details */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Emp Code *</label>
                    <input type="text" value={employeeForm.employee_code} onChange={e => setEmployeeForm({ ...employeeForm, employee_code: e.target.value })} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-mono uppercase" placeholder="EMP001" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Department</label>
                    <input type="text" value={employeeForm.department} onChange={e => setEmployeeForm({ ...employeeForm, department: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="e.g. Sales" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Position</label>
                    <input type="text" value={employeeForm.position} onChange={e => setEmployeeForm({ ...employeeForm, position: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="e.g. Manager" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Phone</label>
                    <input type="tel" value={employeeForm.phone} onChange={e => setEmployeeForm({ ...employeeForm, phone: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="+1..." />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Salary Base</label>
                    <input type="number" value={employeeForm.salary} onChange={e => setEmployeeForm({ ...employeeForm, salary: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm" placeholder="Optional" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Assigned Location</label>
                    <select value={employeeForm.store_id} onChange={e => setEmployeeForm({ ...employeeForm, store_id: e.target.value })} disabled className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold select-none opacity-60">
                      <option value="">Global / Head Office</option>
                    </select>
                  </div>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-4 bg-white flex-shrink-0 mt-auto">
              <button type="button" onClick={() => setShowEmployeeModal(false)} className="flex-1 py-3 px-4 bg-gray-100 text-gray-600 font-bold text-sm rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
              <button type="submit" form="employeeForm" className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] transition-all">{editingEmployee ? 'Commit Changes' : 'Confirm Registration'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;