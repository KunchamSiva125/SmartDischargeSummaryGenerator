import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Mail, Lock, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from '../components/ui/Toast';
import { patientApi } from '../utils/api';
import { useAuthStore } from '../store/auth';
import Navbar from '../components/Navbar';

const PatientLogin = () => {
    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const loginStore = useAuthStore((state) => state.login);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Login via RDS Backend
            const response = await patientApi.login(formData);
            const { access_token, user } = response.data;

            loginStore(user, access_token);
            toast.success(`Welcome back, ${user.name}!`);
            navigate('/patient/dashboard');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.detail || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8faff] flex flex-col font-outfit">
            <Navbar />
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-teal-500/10 w-full max-w-md p-10 border border-gray-50">
                    <div className="text-center mb-10">
                        <div className="mx-auto w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mb-6">
                            <ShieldCheck className="text-teal-600" size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Patient Portal</h1>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Secure Health Access</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email or Name</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                <input
                                    type="text"
                                    name="email"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                    placeholder="your@health.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                <input
                                    type="tel"
                                    name="phone"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                    placeholder="9876543210"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-1 disabled:opacity-70 flex justify-center items-center gap-2 uppercase tracking-widest text-xs"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
                                <>
                                    Login to Portal <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-50 text-center space-y-4">
                        <Link to="/signup" className="block text-xs text-teal-600 font-bold hover:text-teal-700 transition-colors uppercase tracking-widest">
                            New patient? Create Account
                        </Link>
                        <Link to="/login" className="block text-[10px] font-black text-gray-400 hover:text-teal-600 transition-all uppercase tracking-[0.2em]">
                            Health Professional Access
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientLogin;
