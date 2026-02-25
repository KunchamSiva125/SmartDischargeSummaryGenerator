import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { account } from '../lib/appwrite';
import Navbar from '../components/Navbar';
import { Loader2, User, Mail, Lock, Shield, AlertCircle, ArrowRight } from 'lucide-react';
import { ID } from 'appwrite';
import { toast } from '../components/ui/Toast';
import api from '../utils/api'; // Import API utility

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'DOCTOR',
        phone: '',
        dob: '',
        gender: 'MALE',
        specialist: 'Cardiologist'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            // Clear any existing session first to allow clean signup
            try {
                await account.deleteSession('current');
            } catch (e) {
                // Ignore if no session exists
            }

            // Create Appwrite account
            await account.create(
                ID.unique(),
                formData.email,
                formData.password,
                formData.name
            );

            // Log in to set preferences (Appwrite doesn't allow setting prefs without session)
            await account.createEmailPasswordSession(formData.email, formData.password);

            // Update user role and additional fields in preferences
            await account.updatePrefs({
                role: formData.role,
                phone: formData.phone,
                dob: formData.dob,
                gender: formData.gender,
                specialist: formData.role === 'DOCTOR' ? formData.specialist : null
            });

            // Call backend signup to store in RDS
            if (formData.role === 'DOCTOR') {
                try {
                    await api.post('/auth/signup', {
                        name: formData.name,
                        email: formData.email,
                        password: formData.password,
                        phone: formData.phone,
                        specialist: formData.specialist
                    });
                } catch (apiErr) {
                    console.error("Backend signup failed:", apiErr);
                    // Optional: decide if we should fail hard or just log
                }
            }

            toast.success('Account created successfully!');
            navigate('/login');
        } catch (err) {
            console.error(err);
            setError(err.message || 'Registration failed');
            toast.error(err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8faff] flex flex-col font-outfit">
            <Navbar />
            <div className="flex-1 flex items-center justify-center p-4 py-16">
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-teal-500/10 w-full max-w-lg p-10 border border-gray-50">
                    <div className="text-center mb-10">
                        <div className="mx-auto w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mb-6">
                            <User className="text-teal-600" size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Create Account</h1>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Medical Staff Registration</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 mb-8 text-sm font-medium border border-red-100">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                        placeholder="Dr. John Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                        placeholder="doctor@health.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>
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

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Professional Role</label>
                                <div className="relative group">
                                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                    <select
                                        name="role"
                                        className="w-full pl-12 pr-10 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900 appearance-none"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="DOCTOR">Doctor</option>
                                        <option value="ADMIN">Admin</option>
                                        <option value="NURSE">Nurse</option>
                                    </select>
                                </div>
                            </div>

                            {formData.role === 'DOCTOR' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Clinical Specialty</label>
                                    <div className="relative group">
                                        <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                        <select
                                            name="specialist"
                                            className="w-full pl-12 pr-10 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900 appearance-none"
                                            value={formData.specialist}
                                            onChange={handleChange}
                                        >
                                            <option value="Cardiologist">Cardiologist</option>
                                            <option value="Neurologist">Neurologist</option>
                                            <option value="Endocrinologist">Endocrinologist</option>
                                            <option value="Pulmonologist">Pulmonologist</option>
                                            <option value="Orthopedic Doctor">Orthopedic Doctor</option>
                                            <option value="Urologist">Urologist</option>
                                            <option value="Gastroenterologist">Gastroenterologist</option>
                                            <option value="Ophthalmologist">Ophthalmologist</option>
                                            <option value="Dermatologist">Dermatologist</option>
                                            <option value="Oncologist">Oncologist</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase tracking-widest text-xs"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin h-5 w-5" />
                                ) : (
                                    <>
                                        Create Professional Account
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-50 text-center space-y-4">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                            Already have an account?{' '}
                            <Link to="/login" className="text-teal-600 hover:text-teal-700 transition-colors ml-1">
                                Sign In
                            </Link>
                        </p>
                        <div className="bg-teal-50/50 p-6 rounded-3xl border border-teal-100/50">
                            <p className="text-[10px] font-black text-teal-700 uppercase tracking-widest mb-3 opacity-60">Patient Services</p>
                            <Link to="/patient/signup" className="text-teal-600 font-black hover:text-teal-700 transition-colors flex items-center justify-center gap-2 uppercase tracking-widest text-[10px]">
                                Go to Patient Registration <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Signup;
