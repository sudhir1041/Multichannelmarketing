import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Description, Send } from '@mui/icons-material';

const MyEODReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    tasks_completed: '',
    tasks_pending: '',
    issues_faced: '',
    additional_notes: ''
  });

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getEODReports();
      if (res.ok) {
        const data = await res.json();
        setReports(data.results || data || []);
      }
    } catch (e) {
      toast.error('Failed to load past reports');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    if (!formData.tasks_completed) return toast.error("Completed Tasks is required");
    try {
      const res = await adminAPI.createEODReport(formData);
      if (res.ok) {
        toast.success("EOD Report submitted successfully!");
        setFormData({ tasks_completed: '', tasks_pending: '', issues_faced: '', additional_notes: '' });
        loadReports();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to submit EOD report");
      }
    } catch(e) {
      toast.error("Network error while submitting report");
    }
  };

  if (loading) return <div className="p-8"><div className="animate-pulse h-64 bg-gray-200 rounded w-full"></div></div>;

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC] font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          <Description className="text-emerald-500" style={{ fontSize: 32 }} /> My EOD Reports
        </h1>
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mt-2">Submit your daily progress and track history</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Submit Form */}
        <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 h-fit">
          <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
            <Send className="text-emerald-500" /> Submit New Report
          </h3>
          <form onSubmit={handleCreateReport} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Completed Tasks *</label>
              <textarea
                value={formData.tasks_completed}
                onChange={e => setFormData({...formData, tasks_completed: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                rows="3"
                required
                placeholder="What did you finish today?"
              ></textarea>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Pending Tasks</label>
              <textarea
                value={formData.tasks_pending}
                onChange={e => setFormData({...formData, tasks_pending: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                rows="2"
              ></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Issues Faced</label>
                <textarea
                  value={formData.issues_faced}
                  onChange={e => setFormData({...formData, issues_faced: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                  rows="2"
                ></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Notes</label>
                <textarea
                  value={formData.additional_notes}
                  onChange={e => setFormData({...formData, additional_notes: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold text-gray-900"
                  rows="2"
                ></textarea>
              </div>
            </div>
            <button
              type="submit"
              className="w-full px-6 py-4 bg-gray-900 text-white font-bold rounded-xl mt-4 hover:bg-emerald-600 transition-colors"
            >
              Submit EOD Report
            </button>
          </form>
        </div>

        {/* History */}
        <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100">
          <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">Report History</h3>
          {reports.length === 0 ? (
            <p className="text-gray-500 text-center py-8 font-medium">No past reports found.</p>
          ) : (
            <div className="space-y-6 overflow-y-auto max-h-[600px] pr-2">
              {reports.map(report => (
                <div key={report.id} className="p-5 bg-gray-50 border border-gray-100 rounded-2xl relative">
                  <span className="absolute top-5 right-5 text-xs font-bold text-gray-400 uppercase tracking-widest bg-white px-2 py-1 rounded">
                    {new Date(report.date).toLocaleDateString()}
                  </span>
                  <div>
                    <h5 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Completed</h5>
                    <p className="text-sm font-semibold text-gray-800 whitespace-pre-line mb-3">{report.tasks_completed}</p>
                  </div>
                  {report.tasks_pending && (
                    <div>
                      <h5 className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-1">Pending</h5>
                      <p className="text-sm font-semibold text-gray-700 whitespace-pre-line mb-3">{report.tasks_pending}</p>
                    </div>
                  )}
                  {report.issues_faced && (
                    <div>
                      <h5 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1">Issues</h5>
                      <p className="text-sm font-semibold text-gray-700 whitespace-pre-line">{report.issues_faced}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyEODReports;
