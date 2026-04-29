import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const WhatsAppDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    contacts: 0,
    campaigns: 0,
    templates: 0,
    conversations: 0,
    chatbots: 0,
    automations: 0
  });
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });

  useEffect(() => {
    fetchStats();
    fetchChartData();
  }, []);

  const fetchStats = async () => {
    try {
      const [contacts, campaigns, templates, conversations, chatbots, automations] = await Promise.all([
        api.get('/whatsapp-marketing/contacts/'),
        api.get('/whatsapp-marketing/campaigns/'),
        api.get('/whatsapp-marketing/templates/'),
        api.get('/whatsapp-marketing/conversations/'),
        api.get('/whatsapp-marketing/chatbots/'),
        api.get('/whatsapp-marketing/automations/')
      ]);

      setStats({
        contacts: contacts.count || contacts.results?.length || 0,
        campaigns: campaigns.count || campaigns.results?.length || 0,
        templates: templates.count || templates.results?.length || 0,
        conversations: conversations.count || conversations.results?.length || 0,
        chatbots: chatbots.count || chatbots.results?.length || 0,
        automations: automations.count || automations.results?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchChartData = async () => {
    try {
      const campaigns = await api.get('/whatsapp-marketing/campaigns/');
      const campaignData = campaigns.results || campaigns || [];
      
      // Generate last 7 days labels
      const labels = [];
      const sentData = [];
      const deliveredData = [];
      const readData = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        // Mock data for now - replace with actual API data
        sentData.push(Math.floor(Math.random() * 100));
        deliveredData.push(Math.floor(Math.random() * 90));
        readData.push(Math.floor(Math.random() * 70));
      }

      setChartData({
        labels,
        datasets: [
          {
            label: 'Sent',
            data: sentData,
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4
          },
          {
            label: 'Delivered',
            data: deliveredData,
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4
          },
          {
            label: 'Read',
            data: readData,
            borderColor: 'rgb(168, 85, 247)',
            backgroundColor: 'rgba(168, 85, 247, 0.1)',
            tension: 0.4
          }
        ]
      });
    } catch (error) {
      console.error('Error fetching chart data:', error);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Message Statistics (Last 7 Days)'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">WhatsApp Marketing Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Total Contacts</div>
              <div className="text-3xl font-bold text-blue-600">{stats.contacts}</div>
            </div>
            <div className="text-4xl">📱</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Campaigns</div>
              <div className="text-3xl font-bold text-green-600">{stats.campaigns}</div>
            </div>
            <div className="text-4xl">📢</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Templates</div>
              <div className="text-3xl font-bold text-purple-600">{stats.templates}</div>
            </div>
            <div className="text-4xl">📝</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Conversations</div>
              <div className="text-3xl font-bold text-orange-600">{stats.conversations}</div>
            </div>
            <div className="text-4xl">💬</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Chatbots</div>
              <div className="text-3xl font-bold text-indigo-600">{stats.chatbots}</div>
            </div>
            <div className="text-4xl">🤖</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-2">Automations</div>
              <div className="text-3xl font-bold text-pink-600">{stats.automations}</div>
            </div>
            <div className="text-4xl">⚡</div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <div style={{ height: '400px' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/inbox')}>
          <h3 className="text-lg font-semibold mb-2">💬 Inbox</h3>
          <p className="text-gray-600 text-sm">View and manage conversations</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/campaigns')}>
          <h3 className="text-lg font-semibold mb-2">📢 Campaigns</h3>
          <p className="text-gray-600 text-sm">Create broadcast campaigns</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/phonebook')}>
          <h3 className="text-lg font-semibold mb-2">📱 Phonebook</h3>
          <p className="text-gray-600 text-sm">Manage your contacts</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/automations')}>
          <h3 className="text-lg font-semibold mb-2">⚡ Automations</h3>
          <p className="text-gray-600 text-sm">Set up automation rules</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/chatbot')}>
          <h3 className="text-lg font-semibold mb-2">🤖 Chatbot</h3>
          <p className="text-gray-600 text-sm">Configure chatbot responses</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/chatbot-flow')}>
          <h3 className="text-lg font-semibold mb-2">🔄 Chatbot Flow</h3>
          <p className="text-gray-600 text-sm">Build conversation flows</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/api-access')}>
          <h3 className="text-lg font-semibold mb-2">🔌 API Access</h3>
          <p className="text-gray-600 text-sm">View API logs and usage</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer"
             onClick={() => navigate('/marketing/whatsapp/settings')}>
          <h3 className="text-lg font-semibold mb-2">⚙️ Settings</h3>
          <p className="text-gray-600 text-sm">Configure WhatsApp API</p>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppDashboard;
