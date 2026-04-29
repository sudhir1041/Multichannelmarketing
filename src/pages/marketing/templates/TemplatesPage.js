import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api';
import { Add, Visibility, Edit, Delete } from '@mui/icons-material';

const TemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', subject: '', html_content: '' });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    const res = await adminAPI.getEmailTemplates();
    if (res.ok) {
      const data = await res.json();
      setTemplates(data.results || data || []);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await adminAPI.createEmailTemplate(formData);
    if (res.ok) {
      setShowModal(false);
      loadTemplates();
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold">All templates</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
        >
          <Add /> Create a new template
        </button>
      </div>

      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Template name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preview</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Use</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Edit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {templates.map((t) => (
              <tr key={t.id}>
                <td className="px-6 py-4">{t.name}</td>
                <td className="px-6 py-4"><button className="text-blue-600"><Visibility /></button></td>
                <td className="px-6 py-4"><button className="text-blue-600">Use</button></td>
                <td className="px-6 py-4"><button className="text-gray-600"><Edit /></button></td>
                <td className="px-6 py-4"><button className="text-red-600"><Delete /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <h3 className="text-lg font-semibold mb-4">Create Template</h3>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Template Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 border rounded mb-4"
                required
              />
              <input
                type="text"
                placeholder="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="w-full px-4 py-2 border rounded mb-4"
                required
              />
              <textarea
                placeholder="HTML Content"
                value={formData.html_content}
                onChange={(e) => setFormData({...formData, html_content: e.target.value})}
                className="w-full px-4 py-2 border rounded mb-4"
                rows={10}
                required
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded">Save</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplatesPage;
