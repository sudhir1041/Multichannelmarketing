import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Email, Sms, WhatsApp, Send, Add, Campaign, People, CheckCircle, Error, Schedule } from '@mui/icons-material';
import { adminAPI } from '../../services/api';

const Marketing = () => {
  const [activeTab, setActiveTab] = useState('email');
  const [campaigns, setCampaigns] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({ total: 0, valid_email: 0, valid_phone: 0 });
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [campaignForm, setCampaignForm] = useState({
    name: '',
    campaign_type: 'email',
    subject: '',
    content: '',
    status: 'draft'
  });

  useEffect(() => {
    loadCampaigns();
    loadCustomers();
  }, [activeTab]);

  const loadCampaigns = async () => {
    try {
      const response = await adminAPI.getCampaigns();
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data.filter(c => c.campaign_type === activeTab));
      }
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    }
  };

  const loadCustomers = async () => {
    try {
      const response = await adminAPI.getAllCustomers();
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
        
        // Calculate stats
        const validEmail = data.filter(c => 
          c.email && 
          !c.email.includes('@localhost') && 
          !c.email.includes('@local') &&
          !c.email.includes('@test') &&
          !c.email.includes('@example')
        ).length;
        
        const validPhone = data.filter(c => c.phone && c.phone.trim() !== '').length;
        
        setStats({
          total: data.length,
          valid_email: validEmail,
          valid_phone: validPhone
        });
      }
    } catch (error) {
      console.error('Failed to load customers:', error);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    try {
      const response = await adminAPI.createCampaign({ ...campaignForm, campaign_type: activeTab });
      
      if (response.ok) {
        toast.success('Campaign created successfully!');
        setShowCampaignModal(false);
        setCampaignForm({ name: '', campaign_type: 'email', subject: '', content: '', status: 'draft' });
        loadCampaigns();
      } else {
        toast.error('Failed to create campaign');
      }
    } catch (error) {
      toast.error('Error creating campaign');
    }
  };

  const handleSendCampaign = async (campaignId) => {
    if (!window.confirm('Send this campaign to all customers with valid contact info?')) return;
    
    try {
      const response = await adminAPI.sendCampaign(campaignId);
      
      if (response.ok) {
        const data = await response.json();
        toast.success(`Campaign sent! Sent: ${data.sent}, Failed: ${data.failed || 0}`);
        loadCampaigns();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to send campaign');
      }
    } catch (error) {
      toast.error('Error sending campaign');
    }
  };

  const tabs = [
    { id: 'email', label: 'Email Marketing', icon: Email },
    { id: 'sms', label: 'SMS Marketing', icon: Sms },
    { id: 'whatsapp', label: 'WhatsApp Marketing', icon: WhatsApp },
  ];

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Marketing Campaigns</h1>
          <p className="text-sm sm:text-base text-gray-600">Reach your customers via Email, SMS, and WhatsApp</p>
        </div>
        <button
          onClick={() => setShowCampaignModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2"
        >
          <Add className="h-5 w-5" />
          New Campaign
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <People className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <Email className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Valid Emails</p>
              <p className="text-2xl font-bold text-gray-900">{stats.valid_email}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <WhatsApp className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Valid Phone Numbers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.valid_phone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200 overflow-x-auto">
          <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {campaigns.length === 0 ? (
          <div className="bg-white p-8 rounded-lg border text-center">
            <Campaign className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">No campaigns yet. Create your first campaign!</p>
          </div>
        ) : (
          campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white p-4 sm:p-6 rounded-lg border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                  {campaign.subject && <p className="text-sm text-gray-600 mt-1">Subject: {campaign.subject}</p>}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 ${
                      campaign.status === 'completed' ? 'bg-green-100 text-green-800' :
                      campaign.status === 'active' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status === 'completed' ? <CheckCircle className="h-3 w-3" /> : 
                       campaign.status === 'active' ? <Schedule className="h-3 w-3" /> : null}
                      {campaign.status}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      Sent: {campaign.sent_count}
                    </span>
                    {campaign.failed_count > 0 && (
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Error className="h-3 w-3 text-red-600" />
                        Failed: {campaign.failed_count}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {campaign.status === 'draft' && (
                    <button
                      onClick={() => handleSendCampaign(campaign.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm"
                    >
                      <Send className="h-4 w-4" />
                      Send
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showCampaignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Create New Campaign</h3>
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <input
                type="text"
                placeholder="Campaign Name"
                value={campaignForm.name}
                onChange={(e) => setCampaignForm({...campaignForm, name: e.target.value})}
                className="w-full px-3 py-2 border rounded"
                required
              />
              {activeTab === 'email' && (
                <input
                  type="text"
                  placeholder="Email Subject"
                  value={campaignForm.subject}
                  onChange={(e) => setCampaignForm({...campaignForm, subject: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  required
                />
              )}
              <textarea
                placeholder={`${activeTab === 'email' ? 'Email' : activeTab === 'sms' ? 'SMS' : 'WhatsApp'} Content`}
                value={campaignForm.content}
                onChange={(e) => setCampaignForm({...campaignForm, content: e.target.value})}
                className="w-full px-3 py-2 border rounded h-40"
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
                >
                  Create Campaign
                </button>
                <button
                  type="button"
                  onClick={() => setShowCampaignModal(false)}
                  className="flex-1 bg-gray-300 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketing;
