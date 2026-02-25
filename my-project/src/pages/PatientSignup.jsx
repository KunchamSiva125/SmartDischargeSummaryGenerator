import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Loader2, User, Mail, Lock, Phone, Calendar, ClipboardList, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from '../components/ui/Toast';
import { patientApi } from '../utils/api';

const PatientSignup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        dob: '',
        gender: 'MALE',
        service: 'Hypertension (High BP)'
    });

    const services = [
        "Hypertension (High BP)", "Heart Attack", "Stroke", "Migraine",
        "Depression", "Anxiety Disorder", "Diabetes", "Thyroid Disorder",
        "Asthma", "Tuberculosis (TB)", "Pneumonia", "Arthritis",
        "Fracture", "Back Pain (Spine issues)", "Kidney Stones", "Kidney Failure",
        "Urinary Tract Infection (UTI)", "Liver Disease", "Ulcer", "Gallstones",
        "Appendicitis", "Cataract", "Glaucoma", "Ear Infection",
        "Sinusitis", "Acne", "Eczema", "Psoriasis",
        "Pregnancy Care", "PCOS", "Childhood Fever", "Leukemia",
        "Cancer", "Tooth Decay", "Gum Disease"
    ];
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Register via RDS Backend
            await patientApi.signup(formData);

            toast.success('Account created successfully! Please login to access the Patient Portal.');
            navigate('/patient/login');
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.detail || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8faff] flex flex-col font-outfit">
            <Navbar />
            <div className="flex-1 flex items-center justify-center p-4 py-16">
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-teal-500/10 w-full max-w-xl p-10 border border-gray-50">
                    <div className="text-center mb-10">
                        <div className="mx-auto w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mb-6">
                            <ShieldCheck className="text-teal-600" size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Patient Registration</h1>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Create your digital health account</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Basic Account Information */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="h-[1px] flex-1 bg-gray-100" />
                                <h3 className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em] whitespace-nowrap">Account Details</h3>
                                <div className="h-[1px] flex-1 bg-gray-100" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                            placeholder="John Doe"
                                            value={formData.name}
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
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                            placeholder="9876543210"
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                            placeholder="your@health.com"
                                            value={formData.email}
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
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Identity & Demographic Fields */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="h-[1px] flex-1 bg-gray-100" />
                                <h3 className="text-[10px] font-black text-cyan-600 uppercase tracking-[0.2em] whitespace-nowrap">Clinical Info</h3>
                                <div className="h-[1px] flex-1 bg-gray-100" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Date of Birth</label>
                                    <div className="relative group">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                        <input
                                            type="date"
                                            name="dob"
                                            required
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900 appearance-none"
                                            value={formData.dob}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Gender</label>
                                    <div className="relative group">
                                        <ClipboardList className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                        <select
                                            name="gender"
                                            className="w-full pl-12 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900 appearance-none"
                                            value={formData.gender}
                                            onChange={handleChange}
                                        >
                                            <option value="MALE">Male</option>
                                            <option value="FEMALE">Female</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Medical Service / Condition</label>
                                <div className="relative group">
                                    <ClipboardList className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-teal-500 transition-colors" />
                                    <select
                                        name="service"
                                        required
                                        className="w-full pl-12 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 focus:bg-white outline-none transition-all font-medium text-gray-900 appearance-none"
                                        value={formData.service}
                                        onChange={handleChange}
                                    >
                                        {services.map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 uppercase tracking-widest text-xs"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
                                <>
                                    Create Patient Account
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-50 text-center">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                            Already have an account?{' '}
                            <Link to="/patient/login" className="text-teal-600 hover:text-teal-700 transition-colors ml-1">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientSignup;
