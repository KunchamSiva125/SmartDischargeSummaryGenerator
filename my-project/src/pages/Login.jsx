import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { account } from '../lib/appwrite';
import { authApi } from '../utils/api';
import Navbar from '../components/Navbar';
import { Loader2, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { toast } from '../components/ui/Toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Direct RDS Login
            const response = await authApi.login({ email, password });

            // Extract token and user data
            // The backend returns { access_token, token_type, user: { ... } }
            const { access_token, user } = response.data;

            // Store backend token and user info
            // Ensure role is correctly stored; backend sends it in 'user' object
            login({ ...user, role: user.role || 'DOCTOR' }, access_token);

            toast.success('Successfully logged in!');

            // Redirect based on role
            if (user.role === 'DOCTOR' || user.role === 'ADMIN') {
                navigate('/doctor-dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.detail || err.message || 'Invalid email or password';
            setError(errorMessage);
            toast.error(errorMessage);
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
                            <Lock className="text-teal-600" size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Doctor Portal Access</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 mb-8 text-sm font-medium border border-red-100">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                    placeholder="doctor@health.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                                <Link to="/forgot-password" title="Forgot password?" className="text-[10px] font-black text-teal-600 hover:text-teal-700 uppercase tracking-widest transition-colors">Forgot?</Link>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                <input
                                    type="password"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase tracking-widest text-xs"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin h-5 w-5" />
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={16} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-50 text-center space-y-4">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                            New to the platform?{' '}
                            <Link to="/signup" className="text-teal-600 hover:text-teal-700 transition-colors ml-1">
                                Create Account
                            </Link>
                        </p>
                        <Link to="/patient/login" className="block text-[10px] font-black text-cyan-600 opacity-60 hover:opacity-100 uppercase tracking-widest transition-all">
                            Patient Access Portal
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Login;
