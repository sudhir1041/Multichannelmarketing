import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { Campaign, Email, List, People, Add, Visibility, Edit, Delete } from '@mui/icons-material';

const MarketingDashboard = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [campaignsRes, templatesRes, listsRes] = await Promise.all([
        adminAPI.getEmailCampaigns(),
        adminAPI.getEmailTemplates(),
        adminAPI.getEmailLists()
      ]);

      if (campaignsRes.ok) {
        const data = await campaignsRes.json();
        setCampaigns(data.results || data || []);
      }
      if (templatesRes.ok) {
        const data = await templatesRes.json();
        setTemplates(data.results || data || []);
      }
      if (listsRes.ok) {
        const data = await listsRes.json();
        setLists(data.results || data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Welcome to Marketing Dashboard</h2>
        <p className="text-gray-600 mt-2">Manage your email campaigns, templates, and subscriber lists</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Campaigns</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{campaigns.length}</p>
            </div>
            <Campaign className="text-blue-600" style={{ fontSize: 40 }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Templates</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{templates.length}</p>
            </div>
            <Email className="text-green-600" style={{ fontSize: 40 }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Subscriber Lists</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{lists.length}</p>
            </div>
            <List className="text-purple-600" style={{ fontSize: 40 }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Subscribers</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {lists.reduce((sum, list) => sum + (list.subscriber_count || 0), 0)}
              </p>
            </div>
            <People className="text-orange-600" style={{ fontSize: 40 }} />
          </div>
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Campaigns</h3>
            <button
              onClick={() => navigate('/marketing/email/campaigns/new')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Add /> Create Campaign
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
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
            <tbody className="divide-y divide-gray-200">
              {campaigns.slice(0, 10).map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{campaign.name}</p>
                      <p className="text-sm text-gray-500">{campaign.subject}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{campaign.sent_count || 0}</td>
                  <td className="px-6 py-4 text-sm">
                    {campaign.created_at ? new Date(campaign.created_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                      {campaign.opened_count || 0} ({((campaign.opened_count / campaign.sent_count) * 100 || 0).toFixed(1)}%)
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {campaign.clicked_count || 0} ({((campaign.clicked_count / campaign.sent_count) * 100 || 0).toFixed(1)}%)
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="text-blue-600 hover:text-blue-800">
                        <Visibility />
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        <Edit />
                      </button>
                      <button className="text-red-600 hover:text-red-800">
                        <Delete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {campaigns.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    <Campaign style={{ fontSize: 48 }} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium">No campaigns yet</p>
                    <p className="text-sm mt-2">Create your first email campaign to get started</p>
                    <button
                      onClick={() => navigate('/marketing/email/campaigns/new')}
                      className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Create Campaign
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketingDashboard;
