import React from 'react';
import { Pill, Clock, AlertCircle } from 'lucide-react';

const MedicationTable = ({ medications }) => {
    return (
        <div className="overflow-hidden rounded-xl border border-gray-100 shadow-sm">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 font-medium">
                    <tr>
                        <th className="px-4 py-3">Medicine</th>
                        <th className="px-4 py-3">Dosage</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Instructions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                    {medications.map((med, index) => (
                        <tr key={index} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3 font-medium text-gray-900 flex items-center gap-2">
                                <Pill size={16} className="text-blue-500" />
                                {med.name}
                            </td>
                            <td className="px-4 py-3 text-gray-600">{med.dosage}</td>
                            <td className="px-4 py-3 text-gray-600 flex items-center gap-1">
                                <Clock size={14} className="text-gray-400" />
                                {med.time}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                                    {med.instructions}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MedicationTable;
