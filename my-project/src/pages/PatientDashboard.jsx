// PatientDashboard - v2 (force recompile)
import React, { useState, useEffect } from 'react';
import {
    Bell,
    ChevronDown,
    User,
    Activity,
    Heart,
    Droplets,
    Thermometer,
    FileText,
    Dna,
    Stethoscope,
    Plus,
    Calendar,
    ChevronRight,
    ArrowUpRight,
    ArrowDownRight,
    Loader2
} from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { patientApi, vitalsApi, medicalHistoryApi, healthReportsApi } from '../utils/api';
import { VitalCard, HealthStatsChart } from '../components/DashboardWidgets';
import UserMenu from '../components/UserMenu';

const PatientDashboard = () => {
    const user = useAuthStore((state) => state.user);
    const [patientData, setPatientData] = useState(null);
    const [vitals, setVitals] = useState([]);
    const [medicalHistory, setMedicalHistory] = useState([]);
    const [healthReports, setHealthReports] = useState([]);
    const [summaryUrl, setSummaryUrl] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            const userPhone = user?.phone || user?.contact_number;
            if (!user) {
                setLoading(false);
                return;
            }
            try {
                // Fetch patient basic data
                const phone = user?.phone || user?.contact_number;
                const patientResponse = await patientApi.getByMobile(phone);
                const patient = patientResponse.data;
                setPatientData(patient);

                if (!patient || !patient.id) {
                    console.warn("Patient profile found but has no ID");
                    return;
                }

                // Fetch vitals, medical history, and health reports using patient DB ID (which is 'id' in the /me response)
                const [vitalsRes, historyRes, reportsRes] = await Promise.all([
                    vitalsApi.getByPatientId(patient.id).catch(() => ({ data: [] })),
                    medicalHistoryApi.getByPatientId(patient.id).catch(() => ({ data: [] })),
                    healthReportsApi.getByPatientId(patient.id).catch(() => ({ data: [] }))
                ]);

                setVitals(vitalsRes.data);
                setMedicalHistory(historyRes.data);
                setHealthReports(reportsRes.data);

                // Fetch latest summary if available
                if (patient.latest_summary_s3_key) {
                    try {
                        const summaryRes = await patientApi.getLatestSummary(patient.id);
                        setSummaryUrl(summaryRes.data.download_url);
                    } catch (err) {
                        console.error("Failed to fetch summary URL", err);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch patient data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="animate-spin text-teal-600" size={32} />
            </div>
        );
    }

    // Transform vitals data for display
    const latestVital = vitals[0] || {};
    const vitalSigns = [
        {
            title: 'Blood Sugar',
            value: latestVital.blood_sugar || '--',
            unit: 'mg / dL',
            status: latestVital.blood_sugar && latestVital.blood_sugar < 100 ? 'Normal' : 'High',
            icon: Droplets,
            color: { bg: 'bg-orange-50', text: 'text-orange-500' },
            data: vitals.slice(0, 5).reverse().map(v => ({ value: v.blood_sugar || 0 }))
        },
        {
            title: 'Heart rate',
            value: latestVital.heart_rate || '--',
            unit: 'BPM',
            status: latestVital.heart_rate && latestVital.heart_rate >= 60 && latestVital.heart_rate <= 100 ? 'Normal' : 'Abnormal',
            icon: Heart,
            color: { bg: 'bg-rose-50', text: 'text-rose-500' },
            data: vitals.slice(0, 5).reverse().map(v => ({ value: v.heart_rate || 0 }))
        },
        {
            title: 'Blood Pressure',
            value: latestVital.blood_pressure_systolic || '--',
            unit: `/ ${latestVital.blood_pressure_diastolic || '--'} mmhg`,
            status: latestVital.blood_pressure_systolic && latestVital.blood_pressure_systolic < 120 ? 'Normal' : 'High',
            icon: Droplets,
            color: { bg: 'bg-cyan-50', text: 'text-cyan-500' },
            data: vitals.slice(0, 5).reverse().map(v => ({ value: v.blood_pressure_systolic || 0 }))
        },
        {
            title: 'Hemoglobin',
            value: latestVital.hemoglobin || '--',
            unit: 'g / dl',
            status: latestVital.hemoglobin && latestVital.hemoglobin >= 12 ? 'Normal' : 'Low',
            icon: Activity,
            color: { bg: 'bg-red-50', text: 'text-red-500' },
            data: vitals.slice(0, 5).reverse().map(v => ({ value: v.hemoglobin || 0 }))
        },
    ];

    // Transform medical history
    const medicalHistoryItems = medicalHistory.slice(0, 4).map(item => ({
        title: item.condition,
        doctor: item.doctor_name,
        date: new Date(item.treatment_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        icon: item.condition.toLowerCase().includes('surgery') ? Stethoscope : Activity
    }));

    // Transform health reports
    const healthReportItems = healthReports.slice(0, 4).map(report => ({
        title: report.title,
        size: report.file_size,
        status: report.status === 'COMPLETED' ? 'done' : 'pending',
        icon: FileText
    }));

    // Mock data for upcoming tests and stats (can be replaced with real data later)
    const upcomingTests = [
        { title: 'ECG Test', frequency: 'Every Month', date: '20/04/24', icon: Activity, color: 'text-teal-500 bg-teal-50' },
        { title: 'Blood Test', frequency: 'Every Month', date: '20/04/24', icon: Droplets, color: 'text-rose-500 bg-rose-50' },
    ];

    const healthStatsData = vitals.slice(0, 7).reverse().map((v, idx) => ({
        name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx] || `Day ${idx + 1}`,
        calories: v.blood_sugar || 0,
        carbs: v.heart_rate || 0
    }));

    return (
        <div className="flex flex-col h-full font-outfit">
            {/* Top Header */}
            <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">
                <div className="flex items-center flex-1 max-w-xl">
                    <h1 className="text-2xl font-bold text-gray-900">Health Overview</h1>
                </div>

                <div className="flex items-center space-x-6">
                    <button className="relative p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all">
                        <Bell size={22} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border-2 border-white"></span>
                    </button>

                    <UserMenu user={user} userType="PATIENT" />
                </div>
            </header>

            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                {/* Top Row: Profile & Vitals */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Profile Card */}
                    <div className="col-span-12 lg:col-span-3 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center flex flex-col items-center">
                        <div className="relative mb-4">
                            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-teal-100 to-emerald-100 flex items-center justify-center ring-4 ring-teal-50 shadow-xl">
                                <User size={48} className="text-teal-600" />
                            </div>
                            <div className="absolute -bottom-2 right-0 bg-teal-500 text-white p-1.5 rounded-xl shadow-lg border-2 border-white">
                                <User size={14} />
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">{patientData?.name || "Patient"}</h2>
                        <p className="text-xs font-semibold text-gray-400 mt-0.5">{patientData?.age || '--'} year | {patientData?.gender?.toLowerCase() || 'N/A'}</p>

                        <div className="w-full mt-6 space-y-3 pt-6 border-t border-gray-50">
                            <div className="flex justify-between text-xs">
                                <span className="text-gray-400 font-medium">Contact:</span>
                                <span className="text-gray-900 font-bold">{patientData?.contact_number || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-gray-400 font-medium">Ward:</span>
                                <span className="text-gray-900 font-bold">{patientData?.ward || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-gray-400 font-medium">Status:</span>
                                <span className="text-gray-900 font-bold">{patientData?.status || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between text-xs items-center">
                                <span className="text-gray-400 font-medium">Patient ID:</span>
                                <span className="text-blue-500 bg-blue-50 px-2 py-0.5 rounded-lg font-bold">{patientData?.patient_id_label || patientData?.id || "N/A"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Vital Signs Grid */}
                    <div className="col-span-12 lg:col-span-9">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center">
                                Vital Sign's
                                <span className="ml-3 text-xs font-semibold bg-gray-100 text-gray-400 px-2 py-1 rounded-lg">Real-time</span>
                            </h3>
                            <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm leading-none cursor-pointer hover:bg-gray-50">
                                <span className="text-xs font-bold text-gray-500">Latest Reading</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                            {vitalSigns.map((vital, idx) => (
                                <VitalCard key={idx} {...vital} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Middle Row: Reports, History, Tests */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Patient Summaries Section */}
                    <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center">
                                <FileText className="mr-2 text-teal-600" size={24} />
                                Your Discharge Summaries
                            </h3>
                            <button className="text-teal-600 text-xs font-bold hover:underline">Refresh List</button>
                        </div>
                        <div className="space-y-4">
                            {summaryUrl ? (
                                <div className="flex items-center justify-between p-5 bg-teal-50/30 rounded-2xl border border-teal-100 group hover:border-teal-300 transition-all">
                                    <div className="flex items-center space-x-4">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-teal-600">
                                            <FileText size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 uppercase">Latest Hospital Discharge Summary</h4>
                                            <p className="text-xs text-gray-500 font-medium">Auto-generated after your last admission</p>
                                        </div>
                                    </div>
                                    <a
                                        href={summaryUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-teal-100 hover:bg-teal-700 hover:-translate-y-0.5 transition-all"
                                    >
                                        Download PDF
                                        <ArrowDownRight size={14} className="ml-2" />
                                    </a>
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FileText size={32} className="text-gray-300" />
                                    </div>
                                    <p className="text-gray-400 font-medium">No summaries available yet</p>
                                    <p className="text-[10px] text-gray-300">Summaries appear here after doctor approval</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Upcoming Test */}
                    <div className="col-span-12 lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Upcoming Test</h3>
                            <button className="text-teal-600 text-xs font-bold hover:underline">View All</button>
                        </div>
                        <div className="space-y-4">
                            {upcomingTests.map((test, idx) => (
                                <div key={idx} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center space-x-4">
                                        <div className={`p-2.5 rounded-xl ${test.color}`}>
                                            <test.icon size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-sm group-hover:text-teal-600 transition-colors uppercase">{test.title}</h4>
                                            <p className="text-[10px] text-gray-400 font-semibold">{test.frequency}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900 text-sm">{test.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Row: Stats & Doctors & Calendar */}
                <div className="grid grid-cols-12 gap-8 pb-8">
                    {/* Statistics */}
                    <div className="col-span-12 lg:col-span-8 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Health Statistics</h3>
                            <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm leading-none cursor-pointer hover:bg-gray-50">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-tight">Last 7 Days</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </div>
                        </div>

                        <div className="flex items-center space-x-8 mb-4">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full bg-orange-500 shadow-sm shadow-orange-100"></div>
                                <span className="text-xs font-bold text-gray-500">Blood Sugar</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-100"></div>
                                <span className="text-xs font-bold text-gray-500">Heart Rate</span>
                            </div>
                        </div>

                        {healthStatsData.length > 0 ? (
                            <HealthStatsChart data={healthStatsData} />
                        ) : (
                            <p className="text-gray-400 text-sm text-center py-8">No vital statistics available</p>
                        )}
                    </div>

                    {/* Doctors & Summary Promo */}
                    <div className="col-span-12 lg:col-span-4 space-y-8">
                        {/* Summary Promo Card */}
                        <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-3xl p-6 text-white relative overflow-hidden group shadow-xl shadow-teal-100">
                            <div className="absolute top-0 right-0 -mr-6 -mt-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
                                <FileText size={140} />
                            </div>
                            <h4 className="text-xl font-bold mb-2 relative z-10">{summaryUrl ? "Discharge Summary" : "Smart Summary"}</h4>
                            <p className="text-xs opacity-90 mb-6 relative z-10 text-teal-50 leading-relaxed font-medium">
                                {summaryUrl
                                    ? "Your latest discharge summary is ready for download."
                                    : "Your AI-powered health summary is ready for review."}
                            </p>

                            {summaryUrl ? (
                                <a
                                    href={summaryUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-white text-teal-700 font-bold py-3 px-4 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center relative z-10"
                                >
                                    Download PDF <ArrowDownRight size={16} className="ml-2" />
                                </a>
                            ) : (
                                <button className="w-full bg-white text-teal-700 font-bold py-3 px-4 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center relative z-10">
                                    Get Smart Insight <ArrowUpRight size={16} className="ml-2" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PatientDashboard;
