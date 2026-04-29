import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { toast } from 'react-toastify';

const AutorespondersPage = () => {
  const navigate = useNavigate();
  const [autoresponders, setAutoresponders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAutoresponders();
  }, []);

  const fetchAutoresponders = async () => {
    try {
      const response = await api.get('/email-marketing/autoresponders/');
      setAutoresponders(response.data.results || response.data);
    } catch (error) {
      toast.error('Error fetching autoresponders');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id, enabled) => {
    try {
      await api.post(`/email-marketing/autoresponders/${id}/toggle/`, { enabled: !enabled });
      toast.success('Autoresponder toggled');
      fetchAutoresponders();
    } catch (error) {
      toast.error('Error toggling autoresponder');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this autoresponder?')) {
      try {
        await api.delete(`/email-marketing/autoresponders/${id}/`);
        toast.success('Autoresponder deleted');
        fetchAutoresponders();
      } catch (error) {
        toast.error('Error deleting autoresponder');
      }
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Autoresponders</h1>
        <button
          onClick={() => navigate('/marketing/email/autoresponders/new')}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Create Autoresponder
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">List</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Emails</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {autoresponders.map((ar) => (
              <tr key={ar.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{ar.name}</td>
                <td className="px-6 py-4">{ar.type}</td>
                <td className="px-6 py-4">{ar.email_list}</td>
                <td className="px-6 py-4">{ar.emails?.length || 0}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => navigate(`/marketing/email/autoresponders/${ar.id}/emails`)}
                    className="text-blue-600 hover:underline mr-3"
                  >
                    Emails
                  </button>
                  <button
                    onClick={() => navigate(`/marketing/email/autoresponders/${ar.id}/edit`)}
                    className="text-green-600 hover:underline mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(ar.id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AutorespondersPage;
