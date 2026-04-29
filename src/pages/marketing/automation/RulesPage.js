import React, { useState, useEffect } from 'react';
import { Add, Edit, Delete } from '@mui/icons-material';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const RulesPage = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const response = await adminAPI.getRules();
      if (!response.ok) {
        throw new Error('Failed to fetch rules');
      }
      const data = await response.json();
      setRules(Array.isArray(data) ? data : (data.results || []));
    } catch (error) {
      console.error('Error fetching rules:', error);
      setRules([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const response = await adminAPI.toggleRule(id);
      if (response.ok) {
        toast.success('Rule toggled');
        fetchRules();
      } else {
        toast.error('Error toggling rule');
      }
    } catch (error) {
      toast.error('Error toggling rule');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this rule?')) {
      try {
        const response = await adminAPI.deleteRule(id);
        if (response.ok) {
          toast.success('Rule deleted');
          fetchRules();
        } else {
          toast.error('Error deleting rule');
        }
      } catch (error) {
        toast.error('Error deleting rule');
      }
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold">Rules</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2">
          <Add /> Create a new rule
        </button>
      </div>

      <div className="bg-white rounded shadow">
        {rules.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No rules found</div>
        ) : (
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trigger</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Edit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delete</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enabled</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rules.map((rule) => (
              <tr key={rule.id}>
                <td className="px-6 py-4">
                  <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Rule</span>
                </td>
                <td className="px-6 py-4">Rule #{rule.id}</td>
                <td className="px-6 py-4">
                  <span className="text-sm">✓ {rule.trigger}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm">✉ {rule.action}</span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-gray-600 hover:text-gray-800"><Edit /></button>
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => handleDelete(rule.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Delete />
                  </button>
                </td>
                <td className="px-6 py-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={rule.enabled} 
                      onChange={() => handleToggle(rule.id)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
};

export default RulesPage;
