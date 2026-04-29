import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Add, ArrowBack, Download, Upload, People } from '@mui/icons-material';
import api from '../../services/api';

const ContactList = () => {
  const { listName } = useParams();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [formData, setFormData] = useState({
    phone: '',
    name: '',
    email: '',
    tags: '',
    list_name: listName,
    opted_in: true
  });

  useEffect(() => {
    fetchContacts();
  }, [listName]);

  const fetchContacts = async () => {
    try {
      const response = await api.get(`/whatsapp-marketing/contacts/?list_name=${listName}`);
      setContacts(response.results || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/whatsapp-marketing/contacts/', { ...formData, list_name: listName });
      setShowModal(false);
      resetForm();
      fetchContacts();
    } catch (error) {
      console.error('Error saving contact:', error);
      alert('Failed to save contact');
    } finally {
      setLoading(false);
    }
  };

  const importFromCSV = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/whatsapp-marketing/contacts/import_csv/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert(response.message || 'Contacts imported successfully!');
      fetchContacts();
    } catch (error) {
      console.error('Error importing CSV:', error);
      alert('Failed to import CSV file');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `phone,name,email,tags\n+1234567890,John Doe,john@example.com,customer,vip\n+0987654321,Jane Smith,jane@example.com,customer`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${listName}_contacts_sample.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedContacts(contacts.filter(c => !c.tags?.includes('list_placeholder')).map(c => c.id));
    } else {
      setSelectedContacts([]);
    }
  };

  const handleSelectContact = (id) => {
    if (selectedContacts.includes(id)) {
      setSelectedContacts(selectedContacts.filter(cid => cid !== id));
    } else {
      setSelectedContacts([...selectedContacts, id]);
    }
  };

  const resetForm = () => {
    setFormData({
      phone: '',
      name: '',
      email: '',
      tags: '',
      list_name: listName,
      opted_in: true
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate('/marketing/whatsapp/phonebook')}
          className="mr-4 p-2 hover:bg-gray-100 rounded"
        >
          <ArrowBack />
        </button>
        <h1 className="text-2xl font-bold">List: {listName}</h1>
      </div>

      <div className="flex justify-end space-x-2 mb-6">
        {selectedContacts.length > 0 && (
          <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg">
            {selectedContacts.length} selected
          </span>
        )}
        <button
          onClick={downloadSampleCSV}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 flex items-center"
        >
          <Download className="mr-2" />
          Sample CSV
        </button>
        <button
          onClick={() => document.getElementById('csv-import').click()}
          disabled={loading}
          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 flex items-center disabled:bg-gray-400"
        >
          <Upload className="mr-2" />
          Import CSV
        </button>
        <input
          id="csv-import"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={importFromCSV}
        />
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center"
        >
          <Add className="mr-2" />
          Add Contact
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedContacts.length === contacts.filter(c => !c.tags?.includes('list_placeholder')).length && contacts.length > 0}
                  onChange={handleSelectAll}
                  className="rounded"
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {contacts.filter(c => !c.tags?.includes('list_placeholder')).map((contact) => (
              <tr key={contact.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedContacts.includes(contact.id)}
                    onChange={() => handleSelectContact(contact.id)}
                    className="rounded"
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{contact.name || 'No Name'}</td>
                <td className="px-6 py-4 whitespace-nowrap">{contact.phone}</td>
                <td className="px-6 py-4 whitespace-nowrap">{contact.email || '-'}</td>
                <td className="px-6 py-4">{contact.tags || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Contact to {listName}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Phone *</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="+1234567890"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Tags</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({...formData, tags: e.target.value})}
                  placeholder="customer, vip"
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="px-4 py-2 border rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactList;
