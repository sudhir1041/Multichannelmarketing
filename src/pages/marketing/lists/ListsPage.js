import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api';
import { Add, Visibility, Edit, Delete, FileUpload, FileDownload } from '@mui/icons-material';

const ListsPage = () => {
  const [lists, setLists] = useState([]);

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = async () => {
    const res = await adminAPI.getEmailLists();
    if (res.ok) {
      const data = await res.json();
      setLists(data.results || data || []);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between">
        <h1 className="text-2xl font-bold">Subscriber lists</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2">
          <Add /> Add a new list
        </button>
      </div>

      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">List</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Segs</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ARs</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unsubscribed</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bounced</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hide</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Edit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lists.map((list) => (
              <tr key={list.id}>
                <td className="px-6 py-4 text-sm">{list.id}</td>
                <td className="px-6 py-4">{list.name}</td>
                <td className="px-6 py-4">
                  <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm">
                    {list.subscriber_count || 0}
                  </span>
                </td>
                <td className="px-6 py-4">0</td>
                <td className="px-6 py-4">0</td>
                <td className="px-6 py-4">0</td>
                <td className="px-6 py-4">0</td>
                <td className="px-6 py-4"><button className="text-gray-600"><Visibility /></button></td>
                <td className="px-6 py-4"><button className="text-gray-600"><Edit /></button></td>
                <td className="px-6 py-4"><button className="text-red-600"><Delete /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListsPage;
