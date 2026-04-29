import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sms, Home, Email, WhatsApp } from '@mui/icons-material';

const SMSDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b p-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Sms className="text-purple-600" style={{ fontSize: 40 }} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SMS Marketing</h1>
              <p className="text-sm text-gray-500">Manage SMS campaigns</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/marketing/email')}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Email Marketing"
            >
              <Email />
            </button>
            <button
              onClick={() => navigate('/marketing/whatsapp')}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="WhatsApp Marketing"
            >
              <WhatsApp />
            </button>
            <button
              onClick={() => navigate('/marketing')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              <Home /> Back to Marketing
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
          <Sms className="text-purple-600 mx-auto mb-4" style={{ fontSize: 80 }} />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">SMS Marketing Coming Soon</h2>
          <p className="text-gray-600">This feature is under development</p>
        </div>
      </div>
    </div>
  );
};

export default SMSDashboard;
