import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import { 
  Group, 
  Add, 
  Edit, 
  Delete, 
  Send,
  Badge,
  WorkOutline,
  Phone,
  Storefront,
  Security,
  Key,
  Assignment,
  Description
} from '@mui/icons-material';

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [stores, setStores] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('workforce');
  const [eodReports, setEodReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reportDateFilter, setReportDateFilter] = useState('');
  const [newTask, setNewTask] = useState({ employee_id: '', title: '', description: '', due_date: '' });
  const [newPermission, setNewPermission] = useState({ name: '', code: '' });
  const [selectedEmployeeForPerms, setSelectedEmployeeForPerms] = useState('');
  const [employeePermsTemp, setEmployeePermsTemp] = useState([]);
  const [permissionGroups, setPermissionGroups] = useState([]);
  const [newGroup, setNewGroup] = useState({ name: '', permission_ids: [] });
  const [selectedGroupForEmployee, setSelectedGroupForEmployee] = useState('');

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
    store_id: '',
    custom_permission_ids: [],
    send_credentials: true
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab === 'eodReports') {
      loadEodReports();
    } else if (activeTab === 'taskManagement') {
      loadTasks();
    }
  }, [activeTab, reportDateFilter]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getTasks();
      if (res.ok) {
        const data = await res.json();
        setTasks(data.results || data || []);
      }
    } catch (e) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const loadEodReports = async () => {
    try {
      setLoading(true);
      const params = reportDateFilter ? `?date=${reportDateFilter}` : '';
      const res = await adminAPI.getEODReports(params);
      if (res.ok) {
        const data = await res.json();
        setEodReports(data.results || data || []);
      }
    } catch (e) {
      toast.error('Failed to load EOD reports');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.employee_id || !newTask.title) {
      return toast.error("Employee and Title are required");
    }
    try {
      const payload = {
        employee: newTask.employee_id,
        title: newTask.title,
        description: newTask.description,
        due_date: newTask.due_date || null
      };
      const response = await adminAPI.createTask(payload);
      if (response.ok) {
        toast.success("Task assigned successfully!");
        setNewTask({ employee_id: '', title: '', description: '', due_date: '' });
        loadTasks();
      } else {
        toast.error("Failed to assign task.");
      }
    } catch (e) {
      toast.error("Network error.");
    }
  };

  const handleCreatePermission = async (e) => {
    e.preventDefault();
    if (!newPermission.name || !newPermission.code) {
      return toast.error("Name and Code are required");
    }
    try {
      const response = await adminAPI.createPermission(newPermission);
      if (response.ok) {
        toast.success("Permission created successfully!");
        setNewPermission({ name: '', code: '' });
        loadData();
      } else {
        toast.error("Failed to create permission.");
      }
    } catch (e) {
      toast.error("Network error.");
    }
  };

  useEffect(() => {
    if (selectedEmployeeForPerms) {
      const emp = employees.find(e => e.id.toString() === selectedEmployeeForPerms);
      if (emp) {
        const customPerms = emp.custom_permissions || [];
        const mappedPerms = customPerms.map(p => typeof p === 'object' ? p.id : p);
        setEmployeePermsTemp(mappedPerms);
        setSelectedGroupForEmployee(emp.permission_group || '');
      }
    } else {
      setEmployeePermsTemp([]);
      setSelectedGroupForEmployee('');
    }
  }, [selectedEmployeeForPerms, employees]);

  const toggleEmployeePermTemp = (permId) => {
    setEmployeePermsTemp(prev => {
      if (prev.includes(permId)) return prev.filter(p => p !== permId);
      return [...prev, permId];
    });
  };

  const toggleNewGroupPerm = (permId) => {
    setNewGroup(prev => {
      const ids = prev.permission_ids;
      if (ids.includes(permId)) return { ...prev, permission_ids: ids.filter(p => p !== permId) };
      return { ...prev, permission_ids: [...ids, permId] };
    });
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroup.name) return toast.error("Group name is required");
    try {
      const res = await adminAPI.createPermissionGroup(newGroup);
      if (res.ok) {
        toast.success("Group created!");
        setNewGroup({ name: '', permission_ids: [] });
        loadData();
      } else {
        toast.error("Failed to create group.");
      }
    } catch(e) { toast.error("Network error."); }
  };

  const handleSaveEmployeePerms = async () => {
    if (!selectedEmployeeForPerms) return toast.error("Select an employee first");
    try {
      const payload = {
        custom_permission_ids: employeePermsTemp,
        permission_group_id: selectedGroupForEmployee || null
      };
      const res = await adminAPI.updateEmployeePartial(selectedEmployeeForPerms, payload);
      if (res.ok) {
        toast.success("Employee permissions assigned successfully!");
        setSelectedEmployeeForPerms('');
        setSelectedGroupForEmployee('');
        loadData();
      } else {
        toast.error("Failed to update permissions.");
      }
    } catch(e) {
      toast.error("Network error.");
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [employeesRes, storesRes, platformsRes, permissionsRes, groupsRes] = await Promise.all([
        adminAPI.getEmployees(),
        adminAPI.getStores(),
        adminAPI.getPlatforms(),
        adminAPI.getPermissions(),
        adminAPI.getPermissionGroups()
      ]);
      
      if (employeesRes.ok) {
        const employeesData = await employeesRes.json();
        setEmployees(employeesData.results || employeesData || []);
      } else {
        setEmployees([]);
      }
      
      if (storesRes.ok) {
        const storesData = await storesRes.json();
        setStores(storesData.results || storesData || []);
      } else {
        setStores([]);
      }
      
      if (platformsRes.ok) {
        const platformsData = await platformsRes.json();
        setPlatforms(platformsData.results || platformsData || []);
      } else {
        setPlatforms([]);
      }
      
      if (permissionsRes.ok) {
        const permissionsData = await permissionsRes.json();
        setPermissions(permissionsData.results || permissionsData || []);
      } else {
        setPermissions([]);
      }
      
      if (groupsRes && groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setPermissionGroups(groupsData.results || groupsData || []);
      } else {
        setPermissionGroups([]);
      }
    } catch (error) {
      console.error('Network error loading data:', error);
      setEmployees([]);
      setStores([]);
      setPlatforms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        email: employeeForm.email,
        password: employeeForm.password,
        first_name: employeeForm.first_name,
        last_name: employeeForm.last_name,
        employee_code: employeeForm.employee_code,
      };
      
      if (employeeForm.department) submitData.department = employeeForm.department;
      if (employeeForm.position) submitData.position = employeeForm.position;
      if (employeeForm.phone) submitData.phone = employeeForm.phone;
      if (employeeForm.salary) submitData.salary = employeeForm.salary;
      
      const storeId = employeeForm.store_id;
      if (storeId && storeId !== '' && !isNaN(parseInt(storeId))) {
        submitData.store_id = parseInt(storeId);
      }
      
      if (employeeForm.custom_permission_ids && employeeForm.custom_permission_ids.length > 0) {
        submitData.custom_permission_ids = employeeForm.custom_permission_ids;
      }
      
      if (!editingEmployee) {
        submitData.send_credentials = employeeForm.send_credentials;
      }
      
      if (editingEmployee) {
        delete submitData.email;
        delete submitData.password;
      }
      
      const response = editingEmployee 
        ? await adminAPI.updateEmployee(editingEmployee.id, submitData)
        : await adminAPI.createEmployee(submitData);
      
      if (response.ok) {
        const successMsg = editingEmployee 
          ? 'Team member updated successfully!' 
          : employeeForm.send_credentials 
            ? 'Team member onboarded and credentials deployed!' 
            : 'Team member onboarded successfully!';
        toast.success(successMsg);
        setShowEmployeeModal(false);
        resetEmployeeForm();
        loadData();
      } else {
        const responseText = await response.text();
        try {
          const errorData = JSON.parse(responseText);
          const errorMessage = errorData.message || errorData.detail || Object.values(errorData).flat().join(', ') || 'Failed to save team member';
          toast.error(errorMessage);
        } catch (parseError) {
          toast.error('Server error. Please check backend logs.');
        }
      }
    } catch (error) {
      toast.error('Network error. Is backend running?');
    }
  };

  const sendCredentials = async (employee) => {
    if (!window.confirm(`Deploy login credentials to ${employee.user.first_name} ${employee.user.last_name}?`)) return;
    
    try {
      const response = await adminAPI.sendEmployeeCredentials(employee.id);
      
      if (response.ok) {
        toast.success('Credentials dispatched over multi-channel (Email, SMS, WhatsApp)!');
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.message || 'Failed to dispatch credentials');
      }
    } catch (error) {
      toast.error('Network error while dispatching credentials');
    }
  };

  const deleteEmployee = async (employeeId) => {
    if (!window.confirm('Terminate this team member? This action is irreversible.')) return;
    
    try {
      const response = await adminAPI.deleteEmployee(employeeId);
      
      if (response.ok) {
        const data = await response.json().catch(() => ({}));
        toast.success(data.message || 'Team member terminated successfully!');
        loadData();
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || errorData.message || 'Failed to terminate member';
        toast.error(errorMessage);
      }
    } catch (error) {
      toast.error('Network error while terminating team member');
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
        department: employee.department || '',
        position: employee.position || '',
        phone: employee.phone || '',
        salary: employee.salary || '',
        store_id: employee.store?.id || '',
        custom_permission_ids: employee.custom_permissions?.map(p => p.id) || [],
        send_credentials: false
      });
    } else {
      resetEmployeeForm();
    }
    setShowEmployeeModal(true);
  };

  const resetEmployeeForm = () => {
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
      store_id: '',
      custom_permission_ids: [],
      send_credentials: true
    });
  };

  const togglePermission = (permissionId) => {
    setEmployeeForm(prev => {
      const currentIds = [...prev.custom_permission_ids];
      const index = currentIds.indexOf(permissionId);
      if (index === -1) {
        currentIds.push(permissionId);
      } else {
        currentIds.splice(index, 1);
      }
      return { ...prev, custom_permission_ids: currentIds };
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC] font-sans relative overflow-hidden">
      
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-emerald-50/60 via-teal-50/20 to-transparent pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-teal-200/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* ── Header ── */}
      <div className="relative mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-emerald-800 tracking-tight mb-2">
            Team Workforce
          </h1>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
            Manage your employees, roles, and administrative access
          </p>
        </div>
        <button
          onClick={() => openEmployeeModal()}
          className="group px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-[0_4px_20px_-4px_rgba(16,185,129,0.4)] hover:shadow-[0_8px_30px_-4px_rgba(16,185,129,0.5)] flex items-center gap-2 transition-all hover:-translate-y-0.5"
        >
          <Add className="h-5 w-5 group-hover:scale-110 transition-transform" />
          Onboard Member
        </button>
      </div>

      {/* ── Tabs Navigation ── */}
      <div className="flex gap-4 border-b border-gray-200 mb-8 z-10 relative">
        <button
          onClick={() => setActiveTab('workforce')}
          className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-colors flex items-center gap-2 ${activeTab === 'workforce' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-gray-500 hover:text-gray-900 border-b-2 border-transparent'}`}
        >
          <Group style={{ fontSize: 18 }} />
          Workforce
        </button>
        <button
          onClick={() => setActiveTab('permissions')}
          className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-colors flex items-center gap-2 ${activeTab === 'permissions' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-gray-500 hover:text-gray-900 border-b-2 border-transparent'}`}
        >
          <Key style={{ fontSize: 18 }} />
          Permissions Manager
        </button>
        <button
          onClick={() => setActiveTab('eodReports')}
          className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-colors flex items-center gap-2 ${activeTab === 'eodReports' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-gray-500 hover:text-gray-900 border-b-2 border-transparent'}`}
        >
          <Description style={{ fontSize: 18 }} />
          Team Reports
        </button>
        <button
          onClick={() => setActiveTab('taskManagement')}
          className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-colors flex items-center gap-2 ${activeTab === 'taskManagement' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-gray-500 hover:text-gray-900 border-b-2 border-transparent'}`}
        >
          <Assignment style={{ fontSize: 18 }} />
          Task Board
        </button>
      </div>

      {/* ── Empty State ── */}
      {activeTab === 'workforce' && employees.length === 0 && (
        <div className="relative bg-white rounded-3xl p-12 text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 max-w-2xl mx-auto mt-20 z-10">
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Group style={{ fontSize: 40 }} className="text-emerald-500" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">No Workforce Found</h3>
          <p className="text-gray-500 mb-8 font-medium">Your organisation does not currently have any active team members. Begin by onboarding your first staff member to manage access and delegation.</p>
          <button onClick={() => openEmployeeModal()} className="px-8 py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 transition-all hover:-translate-y-1">
            Build Your Team
          </button>
        </div>
      )}

      {/* ── Employee Grid ── */}
      {activeTab === 'workforce' && employees.length > 0 && (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 relative z-10">
        {employees.map(employee => (
          <div key={employee.id} className="group bg-white rounded-[32px] p-2 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-gray-100/50 hover:shadow-[0_20px_50px_rgba(16,185,129,0.1)] transition-all duration-500 relative flex flex-col h-full hover:-translate-y-2 overflow-hidden">
            
            {/* Top Banner Decoration */}
            <div className={`absolute top-0 left-0 w-full h-24 bg-gradient-to-br transition-all duration-500 ${employee.task_count > 0 ? 'from-emerald-500/10 to-teal-500/5' : 'from-gray-500/5 to-transparent'}`}></div>

            <div className="relative p-6">
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-white shadow-xl shadow-emerald-500/10 border border-emerald-50 flex items-center justify-center flex-shrink-0 z-10 relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                       <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       <span className="font-black text-2xl text-emerald-600 relative">
                        {employee.user.first_name?.charAt(0) || ''}{employee.user.last_name?.charAt(0) || ''}
                      </span>
                    </div>
                    {/* Active Status Indicator */}
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-lg z-20">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900 leading-none mb-2 truncate max-w-[180px]">
                      {employee.user.first_name} {employee.user.last_name}
                    </h3>
                    <div className="flex items-center gap-2">
                       <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-gray-900 text-white shadow-sm">
                        {employee.employee_code}
                      </span>
                      {employee.position && (
                        <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                          {employee.position}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex bg-gray-50/80 backdrop-blur-sm p-1 rounded-2xl border border-gray-100 shadow-sm">
                  <button onClick={() => sendCredentials(employee)} title="Dispatch Credentials" className="w-10 h-10 rounded-xl text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all bg-white shadow-sm border border-emerald-50">
                    <Send style={{ fontSize: 16 }} className="ml-0.5" />
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                 <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100/50 group-hover:bg-white group-hover:border-emerald-100 transition-colors">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none shadow-sm inline-block px-2 py-0.5 rounded bg-white">Tasks</div>
                    <div className="text-xl font-black text-gray-900 leading-none mt-2">{employee.task_count || 0}</div>
                 </div>
                 <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100/50 group-hover:bg-white group-hover:border-teal-100 transition-colors">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none shadow-sm inline-block px-2 py-0.5 rounded bg-white">Reports</div>
                    <div className="text-xl font-black text-gray-900 leading-none mt-2">{employee.report_count || 0}</div>
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 px-2">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-emerald-500 transition-colors">
                    <WorkOutline style={{ fontSize: 18 }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Department</p>
                    <span className="text-sm font-bold text-gray-700">{employee.department || 'General Operations'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 px-2">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-emerald-500 transition-colors">
                    <Phone style={{ fontSize: 18 }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Contact</p>
                    <span className="text-sm font-bold text-gray-700">{employee.phone || 'No phone recorded'}</span>
                  </div>
                </div>
                {employee.store && (
                  <div className="flex items-center gap-4 px-2">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-emerald-500 transition-colors">
                      <Storefront style={{ fontSize: 18 }} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Assigned Store</p>
                      <span className="text-sm font-bold text-gray-700 truncate">{employee.store.name}</span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-2">
                {employee.custom_permissions && employee.custom_permissions.length > 0 ? (
                  employee.custom_permissions.slice(0, 3).map(perm => (
                    <span key={perm.id} className="px-3 py-1.5 bg-indigo-50/50 text-indigo-700 font-black text-[9px] uppercase tracking-wider rounded-lg border border-indigo-100/50 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                      {perm.codename || perm.name}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">Standard Access</span>
                )}
                {employee.custom_permissions?.length > 3 && (
                   <span className="px-3 py-1.5 bg-gray-100 text-gray-500 font-black text-[9px] uppercase tracking-wider rounded-lg">+{employee.custom_permissions.length - 3} More</span>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  onClick={() => openEmployeeModal(employee)}
                  className="flex-1 py-3 bg-gray-900 hover:bg-emerald-600 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-gray-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <Edit style={{ fontSize: 14 }} />
                  Full Profile
                </button>
                <button 
                  onClick={() => deleteEmployee(employee.id)}
                  className="w-12 h-[42px] bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl border border-red-100 transition-all flex items-center justify-center"
                  title="Terminate Access"
                >
                  <Delete style={{ fontSize: 18 }} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* ── Permissions Management ── */}
      {activeTab === 'permissions' && (
        <div className="relative z-10 max-w-4xl">
          <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 mb-8">
            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
              <Key className="text-emerald-500" /> Create Custom Permission
            </h3>
            <form onSubmit={handleCreatePermission} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Permission Name</label>
                <input
                  type="text"
                  placeholder="e.g. Task Assign"
                  value={newPermission.name}
                  onChange={(e) => setNewPermission({ ...newPermission, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                  required
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Code (Slug)</label>
                <input
                  type="text"
                  placeholder="e.g. task_assign"
                  value={newPermission.code}
                  onChange={(e) => setNewPermission({ ...newPermission, code: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors h-[46px]"
              >
                Create
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 mb-8">
            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
               Create Permission Group
            </h3>
            <form onSubmit={handleCreateGroup} className="flex gap-4 items-end mb-6">
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Group Title</label>
                <input
                  type="text"
                  placeholder="e.g. Sales Roles"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors h-[46px]"
              >
                Assemble Group
              </button>
            </form>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Group Modules Matrix (Select inside group)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-2">
              {permissions.map((perm) => {
                const isSelected = newGroup.permission_ids.includes(perm.id);
                return (
                  <div key={perm.id} onClick={() => toggleNewGroupPerm(perm.id)} className={`p-3 rounded-xl border select-none cursor-pointer transition-all ${isSelected ? 'bg-emerald-50 border-emerald-300' : 'bg-gray-50 border-gray-100'}`}>
                    <div className="text-xs font-bold text-gray-900 flex items-center gap-2">
                       <input type="checkbox" checked={isSelected} readOnly className="w-3 h-3 text-emerald-600 rounded border-gray-300 pointer-events-none" />
                       {perm.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-6">Available Permissions</h3>
            {permissions.length === 0 ? (
              <p className="text-gray-500 font-medium">No custom permissions generated yet.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {permissions.map((perm) => (
                  <div key={perm.id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-gray-900">{perm.name}</p>
                      <p className="text-xs text-gray-500 font-medium">{perm.code}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 mt-8">
            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
              <Security className="text-emerald-500" /> Assign Permissions to Employee
            </h3>
            
            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Select Team Member</label>
              <select
                value={selectedEmployeeForPerms}
                onChange={(e) => setSelectedEmployeeForPerms(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900 appearance-none"
              >
                <option value="">-- Choose an Employee --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.user.first_name} {emp.user.last_name} ({emp.employee_code})</option>
                ))}
              </select>
            </div>

            {selectedEmployeeForPerms && (
              <div className="animate-[fadeIn_0.2s_ease-out]">
                <div className="mb-6">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Primary Permission Group</label>
                  <select
                    value={selectedGroupForEmployee}
                    onChange={(e) => setSelectedGroupForEmployee(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900 appearance-none"
                  >
                    <option value="">-- No Group (Custom Individual Permissions Only) --</option>
                    {permissionGroups.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>

                {permissions.length === 0 ? (
                  <p className="text-sm font-medium text-gray-500">No permissions created yet.</p>
                ) : (
                  <>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 mt-8">Or Apply Individual Overrides</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                      {permissions.map((perm) => {
                        const isSelected = employeePermsTemp.includes(perm.id);
                        return (
                          <div
                            key={perm.id}
                            onClick={() => toggleEmployeePermTemp(perm.id)}
                            className={`p-4 rounded-xl border select-none cursor-pointer transition-all duration-200 flex items-start gap-4 hover:-translate-y-0.5 ${isSelected ? 'bg-emerald-50 border-emerald-300 shadow-[0_4px_10px_-4px_rgba(16,185,129,0.2)]' : 'bg-white border-gray-200 hover:border-emerald-200'}`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              readOnly
                              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-gray-300 pointer-events-none"
                            />
                            <div>
                              <div className="text-sm font-bold text-gray-900 mb-0.5">{perm.name}</div>
                              <div className="text-[10px] font-semibold text-gray-500 uppercase">{perm.code}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      onClick={handleSaveEmployeePerms}
                      className="px-8 py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-emerald-600 transition-all hover:-translate-y-1"
                    >
                      Save Assignments
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Task Management ── */}
      {activeTab === 'taskManagement' && (
        <div className="relative z-10 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create Task Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 h-fit">
                <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
                  <Add className="text-emerald-500" /> Assign New Task
                </h3>
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Select Employee *</label>
                    <select
                      value={newTask.employee_id}
                      onChange={e => setNewTask({...newTask, employee_id: e.target.value})}
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900 appearance-none"
                    >
                      <option value="">-- Choose Member --</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.user.first_name} {emp.user.last_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Task Title *</label>
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={e => setNewTask({...newTask, title: e.target.value})}
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                      placeholder="e.g. Stock Verification"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={newTask.description}
                      onChange={e => setNewTask({...newTask, description: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                      rows="3"
                      placeholder="Details of the work..."
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Due Date</label>
                    <input
                      type="datetime-local"
                      value={newTask.due_date}
                      onChange={e => setNewTask({...newTask, due_date: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full px-6 py-4 bg-gray-900 text-white font-bold rounded-xl mt-4 hover:bg-emerald-600 transition-colors shadow-lg"
                  >
                    Deploy Task
                  </button>
                </form>
              </div>
            </div>

            {/* Task List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 min-h-[400px]">
                <h3 className="text-xl font-black text-gray-900 mb-6">Current Assignments</h3>
                {tasks.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 font-medium">No tasks are currently assigned.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tasks.map(task => (
                      <div key={task.id} className="p-5 bg-gray-50 border border-gray-100 rounded-2xl flex items-start gap-4">
                        <div className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${
                          task.status === 'completed' ? 'bg-emerald-500' : 
                          task.status === 'in_progress' ? 'bg-blue-500 animate-pulse' : 
                          'bg-amber-500'
                        }`}></div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-gray-900">{task.title}</h4>
                              <p className="text-xs font-black text-emerald-600 uppercase tracking-wider">{task.employee_name}</p>
                            </div>
                            <button 
                              onClick={async () => {
                                if(window.confirm('Retract this task?')) {
                                  await adminAPI.deleteTask(task.id);
                                  loadTasks();
                                }
                              }}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Delete style={{ fontSize: 18 }} />
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 mt-2">{task.description}</p>
                          <div className="mt-4 flex items-center justify-between">
                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${
                              task.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 
                              task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {task.status.replace('_', ' ')}
                            </span>
                            {task.due_date && (
                              <span className="text-[10px] font-bold text-gray-400">
                                DUE: {new Date(task.due_date).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Team Reports ── */}
      {activeTab === 'eodReports' && (
        <div className="relative z-10 max-w-6xl">
          <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Description className="text-emerald-500" /> EOD Reports from Workforce
              </h3>
              <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-100 shadow-inner">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Filter Date</span>
                <input
                  type="date"
                  value={reportDateFilter}
                  onChange={(e) => setReportDateFilter(e.target.value)}
                  className="bg-white px-3 py-1.5 rounded-xl border border-gray-100 text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {reportDateFilter && (
                  <button onClick={() => setReportDateFilter('')} className="text-xs font-bold text-red-500 px-2">Clear</button>
                )}
              </div>
            </div>
            {eodReports.length === 0 ? (
              <div className="text-center py-12">
                <Description style={{ fontSize: 40 }} className="text-emerald-200 mx-auto mb-4" />
                <p className="text-gray-500 font-medium tracking-wide">No end-of-day reports submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {eodReports.map((report) => (
                  <div key={report.id} className="p-6 bg-gray-50 border border-gray-100 rounded-2xl">
                    <div className="flex justify-between items-start mb-4 border-b border-gray-200 pb-4">
                      <div>
                        <h4 className="font-black text-lg text-gray-900">{report.employee_name}</h4>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{new Date(report.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">Completed Tasks</h5>
                        <p className="text-sm font-medium text-gray-700 whitespace-pre-line">{report.tasks_completed}</p>
                      </div>
                      {report.tasks_pending && (
                        <div>
                          <h5 className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-2">Pending Tasks</h5>
                          <p className="text-sm font-medium text-gray-700 whitespace-pre-line">{report.tasks_pending}</p>
                        </div>
                      )}
                      {report.issues_faced && (
                        <div>
                          <h5 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">Issues Faced</h5>
                          <p className="text-sm font-medium text-gray-700 whitespace-pre-line">{report.issues_faced}</p>
                        </div>
                      )}
                      {report.additional_notes && (
                        <div>
                          <h5 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-2">Additional Notes</h5>
                          <p className="text-sm font-medium text-gray-700 whitespace-pre-line">{report.additional_notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Employee Onboarding Modal ── */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh] animate-[fadeIn_0.2s_ease-out]">
            
            <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50 flex-shrink-0 flex items-center gap-3">
              <Badge className="text-emerald-500" />
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-wider">
                {editingEmployee ? 'Update Member Profile' : 'Onboard Team Member'}
              </h3>
            </div>

            <div className="p-8 overflow-y-auto flex-1">
              <form id="employeeForm" onSubmit={handleEmployeeSubmit} className="space-y-8">
                
                {/* Identity & Core Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4">Identity & Portal Access</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">First Name *</label>
                        <input type="text" value={employeeForm.first_name} onChange={e => setEmployeeForm({...employeeForm, first_name: e.target.value})} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="John" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Last Name *</label>
                        <input type="text" value={employeeForm.last_name} onChange={e => setEmployeeForm({...employeeForm, last_name: e.target.value})} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="Doe" />
                      </div>
                    </div>

                    {!editingEmployee && (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Work Email *</label>
                          <input type="email" value={employeeForm.email} onChange={e => setEmployeeForm({...employeeForm, email: e.target.value})} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="john@company.com" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Initial Password *</label>
                          <input type="password" value={employeeForm.password} onChange={e => setEmployeeForm({...employeeForm, password: e.target.value})} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900 font-mono tracking-widest" placeholder="••••••••" />
                        </div>
                        <label className="flex items-center gap-3 cursor-pointer mt-2 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                          <input type="checkbox" checked={employeeForm.send_credentials} onChange={e => setEmployeeForm({...employeeForm, send_credentials: e.target.checked})} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                          <span className="text-sm font-bold text-gray-700">Dispatch Credentials (Email, SMS, WA) immediately</span>
                        </label>
                      </>
                    )}
                  </div>

                  {/* Operational Detail */}
                  <div className="space-y-5">
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest border-b border-gray-100 pb-2 mb-4">Operational Detail</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Employee Code *</label>
                        <input type="text" value={employeeForm.employee_code} onChange={e => setEmployeeForm({...employeeForm, employee_code: e.target.value})} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-mono font-bold text-gray-900 uppercase" placeholder="EMP-001" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Contact Number</label>
                        <input type="tel" value={employeeForm.phone} onChange={e => setEmployeeForm({...employeeForm, phone: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="+91..." />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Department</label>
                        <input type="text" value={employeeForm.department} onChange={e => setEmployeeForm({...employeeForm, department: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="e.g. Sales" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Position Title</label>
                        <input type="text" value={employeeForm.position} onChange={e => setEmployeeForm({...employeeForm, position: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="e.g. Area Manager" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Assigned Location</label>
                        <select value={employeeForm.store_id} onChange={e => setEmployeeForm({...employeeForm, store_id: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900 appearance-none">
                          <option value="">HQ / Global Access</option>
                          {stores.map(store => <option key={store.id} value={store.id}>{store.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Salary Expectancy</label>
                        <input type="number" value={employeeForm.salary} onChange={e => setEmployeeForm({...employeeForm, salary: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="Amount..." />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Privileges & Permissions Selection Matrix */}
                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h4 className="flex items-center gap-2 text-sm font-black text-gray-900 uppercase tracking-widest mb-6">
                    <Security className="text-emerald-500" />
                    Access Matrix & Permissions
                  </h4>
                  
                  {permissions.length === 0 ? (
                    <div className="bg-gray-50 rounded-xl p-4 text-center text-sm font-semibold text-gray-500 border border-gray-100">
                      No advanced permissions registered in the system.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {permissions.map(perm => {
                        const isSelected = employeeForm.custom_permission_ids?.includes(perm.id);
                        return (
                          <div 
                            key={perm.id} 
                            onClick={() => togglePermission(perm.id)}
                            className={`p-4 rounded-xl border select-none cursor-pointer transition-all duration-200 flex items-start gap-4 hover:-translate-y-0.5 ${isSelected ? 'bg-emerald-50 border-emerald-300 shadow-[0_4px_10px_-4px_rgba(16,185,129,0.2)]' : 'bg-white border-gray-200 hover:border-emerald-200'}`}
                          >
                            <input 
                              type="checkbox" 
                              checked={isSelected} 
                              readOnly 
                              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-gray-300 pointer-events-none" 
                            />
                            <div>
                              <div className="text-sm font-bold text-gray-900 mb-0.5">{perm.codename || perm.name}</div>
                              <div className="text-[10px] font-semibold text-gray-500 uppercase">System Module Allocation</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex gap-4 bg-gray-50/50 flex-shrink-0">
              <button type="button" onClick={() => setShowEmployeeModal(false)} className="flex-1 py-3.5 px-4 bg-white border border-gray-200 text-gray-600 font-bold text-sm rounded-xl hover:bg-gray-50 transition-colors">Abort Operation</button>
              <button type="submit" form="employeeForm" className="flex-1 py-3.5 px-4 bg-gray-900 text-white font-bold text-sm rounded-xl hover:bg-gray-800 shadow-lg transition-all hover:-translate-y-0.5">{editingEmployee ? 'Sync Member Profile' : 'Finalise Onboarding'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;