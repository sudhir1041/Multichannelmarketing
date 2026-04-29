import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { subscriptionAPI, adminAPI, settingsAPI, API_BASE_URL } from '../../services/api';
import { 
  CheckCircle, 
  Shield, 
  Layers, 
  ArrowBack, 
  Star, 
  FlashOn, 
  AutoAwesome, 
  Business, 
  Group, 
  Inventory,
  Payments,
  Lock,
  ChevronRight,
  Verified
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const SubscriptionPlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  useEffect(() => {
    loadPlans();
    loadPaymentSettings();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await subscriptionAPI.getPlans();
      if (response.ok) {
        const data = await response.json();
        setPlans(data.results || data || []);
      }
    } catch (error) {
       console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentSettings = async () => {
    try {
      const response = await settingsAPI.getPaymentSettings();
      if (response.ok) {
        const data = await response.json();
        setPaymentSettings(data);
      }
    } catch (error) {
       console.error('Error loading payment settings:', error);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async (plan) => {
    const res = await loadRazorpayScript();
    if (!res) {
      toast.error('Payment gateway unavailable');
      return;
    }

    const options = {
      key: paymentSettings.razorpay_key_id,
      amount: plan.price * 100,
      currency: 'INR',
      name: 'Nursery Nisarga Platform',
      description: `${plan.name} License Deployment`,
      handler: async function (response) {
        try {
          const apiResponse = await adminAPI.selectSubscription(plan.id);
          if (apiResponse.ok) {
            const userData = JSON.parse(localStorage.getItem('user_data')) || {};
            if (userData.admin_profile) {
              userData.admin_profile.subscription_plan = plan;
              userData.needs_subscription = false;
              localStorage.setItem('user_data', JSON.stringify(userData));
            }
            toast.success('Licensing protocol activated successfully.');
            setTimeout(() => { window.location.href = '/'; }, 1500);
          } else {
            toast.error('Activation failed. Security mismatch.');
          }
        } catch (error) {
          toast.error('Protocol transmission error.');
        }
      },
      prefill: { email: user?.email },
      theme: { color: '#6366F1' }
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  const handleSelectPlan = async (plan) => {
    if (!user || user.role !== 'admin') {
      toast.error('Administrative access required');
      return;
    }
    const hasRazorpay = paymentSettings?.razorpay_enabled && paymentSettings?.razorpay_key_id;
    const hasStripe = paymentSettings?.stripe_enabled && paymentSettings?.stripe_publishable_key;

    if (!hasRazorpay && !hasStripe) {
       toast.error('Economic conduit not configured. Contact System Architect.');
       return;
    }
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
         <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-20 px-6 overflow-hidden relative">
      {/* Visual Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full -translate-x-1/2 translate-y-1/2"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100 shadow-sm animate-bounce">
             <Star sx={{ fontSize: 16 }} />
             Infrastructure Licensing
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-4">
             Scale Your <span className="text-indigo-600">Empire</span>
          </h1>
          <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto">
             Select the operational tier that matches your architectural requirements. Deploy global nodes with zero friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white rounded-[3rem] p-10 border-2 transition-all relative overflow-hidden group ${
                plan.plan_type === 'enterprise' 
                  ? 'border-indigo-600 shadow-2xl scale-105 z-20' 
                  : 'border-slate-50 shadow-lg hover:border-indigo-100'
              }`}
            >
               {plan.plan_type === 'enterprise' && (
                 <div className="absolute top-8 -right-12 bg-indigo-600 text-white px-12 py-1 rotate-45 text-[10px] font-black uppercase tracking-widest shadow-lg">
                    Recommended
                 </div>
               )}

               <div className="mb-8">
                  <div className="flex items-center gap-3 mb-2">
                     <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{plan.name}</h3>
                     {plan.plan_type === 'enterprise' && <Verified className="text-indigo-600" sx={{ fontSize: 20 }} />}
                  </div>
                  <div className="flex items-baseline gap-1 mt-4 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                     <span className="text-5xl font-black text-slate-900 tracking-tighter">₹{plan.price}</span>
                     <span className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">/ Cycle</span>
                  </div>
               </div>

               <div className="space-y-6 mb-10">
                  <div className="flex items-center justify-between group/item">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all shadow-sm">
                           <Business sx={{ fontSize: 16 }} />
                        </div>
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Global Nodes</span>
                     </div>
                     <span className="text-xs font-black text-slate-900">{plan.max_stores === -1 ? 'Unlimited' : plan.max_stores} Full Centers</span>
                  </div>
                  <div className="flex items-center justify-between group/item">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all shadow-sm">
                           <Group sx={{ fontSize: 16 }} />
                        </div>
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Operator Seats</span>
                     </div>
                     <span className="text-xs font-black text-slate-900">{plan.max_employees === -1 ? 'Unlimited' : plan.max_employees} Active Users</span>
                  </div>
                  <div className="flex items-center justify-between group/item">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all shadow-sm">
                           <Inventory sx={{ fontSize: 16 }} />
                        </div>
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Registry Depth</span>
                     </div>
                     <span className="text-xs font-black text-slate-900">{plan.max_products === -1 ? 'Unlimited' : plan.max_products} Objects</span>
                  </div>

                  <div className="pt-6 border-t border-slate-50">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <FlashOn sx={{ fontSize: 14 }} className="text-amber-500" />
                       Engine Modules
                    </p>
                    <div className="space-y-3">
                      {plan.features && plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-slate-600">
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs font-bold uppercase tracking-tight">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
               </div>

               <button
                 onClick={() => handleSelectPlan(plan)}
                 className={`w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl group/btn ${
                   plan.plan_type === 'enterprise' 
                     ? 'bg-indigo-600 text-white hover:bg-slate-900 shadow-indigo-100' 
                     : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-slate-100'
                 }`}
               >
                 <Payments sx={{ fontSize: 18 }} />
                 Authorize Tier
                 <ChevronRight className="group-hover/btn:translate-x-1 transition-transform" sx={{ fontSize: 16 }} />
               </button>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col md:flex-row items-center justify-between gap-10 p-10 bg-slate-900 rounded-[3rem] shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
           <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-white/10 rounded-[2rem] flex items-center justify-center text-white backdrop-blur-md border border-white/5">
                 <Shield sx={{ fontSize: 32 }} />
              </div>
              <div className="text-left">
                 <h4 className="text-xl font-black text-white uppercase tracking-tight">Security & Governance</h4>
                 <p className="text-slate-400 text-sm font-medium">Enterprise-grade encryption and access control protocols enabled by default.</p>
              </div>
           </div>
           <div className="flex gap-4">
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all backdrop-blur-sm"
              >
                <ArrowBack sx={{ fontSize: 16 }} />
                Abort Session
              </button>
           </div>
        </div>
      </div>

      {/* Payment Selection Protocol */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
           <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
              <div className="p-10 border-b border-slate-50 text-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full"></div>
                 <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Authorize Transmission</h3>
                 <p className="text-slate-500 text-sm font-medium">Select your preferred economic conduit to proceed.</p>
              </div>
              
              <div className="p-10 space-y-4">
                 {paymentSettings?.razorpay_enabled && paymentSettings?.razorpay_key_id && (
                    <button
                      onClick={() => handleRazorpayPayment(selectedPlan)}
                      className="w-full h-16 bg-slate-50 hover:bg-indigo-600 hover:text-white border-2 border-slate-50 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-between px-8 group/pay"
                    >
                      <div className="flex items-center gap-4">
                         <span className="text-2xl">💳</span>
                         Razorpay Neural
                      </div>
                      <ChevronRight className="group-hover/pay:translate-x-1 transition-transform" sx={{ fontSize: 20 }} />
                    </button>
                 )}
                 {/* Stripe placeholder if you want to add it */}
                 <button
                   onClick={() => setShowPaymentModal(false)}
                   className="w-full h-16 text-slate-400 hover:text-slate-900 font-black text-[10px] uppercase tracking-widest transition-all"
                 >
                   Decline Protocol
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlansPage;
