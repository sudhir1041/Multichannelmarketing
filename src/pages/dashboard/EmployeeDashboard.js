import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import {
  Assignment,
  Description,
  CheckCircle,
  PendingActions,
  Sync,
  TrendingUp
} from '@mui/icons-material';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getEmployeeDashboardStats();
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Failed to load employee stats", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#F8FAFC]">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600"></div>
      </div>
    );
  }

  const doughnutData = {
    labels: stats?.status_breakdown?.map(s => s.status) || [],
    datasets: [{
      data: stats?.status_breakdown?.map(s => s.count) || [],
      backgroundColor: stats?.status_breakdown?.map(s => s.color) || [],
      borderWidth: 0,
      hoverOffset: 10
    }]
  };

  const doughnutOptions = {
    cutout: '75%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { weight: '700', size: 10 }
        }
      }
    }
  };

  return (
    <div className="p-6 md:p-10 min-h-screen bg-[#F8FAFC] font-sans relative overflow-hidden">
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-emerald-50/60 via-teal-50/20 to-transparent pointer-events-none"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">
            Workstation <span className="text-emerald-600">Overview</span>
          </h1>
          <p className="text-gray-500 font-semibold uppercase tracking-[0.2em] text-xs">
            Welcome back, {user?.first_name} • Here's your performance snapshot
          </p>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle style={{ fontSize: 32 }} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Completed Tasks</p>
              <p className="text-3xl font-black text-gray-900">{stats?.tasks?.completed || 0}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Sync className="animate-spin-slow" style={{ fontSize: 30 }} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Ongoing Work</p>
              <p className="text-3xl font-black text-gray-900">{stats?.tasks?.in_progress || 0}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
              <Description style={{ fontSize: 30 }} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Reports Filed</p>
              <p className="text-3xl font-black text-gray-900">{stats?.reports_count || 0}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Task Status Chart */}
          <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-wider">Duty Distribution</h3>
              <div className="px-3 py-1 bg-gray-50 rounded-lg border border-gray-100 text-[10px] font-black text-gray-500 uppercase tracking-widest">Live Status</div>
            </div>
            <div className="h-64 relative flex items-center justify-center">
              <Doughnut data={doughnutData} options={doughnutOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mb-10">
                <span className="text-4xl font-black text-gray-900">{stats?.tasks?.total || 0}</span>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Total Duties</span>
              </div>
            </div>
          </div>

          {/* Quick Actions / Recent Activity Placeholder */}
          <div className="bg-emerald-600 p-8 rounded-[40px] shadow-2xl shadow-emerald-200 text-white flex flex-col justify-between">
            <div>
               <TrendingUp className="mb-4" style={{ fontSize: 40 }} />
               <h3 className="text-2xl font-black mb-2 tracking-tight">Performance Summary</h3>
               <p className="text-emerald-100 font-medium mb-8 leading-relaxed">
                 You have completed <span className="text-white font-black">{Math.round((stats?.tasks?.completed / stats?.tasks?.total) * 100) || 0}%</span> of your assigned tasks. 
                 Consistently filing your EOD reports helps management track your great work!
               </p>
            </div>
            <div className="space-y-3">
               <div className="p-4 bg-white/10 rounded-2xl border border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">Reports Submission Rate</span>
                  <span className="font-black">Excellent</span>
               </div>
               <div className="p-4 bg-white/10 rounded-2xl border border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">Task Efficiency</span>
                  <span className="font-black">Optimal</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default EmployeeDashboard;
