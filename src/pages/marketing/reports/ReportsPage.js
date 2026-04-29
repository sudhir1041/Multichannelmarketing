import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api';

const ReportsPage = () => {
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    const res = await adminAPI.getEmailCampaigns();
    if (res.ok) {
      const data = await res.json();
      setCampaigns(data.results || data || []);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Campaign reports</h1>

      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campaign</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipients</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sent</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unique Opens</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {campaigns.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <button className="text-blue-600 hover:underline">📊 {c.name}</button>
                  {c.subject && <div className="text-sm text-gray-500">{c.subject}</div>}
                </td>
                <td className="px-6 py-4">{c.sent_count || 0}</td>
                <td className="px-6 py-4 text-sm">{new Date(c.created_at).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded text-sm">
                    {((c.opened_count / c.sent_count) * 100 || 0).toFixed(2)}%
                  </span>
                  <span className="ml-2 text-sm">{c.opened_count || 0} opened</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
