import React, { useState, useEffect } from 'react';
import {
    Users,
    User,
    FileText,
    CheckCircle,
    Clock,
    Search,
    Filter
} from 'lucide-react';
import { adminApi } from '../utils/api';
import { toast } from '../components/ui/Toast';

const AdminLists = ({ type }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            let res;
            if (type === 'doctors') res = await adminApi.getDoctors();
            else if (type === 'patients') res = await adminApi.getPatients();
            else if (type === 'summaries') res = await adminApi.getSummaries();

            setData(res?.data || []);
        } catch (err) {
            console.error(`Failed to fetch ${type}:`, err);
            toast.error(`Failed to load ${type} records`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [type]);

    const handleAction = async (item) => {
        if (type === 'summaries' && item.has_file) {
            try {
                const res = await adminApi.getSummaryUrl(item.id);
                if (res.data?.url) {
                    window.open(res.data.url, '_blank');
                }
            } catch (err) {
                toast.error("Failed to retrieve summary document");
            }
        } else {
            toast.info("Viewing details for this record...");
        }
    };

    const title = type === 'doctors' ? 'Registered Doctors' :
        type === 'patients' ? 'Patient Records' : 'Discharge Summaries';
    const Icon = type === 'doctors' ? User :
        type === 'patients' ? Users : FileText;

    return (
        <div className="p-8 space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-purple-600 rounded-xl">
                        <Icon size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                        <p className="text-sm text-gray-500 font-medium">Manage and audit system {type}</p>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder={`Search ${type}...`}
                            className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                        <Filter size={18} />
                    </button>
                </div>
            </header>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                {type === 'doctors' && (
                                    <>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Doctor Name</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Specialization</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </>
                                )}
                                {type === 'patients' && (
                                    <>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Admission</th>
                                    </>
                                )}
                                {type === 'summaries' && (
                                    <>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Doctor</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Approval</th>
                                    </>
                                )}
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400 font-medium">Loading {type}...</td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400 font-medium">No results found</td>
                                </tr>
                            ) : data.map((item, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                    {type === 'doctors' && (
                                        <>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-900">{item.name}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.email}</td>
                                            <td className="px-6 py-4 text-sm text-gray-900">{item.specialization}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </>
                                    )}
                                    {type === 'patients' && (
                                        <>
                                            <td className="px-6 py-4 font-bold text-gray-900">{item.name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500 font-mono">{item.id_label}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'ADMITTED' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.admission}</td>
                                        </>
                                    )}
                                    {type === 'summaries' && (
                                        <>
                                            <td className="px-6 py-4 font-bold text-gray-900">{item.patient}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.doctor}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.date}</td>
                                            <td className="px-6 py-4">
                                                {item.approved ? (
                                                    <CheckCircle className="text-green-500" size={18} />
                                                ) : (
                                                    <Clock className="text-orange-400" size={18} />
                                                )}
                                            </td>
                                        </>
                                    )}
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => handleAction(item)}
                                            className="text-purple-600 font-bold text-sm hover:underline"
                                        >
                                            {type === 'summaries' ? 'View Summary' : 'Details'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminLists;
