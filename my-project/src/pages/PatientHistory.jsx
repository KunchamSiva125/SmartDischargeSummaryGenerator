import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { medicalHistoryApi } from '../utils/api';
import { useAuthStore } from '../store/auth';

const PatientHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        const fetchHistory = async () => {
            if (user?.db_id) {
                try {
                    const res = await medicalHistoryApi.getByPatientId(user.db_id);
                    setHistory(res.data);
                } catch (err) {
                    console.error("Failed to fetch history", err);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchHistory();
    }, [user]);

    if (loading) return <div className="p-8">Loading history...</div>;

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Medical History</h1>

            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                {history.map((item, idx) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-300 group-[.is-active]:bg-teal-500 text-slate-500 group-[.is-active]:text-emerald-50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                            <Activity size={16} />
                        </div>
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <time className="font-caveat font-bold text-teal-600 text-sm mb-1">{new Date(item.treatment_date).toLocaleDateString()}</time>
                            <h3 className="text-lg font-bold text-gray-800">{item.condition}</h3>
                            <p className="text-gray-500 text-sm mt-1">Dr. {item.doctor_name}</p>
                            {item.notes && <p className="text-gray-600 text-sm mt-2 p-2 bg-gray-50 rounded-lg">{item.notes}</p>}
                        </div>
                    </div>
                ))}
                {history.length === 0 && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-400">
                        No medical history available.
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientHistory;
