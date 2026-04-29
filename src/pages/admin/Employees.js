import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import {
  Search,
  FilterList,
  Add as Plus,
  Edit,
  Delete,
  Visibility,
  Person,
  Security,
  Assignment,
  Assessment,
  History,
  Email,
  Phone,
  Work,
  CalendarToday,
  CheckCircle,
  Cancel,
  Warning,
  TrendingUp,
  CheckBox,
  CheckBoxOutlineBlank,
} from '@mui/icons-material';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [activeTab, setActiveTab] = useState('employees');
  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    status: 'all',
    department: 'all',
  });

  const roles = [
    { id: 'super_admin', name: 'Super Admin', color: 'bg-red-100 text-red-800', permissions: ['all'] },
    { id: 'admin', name: 'Admin', color: 'bg-purple-100 text-purple-800', permissions: ['orders', 'products', 'customers', 'reports'] },
    { id: 'manager', name: 'Manager', color: 'bg-blue-100 text-blue-800', permissions: ['orders', 'products', 'customers'] },
    { id: 'employee', name: 'Employee', color: 'bg-green-100 text-green-800', permissions: ['orders', 'products'] },
    { id: 'support', name: 'Support', color: 'bg-yellow-100 text-yellow-800', permissions: ['customers', 'orders'] },
  ];

  const permissions = [
    { id: 'orders', name: 'Order Management', description: 'View, create, edit orders' },
    { id: 'products', name: 'Product Management', description: 'Manage product catalog' },
    { id: 'customers', name: 'Customer Management', description: 'Manage customer data' },
    { id: 'reports', name: 'Reports & Analytics', description: 'View business reports' },
    { id: 'employees', name: 'Employee Management', description: 'Manage staff and roles' },
    { id: 'settings', name: 'System Settings', description: 'Configure system settings' },
  ];

  const departments = [
    { id: 'sales', name: 'Sales', icon: '💼' },
    { id: 'support', name: 'Customer Support', icon: '🎧' },
    { id: 'operations', name: 'Operations', icon: '⚙️' },
    { id: 'marketing', name: 'Marketing', icon: '📢' },
    { id: 'it', name: 'IT', icon: '💻' },
  ];

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [permissionGroups, setPermissionGroups] = useState([]);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [permissionFormData, setPermissionFormData] = useState({ name: '', code: '', description: '' });
  const [groupFormData, setGroupFormData] = useState({ name: '', description: '', permission_ids: [] });
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    employee_code: '',
    department: '',
    position: '',
    phone: '',
    salary: '',
    store_id: '',
    permission_group_id: '',
    joining_date: new Date().toISOString().split('T')[0],
    custom_permission_ids: []
  });

  useEffect(() => {
    fetchEmployees();
    fetchStores();
    fetchPermissions();
    fetchPermissionGroups();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getEmployees();
      if (!response.ok) {
        throw new Error('Failed to fetch');
      }
      const data = await response.json();
      const employeesData = data.map(emp => ({
        id: emp.id,
        employee_code: emp.employee_code,
        name: emp.user.first_name + ' ' + emp.user.last_name,
        email: emp.user.email,
        phone: emp.phone || 'N/A',
        role: emp.user.role,
        department: emp.department || 'N/A',
        position: emp.position || 'N/A',
        status: emp.user.is_active ? 'active' : 'inactive',
        store_name: emp.store_name || 'Unassigned',
        store_id: emp.store,
        salary: emp.salary,
        permission_group_name: emp.permission_group_name || 'No Group',
        all_permissions: emp.all_permissions || [],
        joinDate: emp.created_at,
        lastLogin: emp.user.last_login || emp.created_at
      }));
      setEmployees(employeesData);
      setFilteredEmployees(employeesData);
    } catch (error) {
      console.error('Fetch error:', error);
      setEmployees([]);
      setFilteredEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStores = async () => {
    try {
      const response = await adminAPI.getStores();
      const data = await response.json();
      setStores(data);
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await adminAPI.getPermissions();
      const data = await response.json();
      setPermissions(data);
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  const fetchPermissionGroups = async () => {
    try {
      const response = await adminAPI.getPermissionGroups();
      const data = await response.json();
      setPermissionGroups(data);
    } catch (error) {
      console.error('Failed to fetch permission groups:', error);
    }
  };

  useEffect(() => {
    applyFilters();
  }, [filters, employees]);

  const applyFilters = () => {
    let filtered = employees.filter(employee => {
      const matchesSearch = employee.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        employee.email.toLowerCase().includes(filters.search.toLowerCase());

      const matchesRole = filters.role === 'all' || employee.role === filters.role;
      const matchesStatus = filters.status === 'all' || employee.status === filters.status;
      const matchesDepartment = filters.department === 'all' || employee.department === filters.department;

      return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
    });

    setFilteredEmployees(filtered);
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(filteredEmployees.map(employee => employee.id));
    }
  };

  const handleSelectEmployee = (employeeId) => {
    setSelectedEmployees(prev =>
      prev.includes(employeeId)
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleBulkAction = (action) => {
    if (selectedEmployees.length === 0) {
      toast.warning('Please select employees first');
      return;
    }

    switch (action) {
      case 'role':
        toast.success(`Role updated for ${selectedEmployees.length} employees`);
        break;
      case 'status':
        toast.success(`Status updated for ${selectedEmployees.length} employees`);
        break;
      case 'permissions':
        toast.success(`Permissions updated for ${selectedEmployees.length} employees`);
        break;
    }
  };

  const handleEmployeeAction = async (employeeId, action) => {
    const employee = employees.find(e => e.id === employeeId);

    switch (action) {
      case 'view':
        setSelectedEmployee(employee);
        setShowEmployeeModal(true);
        break;
      case 'edit':
        // Populate form data for editing
        setEditingId(employeeId);
        setFormData({
          email: employee.email,
          password: '', // Leave empty to keep unchanged
          first_name: employee.name.split(' ')[0],
          last_name: employee.name.split(' ').slice(1).join(' '),
          employee_code: employee.employee_code,
          department: employee.department !== 'N/A' ? employee.department : '',
          position: employee.position !== 'N/A' ? employee.position : '',
          phone: employee.phone !== 'N/A' ? employee.phone : '',
          salary: employee.salary,
          store_id: employee.store_id || '',
          permission_group_id: employee.permission_group_name !== 'No Group' ?
            permissionGroups.find(g => g.name === employee.permission_group_name)?.id || '' : '',
          joining_date: employee.joinDate ? employee.joinDate.split('T')[0] : '',
          custom_permission_ids: employee.all_permissions.map(p => p.id)
        });
        setShowAddModal(true);
        break;
      case 'delete':
        if (window.confirm(`Delete ${employee.name}?`)) {
          try {
            await adminAPI.deleteEmployee(employeeId);
            toast.success('Employee deleted successfully');
            fetchEmployees();
          } catch (error) {
            toast.error('Failed to delete employee');
          }
        }
        break;
    }
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        department: formData.department || '',
        position: formData.position || '',
        phone: formData.phone || '',
        salary: formData.salary ? parseFloat(formData.salary) : null,
        store_id: formData.store_id ? parseInt(formData.store_id) : null,
        permission_group_id: formData.permission_group_id ? parseInt(formData.permission_group_id) : null,
        joining_date: formData.joining_date,
        custom_permission_ids: formData.custom_permission_ids
      };

      // Only include password if provided (for create) or changed (for update)
      if (formData.password) {
        payload.password = formData.password;
      }

      // Only include employee_code for create (usually read-only on update)
      if (!editingId) {
        payload.employee_code = formData.employee_code;
      }

      let response;
      if (editingId) {
        response = await adminAPI.updateEmployee(editingId, payload);
      } else {
        response = await adminAPI.createEmployee(payload);
      }

      if (response.ok) {
        toast.success(`Employee ${editingId ? 'updated' : 'added'} successfully`);
        setShowAddModal(false);
        // Reset form
        setFormData({
          email: '',
          password: '',
          first_name: '',
          last_name: '',
          employee_code: '',
          department: '',
          position: '',
          phone: '',
          salary: '',
          store_id: '',
          permission_group_id: '',
          joining_date: new Date().toISOString().split('T')[0],
          custom_permission_ids: []
        });
        setEditingId(null);
        fetchEmployees();
      } else {
        const error = await response.json();
        const errorMsg = error.employee_code?.[0] || error.email?.[0] || error.error || `Failed to ${editingId ? 'update' : 'add'} employee`;
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('Save employee error:', error);
      toast.error(`Failed to ${editingId ? 'update' : 'add'} employee`);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const roleObj = roles.find(r => r.id === role);
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleObj?.color || 'bg-gray-100 text-gray-800'}`}>
        {roleObj?.name || role}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
        {status === 'active' ? 'Active' : 'Inactive'}
      </span>
    );
  };

  const getDepartmentIcon = (department) => {
    const deptObj = departments.find(d => d.id === department);
    return deptObj?.icon || '🏢';
  };

  const renderEmployeesList = () => (
    <div className="space-y-6">
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading employees...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* Filters */}
          {showFilters && (
            <div className="bg-white rounded-lg border p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Name, email..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    value={filters.role}
                    onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Roles</option>
                    {roles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select
                    value={filters.department}
                    onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>
                        {dept.icon} {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Bulk Actions */}
          {selectedEmployees.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-blue-800 font-medium">
                  {selectedEmployees.length} employees selected
                </span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleBulkAction('role')}
                    className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
                  >
                    Update Role
                  </button>
                  <button
                    onClick={() => handleBulkAction('status')}
                    className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                  >
                    Update Status
                  </button>
                  <button
                    onClick={() => handleBulkAction('permissions')}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Update Permissions
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Employees Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <button onClick={handleSelectAll}>
                        {selectedEmployees.length === filteredEmployees.length ?
                          <CheckBox className="h-5 w-5 text-blue-600" /> :
                          <CheckBoxOutlineBlank className="h-5 w-5 text-gray-400" />
                        }
                      </button>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Permissions</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Store</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <button onClick={() => handleSelectEmployee(employee.id)}>
                          {selectedEmployees.includes(employee.id) ?
                            <CheckBox className="h-5 w-5 text-blue-600" /> :
                            <CheckBoxOutlineBlank className="h-5 w-5 text-gray-400" />
                          }
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <span className="text-indigo-600 font-medium text-sm">
                              {employee.name.split(' ').map(n => n.charAt(0)).join('')}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{employee.name}</div>
                            <div className="text-sm text-gray-500">{employee.email}</div>
                            <div className="text-sm text-gray-500">{employee.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getRoleBadge(employee.role)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium">{employee.department}</div>
                          <div className="text-gray-500">{employee.position}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium text-purple-600">{employee.permission_group_name}</div>
                          <div className="text-xs text-gray-500">{employee.all_permissions?.length || 0} permissions</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(employee.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium">{employee.store_name}</div>
                          <div className="text-gray-500">{employee.employee_code}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEmployeeAction(employee.id, 'view')}
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                            title="View Details"
                          >
                            <Visibility className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEmployeeAction(employee.id, 'edit')}
                            className="p-1 text-green-600 hover:bg-green-100 rounded"
                            title="Edit Employee"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEmployeeAction(employee.id, 'delete')}
                            className="p-1 text-red-600 hover:bg-red-100 rounded"
                            title="Delete Employee"
                          >
                            <Delete className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderRolesPermissions = () => (
    <div className="space-y-6">
      {/* Permission Groups Section */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Permission Groups</h3>
          <button
            onClick={() => {
              setSelectedGroup(null);
              setGroupFormData({ name: '', description: '', permission_ids: [] });
              setShowGroupModal(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Group
          </button>
        </div>
        <div className="space-y-3">
          {permissionGroups.map(group => (
            <div key={group.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
              <div className="flex-1">
                <div className="font-medium text-gray-900">{group.name}</div>
                <div className="text-sm text-gray-500">{group.description}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-600">{group.permissions?.length || 0} permissions</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-600">{group.employee_count || 0} employees</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedGroup(group);
                    setGroupFormData({
                      name: group.name,
                      description: group.description,
                      permission_ids: group.permissions?.map(p => p.id) || []
                    });
                    setShowGroupModal(true);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-100 rounded"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={async () => {
                    if (window.confirm(`Delete group "${group.name}"?`)) {
                      try {
                        await adminAPI.deletePermissionGroup(group.id);
                        toast.success('Group deleted');
                        fetchPermissionGroups();
                      } catch (error) {
                        toast.error('Failed to delete group');
                      }
                    }
                  }}
                  className="p-2 text-red-600 hover:bg-red-100 rounded"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Permissions Section */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Permissions</h3>
          <button
            onClick={() => {
              setPermissionFormData({ name: '', code: '', description: '' });
              setShowPermissionModal(true);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Permission
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {permissions.map(permission => (
            <div key={permission.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="font-medium text-gray-900">{permission.name}</div>
                <div className="text-xs text-gray-500">{permission.code}</div>
                {permission.description && (
                  <div className="text-sm text-gray-600 mt-1">{permission.description}</div>
                )}
              </div>
              <button
                onClick={async () => {
                  if (window.confirm(`Delete permission "${permission.name}"?`)) {
                    try {
                      await adminAPI.deletePermission(permission.id);
                      toast.success('Permission deleted');
                      fetchPermissions();
                    } catch (error) {
                      toast.error('Failed to delete permission');
                    }
                  }
                }}
                className="p-1 text-red-600 hover:bg-red-100 rounded"
              >
                <Delete className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderActivityLogs = () => (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">Recent Employee Activities</h3>
      <div className="text-center py-8 text-gray-500">
        <History className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>Activity logs coming soon</p>
      </div>
    </div>
  );

  const renderPerformanceReports = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center space-x-2 mb-2">
            <Person className="h-5 w-5 text-purple-500" />
            <span className="text-sm text-purple-600">Active Employees</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{employees.filter(e => e.status === 'active').length}</p>
          <p className="text-sm text-gray-600">Out of {employees.length} total</p>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center space-x-2 mb-2">
            <Assessment className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-blue-600">Total Employees</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
          <p className="text-sm text-gray-600">Across all stores</p>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <span className="text-sm text-green-600">With Permissions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{employees.filter(e => e.all_permissions?.length > 0).length}</p>
          <p className="text-sm text-gray-600">Have assigned permissions</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">Employee List</h3>
        <div className="space-y-4">
          {employees.map(employee => (
            <div key={employee.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-medium text-sm">
                    {employee.name.split(' ').map(n => n.charAt(0)).join('')}
                  </span>
                </div>
                <div>
                  <div className="font-medium">{employee.name}</div>
                  <div className="text-sm text-gray-500">{employee.email}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{employee.department}</div>
                <div className="text-xs text-gray-500">{employee.position}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Employees & Roles</h1>
          <p className="text-gray-600">Workforce control and management system</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <FilterList className="h-4 w-4" />
            <span>Filters</span>
          </button>

          onClick={() => {
            setEditingId(null);
            setFormData({
              email: '',
              password: '',
              first_name: '',
              last_name: '',
              employee_code: '',
              department: '',
              position: '',
              phone: '',
              salary: '',
              store_id: '',
              permission_group_id: '',
              joining_date: new Date().toISOString().split('T')[0],
              custom_permission_ids: []
            });
            setShowAddModal(true);
          }}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
          <Plus className="h-4 w-4" />
          <span>Add Employee</span>
        </button>
      </div>
    </div>

      {/* Tabs */ }
  <div className="border-b border-gray-200 mb-6">
    <nav className="-mb-px flex space-x-8">
      {[
        { id: 'employees', label: 'Employees List', icon: Person },
        { id: 'roles', label: 'Roles & Permissions', icon: Security },
        { id: 'activity', label: 'Activity Logs', icon: History },
        { id: 'performance', label: 'Performance Reports', icon: Assessment },
      ].map((tab) => {
        const IconComponent = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            <IconComponent className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  </div>

  {/* Tab Content */ }
  <div>
    {activeTab === 'employees' && renderEmployeesList()}
    {activeTab === 'roles' && renderRolesPermissions()}
    {activeTab === 'activity' && renderActivityLogs()}
    {activeTab === 'performance' && renderPerformanceReports()}
  </div>

  {/* Add Employee Modal */ }
  {
    showAddModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
            <button onClick={() => setShowAddModal(false)}>
              <span className="text-gray-400 text-xl">×</span>
            </button>
          </div>

          <form onSubmit={handleSaveEmployee} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password {editingId && '(Leave empty to keep unchanged)'} {editingId ? '' : '*'}</label>
                <input
                  type="password"
                  required={!editingId}
                  minLength={8}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Code *</label>
                <input
                  type="text"
                  required
                  disabled={!!editingId}
                  value={formData.employee_code}
                  onChange={(e) => setFormData({ ...formData, employee_code: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="EMP001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Sales, Support, etc."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Manager, Associate, etc."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign to Store</label>
                <select
                  value={formData.store_id}
                  onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Unassigned</option>
                  {stores.map(store => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Permission Group</label>
              <select
                value={formData.permission_group_id}
                onChange={(e) => setFormData({ ...formData, permission_group_id: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No Permission Group</option>
                {permissionGroups.map(group => (
                  <option key={group.id} value={group.id}>{group.name} ({group.permissions?.length || 0} permissions)</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Assign a permission group to control employee access</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Joining Date</label>
              <input
                type="date"
                value={formData.joining_date}
                onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee Permissions & Features Access
              </label>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                <p className="text-sm text-blue-800">
                  <strong>Select what this employee can do:</strong> Choose a permission group for quick setup, or select individual permissions below.
                </p>
              </div>

              <div className="border rounded-lg p-4 max-h-64 overflow-y-auto bg-gray-50">
                {permissions.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <p>No permissions available. Please create permissions first in "Roles & Permissions" tab.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {permissions.map(permission => (
                      <label key={permission.id} className="flex items-start gap-3 p-3 bg-white border rounded-lg hover:bg-blue-50 cursor-pointer transition">
                        <input
                          type="checkbox"
                          checked={formData.custom_permission_ids.includes(permission.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                custom_permission_ids: [...formData.custom_permission_ids, permission.id]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                custom_permission_ids: formData.custom_permission_ids.filter(id => id !== permission.id)
                              });
                            }
                          }}
                          className="mt-1 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{permission.name}</span>
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">{permission.code}</span>
                          </div>
                          {permission.description && (
                            <p className="text-sm text-gray-600 mt-1">{permission.description}</p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {formData.custom_permission_ids.length > 0 && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>✓ {formData.custom_permission_ids.length} permission(s) selected</strong>
                    {formData.permission_group_id && " (in addition to group permissions)"}
                  </p>
                </div>
              )}

              {formData.permission_group_id && (
                <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-purple-800">
                    <strong>Group permissions will also be applied:</strong> {permissionGroups.find(g => g.id === parseInt(formData.permission_group_id))?.name}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (editingId ? 'Update Employee' : 'Add Employee')}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  {/* Employee Details Modal */ }
  {
    showEmployeeModal && selectedEmployee && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Employee Details - {selectedEmployee.name}</h2>
            <button onClick={() => setShowEmployeeModal(false)}>
              <span className="text-gray-400 text-xl">×</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-3">Personal Information</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Name:</strong> {selectedEmployee.name}</p>
                <p><strong>Email:</strong> {selectedEmployee.email}</p>
                <p><strong>Phone:</strong> {selectedEmployee.phone}</p>
                <p><strong>Join Date:</strong> {new Date(selectedEmployee.joinDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <h3 className="font-medium mb-3">Work Information</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Role:</strong> {getRoleBadge(selectedEmployee.role)}</p>
                <p><strong>Department:</strong> {selectedEmployee.department}</p>
                <p><strong>Position:</strong> {selectedEmployee.position}</p>
                <p><strong>Status:</strong> {getStatusBadge(selectedEmployee.status)}</p>
                <p><strong>Store:</strong> {selectedEmployee.store_name}</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-medium mb-3">Permissions</h3>
            {selectedEmployee.permission_group_name && selectedEmployee.permission_group_name !== 'No Group' && (
              <div className="mb-2">
                <span className="text-sm text-gray-600">Group: </span>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-sm font-medium">
                  {selectedEmployee.permission_group_name}
                </span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {selectedEmployee.all_permissions && selectedEmployee.all_permissions.length > 0 ? (
                selectedEmployee.all_permissions.map(perm => (
                  <span key={perm.id} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                    {perm.name}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-500">No permissions assigned</span>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  {/* Add Permission Modal */ }
  {
    showPermissionModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Add Permission</h2>
            <button onClick={() => setShowPermissionModal(false)}>
              <span className="text-gray-400 text-xl">×</span>
            </button>
          </div>

          <form onSubmit={async (e) => {
            e.preventDefault();
            try {
              const response = await adminAPI.createPermission(permissionFormData);
              if (response.ok) {
                toast.success('Permission created');
                setShowPermissionModal(false);
                fetchPermissions();
              } else {
                toast.error('Failed to create permission');
              }
            } catch (error) {
              toast.error('Failed to create permission');
            }
          }} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                required
                value={permissionFormData.name}
                onChange={(e) => setPermissionFormData({ ...permissionFormData, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="View Orders"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
              <input
                type="text"
                required
                value={permissionFormData.code}
                onChange={(e) => setPermissionFormData({ ...permissionFormData, code: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="view_orders"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={permissionFormData.description}
                onChange={(e) => setPermissionFormData({ ...permissionFormData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPermissionModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  {/* Add/Edit Group Modal */ }
  {
    showGroupModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">{selectedGroup ? 'Edit' : 'Create'} Permission Group</h2>
            <button onClick={() => setShowGroupModal(false)}>
              <span className="text-gray-400 text-xl">×</span>
            </button>
          </div>

          <form onSubmit={async (e) => {
            e.preventDefault();
            try {
              const response = selectedGroup
                ? await adminAPI.updatePermissionGroup(selectedGroup.id, groupFormData)
                : await adminAPI.createPermissionGroup(groupFormData);
              if (response.ok) {
                toast.success(`Group ${selectedGroup ? 'updated' : 'created'}`);
                setShowGroupModal(false);
                fetchPermissionGroups();
              } else {
                toast.error(`Failed to ${selectedGroup ? 'update' : 'create'} group`);
              }
            } catch (error) {
              toast.error(`Failed to ${selectedGroup ? 'update' : 'create'} group`);
            }
          }} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Group Name *</label>
              <input
                type="text"
                required
                value={groupFormData.name}
                onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Sales Team"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={groupFormData.description}
                onChange={(e) => setGroupFormData({ ...groupFormData, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
              <div className="border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                {permissions.map(permission => (
                  <label key={permission.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={groupFormData.permission_ids.includes(permission.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setGroupFormData({
                            ...groupFormData,
                            permission_ids: [...groupFormData.permission_ids, permission.id]
                          });
                        } else {
                          setGroupFormData({
                            ...groupFormData,
                            permission_ids: groupFormData.permission_ids.filter(id => id !== permission.id)
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <div>
                      <div className="font-medium text-sm">{permission.name}</div>
                      <div className="text-xs text-gray-500">{permission.code}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {selectedGroup ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }
    </div >
  );
};

export default Employees;