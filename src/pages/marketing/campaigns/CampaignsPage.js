import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { Add, Edit, Delete } from '@mui/icons-material';

const CampaignsPage = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const res = await adminAPI.getEmailCampaigns();
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.results || data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold">All campaigns</h1>
        <button
          onClick={() => navigate('/marketing/campaigns/new')}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
        >
          <Add /> Create & send new campaign
        </button>
      </div>

      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campaign</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipients</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sent</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unique Opens</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unique Clicks</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {campaigns.map((c) => (
              <tr key={c.id}>
                <td className="px-6 py-4">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs mr-2">Sent</span>
                  {c.name}
                </td>
                <td className="px-6 py-4">{c.sent_count || 0}</td>
                <td className="px-6 py-4 text-sm">{new Date(c.created_at).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                    {((c.opened_count / c.sent_count) * 100 || 0).toFixed(1)}%
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {((c.clicked_count / c.sent_count) * 100 || 0).toFixed(1)}%
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-gray-600 hover:text-gray-800 mr-2"><Edit /></button>
                  <button className="text-red-600 hover:text-red-800"><Delete /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CampaignsPage;
