import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { toast } from 'react-toastify';

const SegmentsPage = () => {
  const navigate = useNavigate();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSegments();
  }, []);

  const fetchSegments = async () => {
    try {
      const response = await api.get('/email-marketing/segments/');
      setSegments(response.data.results || response.data);
    } catch (error) {
      toast.error('Error fetching segments');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async (id) => {
    try {
      await api.post(`/email-marketing/segments/${id}/calculate/`);
      toast.success('Segment calculated');
      fetchSegments();
    } catch (error) {
      toast.error('Error calculating segment');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this segment?')) {
      try {
        await api.delete(`/email-marketing/segments/${id}/`);
        toast.success('Segment deleted');
        fetchSegments();
      } catch (error) {
        toast.error('Error deleting segment');
      }
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Segments</h1>
        <button
          onClick={() => navigate('/marketing/email/segments/new')}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Create Segment
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">List</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Conditions</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {segments.map((segment) => (
              <tr key={segment.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{segment.name}</td>
                <td className="px-6 py-4">{segment.email_list}</td>
                <td className="px-6 py-4">{segment.conditions?.length || 0}</td>
                <td className="px-6 py-4">{segment.last_updated || '-'}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleCalculate(segment.id)}
                    className="text-blue-600 hover:underline mr-3"
                  >
                    Calculate
                  </button>
                  <button
                    onClick={() => navigate(`/marketing/email/segments/${segment.id}/edit`)}
                    className="text-green-600 hover:underline mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(segment.id)}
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

export default SegmentsPage;
