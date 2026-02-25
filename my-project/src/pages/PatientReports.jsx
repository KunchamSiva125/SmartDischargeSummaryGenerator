import React, { useEffect, useState } from 'react';
import { FileText, Download, Eye } from 'lucide-react';
import { healthReportsApi } from '../utils/api';
import { useAuthStore } from '../store/auth';

const PatientReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        const fetchReports = async () => {
            if (user?.db_id) {
                try {
                    const res = await healthReportsApi.getByPatientId(user.db_id);
                    setReports(res.data);
                } catch (err) {
                    console.error("Failed to fetch reports", err);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchReports();
    }, [user]);

    if (loading) return <div className="p-8">Loading reports...</div>;

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Health Reports</h1>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Report Name</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Date</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Type</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Status</th>
                            <th className="px-6 py-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {reports.length > 0 ? reports.map((report, idx) => (
                            <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-teal-50 p-2 rounded-lg text-teal-600">
                                            <FileText size={18} />
                                        </div>
                                        <span className="font-medium text-gray-900">{report.title}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {new Date(report.upload_date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 uppercase">{report.file_type}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${report.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {report.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors">
                                        <Eye size={18} />
                                    </button>
                                    <button className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors">
                                        <Download size={18} />
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-400">
                                    No reports found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PatientReports;
