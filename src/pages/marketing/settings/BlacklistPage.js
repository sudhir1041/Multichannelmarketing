import React, { useState } from 'react';

const BlacklistPage = () => {
  const [activeTab, setActiveTab] = useState('suppression');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Blacklist</h1>

      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setActiveTab('suppression')}
          className={`px-4 py-2 rounded ${activeTab === 'suppression' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          Suppression list
        </button>
        <button
          onClick={() => setActiveTab('blocked')}
          className={`px-4 py-2 rounded ${activeTab === 'blocked' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          Blocked domains
        </button>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="text-sm">
          If you have a list of email addresses that should never receive any email campaigns or autoresponders from you, import them into this suppression list. Any email addresses you import via CSV or API into any list in this brand will not be imported if they appear in this suppression list.
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-4">Suppression list <span className="bg-gray-800 text-white px-2 py-1 rounded text-sm">0</span></h2>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded shadow">
          <h3 className="font-semibold mb-4">Import via CSV file</h3>
          <div className="mb-4">
            <p className="text-sm font-medium mb-2">CSV format:</p>
            <ul className="text-sm list-disc list-inside mb-4">
              <li>Your CSV should only contain one column containing only email addresses</li>
              <li>Your CSV columns should be separated by commas, not semi-colons or any other characters</li>
            </ul>
            <p className="text-sm font-medium mb-2">Email</p>
            <div className="bg-gray-50 p-2 rounded text-sm mb-4">
              <p>pmorris@gmail.com</p>
              <p>jwebster@gmail.com</p>
            </div>
          </div>
          <input type="file" className="mb-4" />
          <p className="text-sm text-gray-600 mb-4">
            Email addresses that matches any records in your CSV will also be removed from all lists in this brand.
          </p>
          <button className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700">
            Import and delete matching records from all lists
          </button>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="font-semibold mb-4">Import emails per line</h3>
          <p className="text-sm font-medium mb-2">Email addresses</p>
          <textarea
            placeholder="name@domain.com"
            className="w-full px-4 py-2 border rounded mb-4"
            rows={10}
          />
          <p className="text-sm text-gray-600 mb-4">
            Email addresses matching any emails you've entered above will also be removed from all lists in this brand.
          </p>
          <button className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700">
            Import and delete matching records from all lists
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlacklistPage;
