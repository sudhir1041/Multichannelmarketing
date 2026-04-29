import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Assignment, CheckCircle, RadioButtonUnchecked } from '@mui/icons-material';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getTasks();
      if (res.ok) {
        const data = await res.json();
        setTasks(data.results || data || []);
      }
    } catch (e) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await adminAPI.updateTaskPartial(taskId, { status: newStatus });
      if (res.ok) {
        toast.success(`Task status updated to ${newStatus}`);
        loadTasks();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Failed to update task status');
      }
    } catch (e) {
      toast.error('Network error while updating task');
    }
  };

  if (loading) return <div className="p-8"><div className="animate-pulse h-8 bg-gray-200 rounded w-1/4 mb-4"></div><div className="animate-pulse h-64 bg-gray-200 rounded w-full"></div></div>;

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC] font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          <Assignment className="text-emerald-500" style={{ fontSize: 32 }} /> My To-Do List
        </h1>
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mt-2">Manage your assigned work and tasks</p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100">
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 font-medium">You have no tasks assigned to you right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map(task => (
              <div key={task.id} className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:shadow-lg ${task.status === 'completed' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-white border-gray-100 shadow-sm'}`}>
                <div className="flex items-start gap-4 flex-1">
                  <div className={`mt-1 p-2 rounded-xl ${task.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : task.status === 'in_progress' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'}`}>
                    <Assignment style={{ fontSize: 20 }} />
                  </div>
                  <div>
                    <h4 className={`text-lg font-black tracking-tight ${task.status === 'completed' ? 'text-emerald-900 line-through' : 'text-gray-900'}`}>{task.title}</h4>
                    {task.description && <p className={`mt-1 text-sm font-medium ${task.status === 'completed' ? 'text-emerald-700' : 'text-gray-500'}`}>{task.description}</p>}
                    <div className="flex gap-4 mt-3">
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded">Added {new Date(task.created_at).toLocaleDateString()}</span>
                       {task.due_date && <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest bg-red-50 px-2 py-0.5 rounded">Due {new Date(task.due_date).toLocaleDateString()}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-gray-100 self-end md:self-center">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-2">Progress</span>
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    className={`text-xs font-bold px-3 py-2 rounded-lg outline-none border transition-all cursor-pointer ${
                      task.status === 'completed' ? 'bg-emerald-500 text-white border-emerald-600' : 
                      task.status === 'in_progress' ? 'bg-blue-500 text-white border-blue-600' : 
                      'bg-white text-amber-600 border-amber-200'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTasks;
