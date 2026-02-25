import React from 'react';
import { TestTube, CalendarCheck } from 'lucide-react';

const PatientTests = () => {
    const tests = [
        { name: 'Complete Blood Count (CBC)', date: '2024-04-15', status: 'Scheduled', doctor: 'Dr. Smith' },
        { name: 'Lipid Profile', date: '2024-04-20', status: 'Pending', doctor: 'Dr. Johnson' },
    ];

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Tests</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tests.map((test, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-full -mr-8 -mt-8 z-0"></div>
                        <div className="relative z-10">
                            <div className="bg-teal-100 w-12 h-12 rounded-xl flex items-center justify-center text-teal-600 mb-4">
                                <TestTube size={24} />
                            </div>
                            <h3 className="font-bold text-lg text-gray-900 mb-1">{test.name}</h3>
                            <p className="text-sm text-gray-500 mb-4">Ordered by {test.doctor}</p>

                            <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                                <CalendarCheck size={16} className="mr-2 text-teal-500" />
                                <span className="font-semibold">{test.date}</span>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                                <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Status</span>
                                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-xs font-bold">{test.status}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PatientTests;
