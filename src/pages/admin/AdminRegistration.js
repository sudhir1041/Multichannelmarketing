import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, API_BASE_URL } from '../../services/api';
import {
  Business,
  Person,
  Email,
  Phone,
  LocationOn,
  Lock,
  CheckCircle,
  VerifiedUser
} from '@mui/icons-material';

const AdminRegistration = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    company_name: '',
    phone: '',
    address: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (!formData.first_name) newErrors.first_name = 'First name is required';
    if (!formData.last_name) newErrors.last_name = 'Last name is required';
    if (!formData.company_name) newErrors.company_name = 'Company name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await authAPI.sendOTP(formData.email);

      const data = await response.json();
      if (response.ok) {
        setStep(2);
        setErrors({});
      } else {
        setErrors({ email: data.error || 'Failed to send OTP' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      setErrors({ otp: 'Please enter valid 6-digit OTP' });
      return;
    }

    setLoading(true);
    try {
      const registerResponse = await authAPI.registerAdmin({
        ...formData,
        otp
      });

      if (registerResponse.ok) {
        // Auto login after registration
        const loginResponse = await authAPI.login({
          email: formData.email,
          password: formData.password
        });

        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          localStorage.setItem('access_token', loginData.access);
          localStorage.setItem('refresh_token', loginData.refresh);
          localStorage.setItem('user_data', JSON.stringify(loginData.user));

          // Redirect to subscription plans
          window.location.href = '/subscription-plans';
        } else {
          // If login fails, show success message and redirect to login
          setSuccess(true);
        }
      } else {
        const errorData = await registerResponse.json();
        setErrors({ otp: errorData.error || 'Invalid OTP' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eff7f2] via-[#f7fbf8] to-[#e8f2ec] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-400/10 blur-[100px] mix-blend-multiply"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-300/10 blur-[120px] mix-blend-multiply"></div>
        </div>

        <div className="max-w-md w-full bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_60px_rgba(20,80,50,0.06)] border border-white p-8 sm:p-12 text-center relative z-10 transition-all overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-300 via-green-400 to-emerald-500 opacity-90"></div>

          <div className="mx-auto flex flex-col items-center mb-6">
            <CheckCircle className="h-20 w-20 text-emerald-500 mb-4 drop-shadow-[0_4px_8px_rgba(16,185,129,0.3)]" />
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2 tracking-tight">Registration Complete!</h2>
            <p className="text-slate-500 font-medium">
              Your modern admin workspace is ready to go.
            </p>
          </div>
          <div className="space-y-6">
            <div className="bg-emerald-50/80 border border-emerald-100 p-5 rounded-2xl text-left shadow-inner">
              <p className="text-sm text-emerald-800 leading-relaxed font-medium">
                <strong className="text-emerald-900 block mb-3 uppercase tracking-wider text-xs">Next Steps for Onboarding:</strong>
                <span className="flex items-start gap-3 mb-2"><span className="text-emerald-500">❖</span> Await super admin verification</span>
                <span className="flex items-start gap-3 mb-2"><span className="text-emerald-500">❖</span> Receive your curated subscription plan</span>
                <span className="flex items-start gap-3"><span className="text-emerald-500">❖</span> Sign in to access your platform dashboard</span>
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white py-4 px-4 rounded-2xl hover:from-emerald-400 hover:to-green-400 transition-all duration-300 shadow-[0_8px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_12px_25px_rgba(16,185,129,0.3)] font-bold transform hover:-translate-y-1 active:translate-y-0"
            >
              Return to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#eff7f2] via-[#f7fbf8] to-[#e8f2ec] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-400/10 blur-[100px] mix-blend-multiply"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-green-300/10 blur-[120px] mix-blend-multiply"></div>
        </div>

        <div className="max-w-md w-full bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_60px_rgba(20,80,50,0.06)] border border-white p-8 sm:p-12 text-center relative z-10 transition-all overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-300 via-green-400 to-emerald-500 opacity-90"></div>

          <div className="mb-8">
            <VerifiedUser className="h-16 w-16 text-emerald-500 mx-auto mb-4 drop-shadow-sm" />
            <h2 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">Verify Email</h2>
            <p className="text-slate-500 font-medium">
              We've sent a 6-digit secure OTP to <br /><strong className="text-slate-700">{formData.email}</strong>
            </p>
          </div>

          <form onSubmit={handleVerifyAndRegister} className="space-y-6">
            {errors.general && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm shadow-sm">
                {errors.general}
              </div>
            )}

            <div className="text-left">
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                Enter Verification Code
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setErrors({});
                }}
                maxLength={6}
                className={`w-full px-4 py-4 border-2 rounded-2xl text-center text-3xl font-mono tracking-[0.5em] focus:outline-none focus:bg-white transition-all duration-300 ${errors.otp ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-slate-50/50 hover:border-emerald-100 focus:border-emerald-400'
                  }`}
                placeholder="000000"
              />
              {errors.otp && (
                <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.otp}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white py-4 rounded-2xl hover:from-emerald-400 hover:to-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-[0_8px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_12px_25px_rgba(16,185,129,0.3)] font-bold text-lg focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transform hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Verifying...' : 'Verify & Setup Account'}
            </button>

            <button
              type="button"
              onClick={() => { setStep(1); setOtp(''); setErrors({}); }}
              className="w-full text-emerald-600 hover:text-emerald-700 py-3 font-semibold transition-colors duration-300 rounded-xl hover:bg-emerald-50 mt-2"
            >
              ← Back to Details
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eff7f2] via-[#f7fbf8] to-[#e8f2ec] flex items-center justify-center p-4 py-12 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none fixed">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-400/10 blur-[100px] mix-blend-multiply block"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-300/10 blur-[120px] mix-blend-multiply block"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-green-300/10 blur-[80px] mix-blend-multiply block"></div>
      </div>

      <div className="max-w-3xl w-full bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_60px_rgba(20,80,50,0.06)] border border-white relative z-10 transition-all overflow-hidden border-t-[8px] border-t-emerald-500">
        <div className="text-center pt-10 pb-4 px-8">
          <div className="mx-auto mb-6 flex items-center justify-center transform hover:scale-105 transition-all duration-500">
            <img
              src="https://nurserynisarga.in/wp-content/uploads/2021/11/cropped-Nursery_Nisarga_Logo_with_R_150x150-px.webp"
              alt="Nursery Nisarga Admin Logo"
              className="w-auto h-12 sm:h-14 object-contain drop-shadow-sm"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Setup Admin Account</h1>
          <p className="text-emerald-700/70 mt-3 font-semibold bg-emerald-50 py-2 px-6 rounded-full inline-block">
            Join the ecosystem & manage your stores
          </p>
        </div>

        <div className="p-8 sm:p-12 pt-4">
          <form onSubmit={handleSendOTP} className="space-y-10">
            {errors.general && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl shadow-sm font-medium">
                {errors.general}
              </div>
            )}

            <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100/50">
              <h3 className="text-lg font-bold text-emerald-800 mb-6 flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600 shadow-sm"><Person className="h-5 w-5" /></div>
                Personal Identity
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    First Name <span className="text-emerald-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.first_name ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                      }`}
                    placeholder="Enter first name"
                  />
                  {errors.first_name && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.first_name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    Last Name <span className="text-emerald-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.last_name ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                      }`}
                    placeholder="Enter last name"
                  />
                  {errors.last_name && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.last_name}</p>}
                </div>
              </div>
            </div>

            <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100/50">
              <h3 className="text-lg font-bold text-emerald-800 mb-6 flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600 shadow-sm"><Email className="h-5 w-5" /></div>
                Account Security
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    Email Address <span className="text-emerald-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.email ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                      }`}
                    placeholder="Enter official email"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.email}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                      Password <span className="text-emerald-500">*</span>
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.password ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                        }`}
                      placeholder="Minimum 8 characters"
                    />
                    {errors.password && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.password}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                      Confirm Password <span className="text-emerald-500">*</span>
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.confirmPassword ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                        }`}
                      placeholder="Verify your password"
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.confirmPassword}</p>}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100/50">
              <h3 className="text-lg font-bold text-emerald-800 mb-6 flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600 shadow-sm"><Business className="h-5 w-5" /></div>
                Company Details
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    Store / Company Name <span className="text-emerald-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    className={`w-full px-5 py-3.5 border-2 rounded-2xl focus:outline-none focus:bg-white transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] text-slate-800 placeholder-slate-400 ${errors.company_name ? 'border-red-300 bg-red-50/50 focus:border-red-400' : 'border-slate-100 bg-white hover:border-emerald-100 focus:border-emerald-400'
                      }`}
                    placeholder="Enter your store name"
                  />
                  {errors.company_name && <p className="text-red-500 text-sm mt-2 ml-1 font-medium">{errors.company_name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    Phone Contact
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 border-2 border-slate-100 rounded-2xl bg-white focus:outline-none focus:border-emerald-400 hover:border-emerald-100 transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)]"
                    placeholder="Enter work phone"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                    Business Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-5 py-3.5 border-2 border-slate-100 rounded-2xl bg-white focus:outline-none focus:border-emerald-400 hover:border-emerald-100 transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] resize-none"
                    placeholder="Enter your primary location"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white py-4 px-6 rounded-2xl hover:from-emerald-400 hover:to-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-extrabold text-lg shadow-[0_8px_20px_rgba(16,185,129,0.2)] hover:shadow-[0_12px_25px_rgba(16,185,129,0.3)] transform hover:-translate-y-1 active:translate-y-0 focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-t-2 border-white"></div>
                    Drafting Request...
                  </div>
                ) : (
                  'Submit Registration'
                )}
              </button>
            </div>

            <div className="text-center pt-2">
              <p className="text-slate-500 font-medium">
                Already an affiliated admin?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-emerald-600 hover:text-emerald-700 font-bold border-b border-transparent hover:border-emerald-200 transition-colors px-1"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminRegistration;
