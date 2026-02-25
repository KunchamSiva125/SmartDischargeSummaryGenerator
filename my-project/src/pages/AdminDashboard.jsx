import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    ClipboardList,
    FileText,
    ArrowUpRight,
    TrendingUp,
    Shield,
    Activity,
    ArrowRight
} from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { adminApi } from '../utils/api';
import { toast } from '../components/ui/Toast';

const StatCard = ({ icon: Icon, label, value, trend, color, loading }) => (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon size={24} className="text-white" />
            </div>
            {trend && !loading && (
                <div className="flex items-center space-x-1 text-green-500 bg-green-50 px-2 py-1 rounded-full text-xs font-bold">
                    <TrendingUp size={12} />
                    <span>+{trend}%</span>
                </div>
            )}
        </div>
        <h3 className="text-gray-500 text-sm font-medium">{label}</h3>
        <div className="flex items-baseline space-x-2 mt-1">
            {loading ? (
                <div className="h-8 w-20 bg-gray-100 animate-pulse rounded" />
            ) : (
                <span className="text-2xl font-bold text-gray-900">{value}</span>
            )}
        </div>
    </div>
);

const AdminDashboard = () => {
    const user = useAuthStore((state) => state.user);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalDoctors: 0,
        totalPatients: 0,
        totalSummaries: 0,
        activeLogs: 0
    });
    const [logs, setLogs] = useState([]);
    const [recentSummaries, setRecentSummaries] = useState([]);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                const [docsRes, patientsRes, summariesRes, logsRes] = await Promise.all([
                    adminApi.getDoctors(),
                    adminApi.getPatients(),
                    adminApi.getSummaries(),
                    adminApi.getLogs()
                ]);

                setStats({
                    totalDoctors: docsRes.data.length,
                    totalPatients: patientsRes.data.length,
                    totalSummaries: summariesRes.data.length,
                    activeLogs: logsRes.data.length
                });

                setLogs(logsRes.data);
                setRecentSummaries(summariesRes.data.slice(0, 5));
            } catch (err) {
                console.error("Failed to fetch admin stats:", err);
                toast.error("Failed to refresh dashboard statistics");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const handleViewSummary = async (summaryId) => {
        try {
            const res = await adminApi.getSummaryUrl(summaryId);
            if (res.data?.url) {
                window.open(res.data.url, '_blank');
            }
        } catch (err) {
            toast.error("Failed to load summary document");
        }
    };

    const formatTime = (ts) => {
        if (!ts) return '';
        const date = new Date(ts);
        const diff = Date.now() - date.getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="p-8 space-y-8">
            <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">System Overview</h1>
                    <p className="text-xs text-gray-500 font-medium tracking-tight">Welcome back, {user?.name}</p>
                </div>
                <div className="flex space-x-3">
                    <a
                        href="https://cloudwatch.amazonaws.com/dashboard.html?dashboard=SmartDischargeDashboard&context=eyJSIjoidXMtZWFzdC0xIiwiRCI6ImN3LWRiLTgwMDMwODExNDg4MCIsIlUiOiJ1cy1lYXN0LTFfZE9yMzZ1ZEVDIiwiQyI6IjVma2hnb205NjdqcDIxNjllc3NxNTl1NTFzIiwiSSI6InVzLWVhc3QtMTpkYTRiZjFjMS0yYjRhLTRiZGItODdkNi1hMzgxMjgzNTAxMTgiLCJNIjoiUHVibGljIn0="
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white px-4 py-2 border border-gray-200 rounded-xl text-gray-600 font-bold text-xs hover:bg-emerald-50 hover:text-emerald-600 transition-all flex items-center space-x-2 shadow-sm"
                    >
                        <Activity size={16} />
                        <span>CloudWatch Metrics</span>
                    </a>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={Shield}
                    label="Registered Doctors"
                    value={stats.totalDoctors}
                    trend="5"
                    color="bg-emerald-600 shadow-lg shadow-emerald-100"
                    loading={loading}
                />
                <StatCard
                    icon={Users}
                    label="Total Patients"
                    value={stats.totalPatients}
                    trend="12"
                    color="bg-teal-600 shadow-lg shadow-teal-100"
                    loading={loading}
                />
                <StatCard
                    icon={FileText}
                    label="Generated Summaries"
                    value={stats.totalSummaries}
                    trend="18"
                    color="bg-cyan-600 shadow-lg shadow-cyan-100"
                    loading={loading}
                />
                <StatCard
                    icon={Activity}
                    label="System Events"
                    value={stats.activeLogs}
                    color="bg-rose-600 shadow-lg shadow-rose-100"
                    loading={loading}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900">Recent Summaries</h2>
                        <Link to="/admin/summaries" className="text-emerald-600 text-xs font-bold hover:underline">View All</Link>
                    </div>
                    <div className="space-y-4">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-xl" />
                            ))
                        ) : recentSummaries.length > 0 ? (
                            recentSummaries.map((summary, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-emerald-50 rounded-lg">
                                            <FileText size={18} className="text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{summary.patient}</p>
                                            <p className="text-xs text-gray-500">{summary.date}</p>
                                        </div>
                                    </div>
                                    {summary.has_file && (
                                        <button
                                            onClick={() => handleViewSummary(summary.id)}
                                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wider"
                                        >
                                            View Summary
                                        </button>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-8 text-gray-400">No summaries found</p>
                        )}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900">Live System Events</h2>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full animate-pulse border border-emerald-100">Live</span>
                    </div>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                        {loading ? (
                            Array(4).fill(0).map((_, i) => (
                                <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-xl" />
                            ))
                        ) : logs.length > 0 ? (
                            logs.map((log, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center space-x-3 overflow-hidden">
                                        <div className={`w-2 h-2 rounded-full shrink-0 ${log.event_id === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                                        <div className="truncate">
                                            <p className="text-sm font-bold text-gray-900 truncate">{log.message}</p>
                                            <p className="text-xs text-gray-500">ID: {log.event_id?.slice(-8) || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400 font-medium shrink-0 ml-4">{formatTime(log.timestamp)}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-8 text-gray-400">No recent events found</p>
                        )}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-gray-900">Admin Shortcuts</h2>
                            <Shield className="text-emerald-100" size={24} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Link to="/admin/doctors" className="flex flex-col items-center justify-center p-6 bg-emerald-50 rounded-2xl border border-emerald-100 group hover:bg-emerald-600 transition-all shadow-sm">
                                <Users className="text-emerald-600 group-hover:text-white mb-2" size={32} />
                                <span className="text-xs font-bold text-emerald-900 group-hover:text-white uppercase tracking-wider">Doctors</span>
                            </Link>
                            <Link to="/admin/patients" className="flex flex-col items-center justify-center p-6 bg-cyan-50 rounded-2xl border border-cyan-100 group hover:bg-cyan-600 transition-all shadow-sm">
                                <ClipboardList className="text-cyan-600 group-hover:text-white mb-2" size={32} />
                                <span className="text-xs font-bold text-cyan-900 group-hover:text-white uppercase tracking-wider">Patients</span>
                            </Link>
                        </div>
                    </div>

                    <div className="mt-8 p-4 bg-gray-900 rounded-3xl border border-gray-800 shadow-xl">
                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2 opacity-80">CloudWatch Status</p>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50" />
                            <p className="text-xs text-white font-bold opacity-90 tracking-tight">Log Group: /smart-discharge/app</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
