import React from 'react';

const HousekeepingPage = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Housekeeping</h1>

      <div className="mb-6 flex gap-4">
        <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded">Unconfirmed subscribers</button>
        <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Inactive subscribers</button>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="text-sm">
          Housekeeping for 'Unconfirmed subscribers' allows you to bulk remove subscribers who signed up to double opt-in lists but did not click the confirmation link to confirm their subscription.
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-4">Unconfirmed subscribers</h2>

      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">List</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">1 week</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">&gt; 1 week</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">&gt; 2 weeks</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">All</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Export</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                No unconfirmed subscribers found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HousekeepingPage;
