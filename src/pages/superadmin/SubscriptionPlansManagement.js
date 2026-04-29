import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  Add, 
  Edit, 
  Delete, 
  CheckCircle, 
  Shield, 
  Layers, 
  Business, 
  Group, 
  Inventory, 
  Star, 
  FlashOn, 
  AutoAwesome,
  MoreVert,
  Search,
  FilterList,
  Tune,
  Close
} from '@mui/icons-material';
import { subscriptionAPI } from '../../services/api';

const SubscriptionPlansManagement = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    plan_type: 'basic',
    price: '',
    max_stores: '',
    max_employees: '',
    max_products: '',
    features: '',
    is_active: true
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const response = await subscriptionAPI.getPlans();
      if (response.ok) {
        const data = await response.json();
        setPlans(data.results || data || []);
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      toast.error('Failed to load plan registry');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const planData = {
      ...formData,
      price: parseFloat(formData.price),
      max_stores: parseInt(formData.max_stores),
      max_employees: parseInt(formData.max_employees),
      max_products: parseInt(formData.max_products),
      features: formData.features.split('\n').filter(f => f.trim())
    };

    try {
      const response = editingPlan
        ? await subscriptionAPI.updatePlan(editingPlan.id, planData)
        : await subscriptionAPI.createPlan(planData);

      if (response.ok) {
        toast.success(`Plan ${editingPlan ? 'Refactor' : 'Deployment'} Successful`);
        setShowModal(false);
        resetForm();
        loadPlans();
      } else {
        toast.error('Configuration build failed');
      }
    } catch (error) {
      toast.error('Network build error');
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      plan_type: plan.plan_type,
      price: plan.price,
      max_stores: plan.max_stores,
      max_employees: plan.max_employees,
      max_products: plan.max_products,
      features: Array.isArray(plan.features) ? plan.features.join('\n') : '',
      is_active: plan.is_active
    });
    setShowModal(true);
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Initiate tier decommissioning protocol? This action is irreversible.')) return;

    try {
      const response = await subscriptionAPI.deletePlan(planId);
      if (response.ok) {
        toast.success('Tier decommissioned successfully');
        loadPlans();
      } else {
        toast.error('Decommissioning failed');
      }
    } catch (error) {
      toast.error('Protocol error during decommissioning');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      plan_type: 'basic',
      price: '',
      max_stores: '',
      max_employees: '',
      max_products: '',
      features: '',
      is_active: true
    });
    setEditingPlan(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
         <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#F8FAFC]">
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-slate-900 rounded-xl text-white shadow-lg">
              <Layers sx={{ fontSize: 24 }} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Infrastructure <span className="text-indigo-600">Tiers</span>
            </h1>
          </div>
          <p className="text-slate-500 font-medium text-lg ml-12 italic uppercase tracking-tighter text-[13px]">Calibrating platform scalability and operational licensing.</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg"
        >
          <Add sx={{ fontSize: 20 }} />
          Architect New Tier
        </button>
      </div>

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {plans.map(plan => (
          <div key={plan.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative">
            {/* Visual Head */}
            <div className={`h-2 text-white ${
              plan.plan_type === 'enterprise' ? 'bg-indigo-600' : 
              plan.plan_type === 'premium' ? 'bg-emerald-500' : 'bg-slate-400'
            }`}></div>
            
            <div className="p-8">
               <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">{plan.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                       <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                         plan.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'
                       }`}>
                         {plan.is_active ? 'Operational' : 'Offline'}
                       </span>
                       <span className="px-2 py-0.5 bg-slate-900 text-white rounded text-[9px] font-black uppercase tracking-widest">
                         {plan.plan_type}
                       </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(plan)} className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                       <Edit sx={{ fontSize: 18 }} />
                    </button>
                    <button onClick={() => handleDelete(plan.id)} className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all">
                       <Delete sx={{ fontSize: 18 }} />
                    </button>
                  </div>
               </div>

               <div className="mb-8 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 relative overflow-hidden group/price">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-600 opacity-[0.03] rounded-full translate-x-10 -translate-y-10 group-hover/price:scale-110 transition-transform"></div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-slate-900 tracking-tighter">₹{plan.price}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">/ Periodic Node</span>
                  </div>
               </div>

               <div className="space-y-4 mb-8">
                  {[
                    { label: 'Cloud Units', value: plan.max_stores, icon: <Business /> },
                    { label: 'Operator Slots', value: plan.max_employees, icon: <Group /> },
                    { label: 'Registry Limit', value: plan.max_products, icon: <Inventory /> }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-50 rounded-2xl">
                       <div className="flex items-center gap-3">
                          <div className="text-indigo-600 opacity-50">{React.cloneElement(item.icon, { sx: { fontSize: 16 } })}</div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                       </div>
                       <span className="text-xs font-black text-slate-900 uppercase italic">∞{item.value === -1 ? 'Unlimited' : item.value}</span>
                    </div>
                  ))}
               </div>

               {plan.features && plan.features.length > 0 && (
                  <div className="pt-6 border-t border-slate-50">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <FlashOn sx={{ fontSize: 14 }} className="text-amber-500" />
                       Active Modules
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-[9px] font-bold uppercase tracking-tight border border-slate-100 flex items-center gap-2">
                           <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
                           {feature}
                        </div>
                      ))}
                    </div>
                  </div>
               )}
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="col-span-full py-20 text-center bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200">
            <Layers sx={{ fontSize: 60 }} className="text-slate-200 mb-4 mx-auto" />
            <p className="text-slate-400 font-bold text-lg uppercase tracking-tight">No infrastructure templates defined.</p>
          </div>
        )}
      </div>

      {/* Deployment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-900">
              <div className="flex items-center gap-4 text-white">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <Layers sx={{ fontSize: 24 }} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{editingPlan ? 'Refactor Infrastructure' : 'Tier Blueprint'}</h3>
                  <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest mt-1">Operational Configuration</p>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="w-10 h-10 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <Close />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
               <div className="grid grid-cols-2 gap-8">
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Blueprint Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                      placeholder="e.g., ENTERPRISE V1"
                    />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Classification</label>
                    <div className="relative">
                       <select
                        required
                        value={formData.plan_type}
                        onChange={(e) => setFormData({...formData, plan_type: e.target.value})}
                        className="w-full h-12 pl-5 pr-10 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-black uppercase outline-none appearance-none cursor-pointer"
                      >
                        <option value="basic">BASIC PROTOCOL</option>
                        <option value="premium">PREMIUM CLUSTER</option>
                        <option value="enterprise">ENTERPRISE GRID</option>
                      </select>
                      <Tune className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" sx={{ fontSize: 16 }} />
                    </div>
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Periodic Valuation (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-black outline-none"
                    />
                  </div>

                  <div className="col-span-2 md:col-span-1">
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Scale Multiplier</label>
                     <div className="flex gap-4">
                        <div className="flex-1">
                           <input
                              type="number"
                              placeholder="Stores"
                              value={formData.max_stores}
                              onChange={(e) => setFormData({...formData, max_stores: e.target.value})}
                              className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-50 rounded-xl text-sm font-black outline-none"
                           />
                        </div>
                        <div className="flex-1">
                           <input
                              type="number"
                              placeholder="Users"
                              value={formData.max_employees}
                              onChange={(e) => setFormData({...formData, max_employees: e.target.value})}
                              className="w-full h-12 px-4 bg-slate-50 border-2 border-slate-50 rounded-xl text-sm font-black outline-none"
                           />
                        </div>
                     </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Registry Capacity (Modules/Products)</label>
                    <input
                      type="number"
                      required
                      value={formData.max_products}
                      onChange={(e) => setFormData({...formData, max_products: e.target.value})}
                      className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-black outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Modular Entitlements (One per fragment)</label>
                    <textarea
                      value={formData.features}
                      onChange={(e) => setFormData({...formData, features: e.target.value})}
                      className="w-full h-32 px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-[1.5rem] focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none resize-none"
                      placeholder="24/7 NEURAL SUPPORT&#10;PRIORITY TRANSIT&#10;CUSTOM CLOUD NODES"
                    />
                  </div>

                  <div className="col-span-2">
                     <label className="flex items-center gap-3 h-14 px-6 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                          className="w-5 h-5 rounded-lg text-indigo-600 focus:ring-0"
                        />
                        <span className="text-xs font-black text-slate-700 uppercase tracking-widest italic">Tier Authorized for Deployment</span>
                     </label>
                  </div>
               </div>

               <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 h-14 bg-indigo-600 hover:bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl"
                  >
                    {editingPlan ? 'Initiate Blueprint Rewrite' : 'Seal & Deploy Blueprint'}
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlansManagement;
