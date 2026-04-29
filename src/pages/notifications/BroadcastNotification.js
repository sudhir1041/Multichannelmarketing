import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import { Send, Email, Sms, WhatsApp, Chat, Notifications } from '@mui/icons-material';

const BroadcastNotification = () => {
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'system',
    channels: ['notification']
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    
    try {
      const response = await adminAPI.broadcastToAdmins(form);
      
      if (response.ok) {
        const data = await response.json();
        toast.success(data.message);
        setForm({ title: '', message: '', type: 'system', channels: ['notification'] });
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to send broadcast');
      }
    } catch (error) {
      console.error('Error sending broadcast:', error);
      toast.error('Network error');
    } finally {
      setSending(false);
    }
  };

  const toggleChannel = (channel) => {
    setForm(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter(c => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Broadcast Notification</h1>
        <p className="text-gray-600">Send notifications to all admins via multiple channels</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({...form, title: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({...form, message: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={5}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({...form, type: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="system">System</option>
              <option value="alert">Alert</option>
              <option value="info">Info</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Channels</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.channels.includes('notification')}
                  onChange={() => toggleChannel('notification')}
                  className="w-4 h-4"
                />
                <Notifications className="h-5 w-5 text-blue-600" />
                <span>In-App Notification</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.channels.includes('email')}
                  onChange={() => toggleChannel('email')}
                  className="w-4 h-4"
                />
                <Email className="h-5 w-5 text-green-600" />
                <span>Email</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.channels.includes('sms')}
                  onChange={() => toggleChannel('sms')}
                  className="w-4 h-4"
                />
                <Sms className="h-5 w-5 text-purple-600" />
                <span>SMS</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.channels.includes('whatsapp')}
                  onChange={() => toggleChannel('whatsapp')}
                  className="w-4 h-4"
                />
                <WhatsApp className="h-5 w-5 text-green-600" />
                <span>WhatsApp</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.channels.includes('chat')}
                  onChange={() => toggleChannel('chat')}
                  className="w-4 h-4"
                />
                <Chat className="h-5 w-5 text-blue-600" />
                <span>Chat Message</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={sending || form.channels.length === 0}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
          >
            <Send className="h-5 w-5" />
            {sending ? 'Sending...' : 'Send Broadcast'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BroadcastNotification;
