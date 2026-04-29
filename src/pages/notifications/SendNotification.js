import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import { Send, Group } from '@mui/icons-material';

const SendNotification = () => {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info',
    employee_ids: []
  });
  const [loading, setLoading] = useState(false);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await adminAPI.getEmployees();
      if (response.ok) {
        const data = await response.json();
        setEmployees(data.results || data || []);
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setFormData({ ...formData, employee_ids: [] });
    } else {
      setFormData({ ...formData, employee_ids: employees.map(e => e.id) });
    }
    setSelectAll(!selectAll);
  };

  const handleEmployeeToggle = (employeeId) => {
    const ids = formData.employee_ids.includes(employeeId)
      ? formData.employee_ids.filter(id => id !== employeeId)
      : [...formData.employee_ids, employeeId];
    setFormData({ ...formData, employee_ids: ids });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.message) {
      toast.error('Title and message are required');
      return;
    }

    if (formData.employee_ids.length === 0) {
      toast.error('Select at least one employee');
      return;
    }

    setLoading(true);
    try {
      const response = await adminAPI.sendToEmployees(formData);
      if (response.ok) {
        const data = await response.json();
        toast.success(data.message);
        setFormData({ title: '', message: '', type: 'info', employee_ids: [] });
        setSelectAll(false);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to send notification');
      }
    } catch (error) {
      toast.error('Error sending notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Send Notification to Employees</h1>
        <p className="text-gray-600">Send notifications to your employees</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Notification title"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="info">Info</option>
                  <option value="alert">Alert</option>
                  <option value="system">System</option>
                  <option value="order">Order</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="6"
                  placeholder="Notification message"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <Send className="h-5 w-5" />
                {loading ? 'Sending...' : 'Send Notification'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Group className="h-5 w-5" />
                Select Employees
              </h3>
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {selectAll ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {employees.map((employee) => (
                <label
                  key={employee.id}
                  className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.employee_ids.includes(employee.id)}
                    onChange={() => handleEmployeeToggle(employee.id)}
                    className="mr-3 h-4 w-4 text-blue-600 rounded"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {employee.user.first_name} {employee.user.last_name}
                    </p>
                    <p className="text-xs text-gray-500">{employee.user.email}</p>
                  </div>
                </label>
              ))}

              {employees.length === 0 && (
                <p className="text-center text-gray-500 py-4">No employees found</p>
              )}
            </div>

            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-600">
                Selected: <span className="font-semibold">{formData.employee_ids.length}</span> / {employees.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendNotification;
