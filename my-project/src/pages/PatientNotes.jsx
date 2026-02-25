import React from 'react';
import { UserRound, FilePenLine } from 'lucide-react';

const PatientNotes = () => {
    const notes = [
        { doctor: 'Dr. Emily Chen', date: '2024-02-10', text: 'Patient showing good response to medication. BP is stable. Advised to continue current dosage.' },
        { doctor: 'Dr. Mark Wilson', date: '2024-01-25', text: 'Routine follow-up. Vital signs are within normal limits. Patient reported slight dizziness, recommended hydration.' },
    ];

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Doctor Notes</h1>

            <div className="grid gap-6">
                {notes.map((note, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="bg-indigo-50 p-2.5 rounded-full text-indigo-600">
                                    <UserRound size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">{note.doctor}</h3>
                                    <p className="text-xs text-gray-500">Cardiologist</p>
                                </div>
                            </div>
                            <span className="text-sm font-semibold text-gray-400 bg-gray-50 px-3 py-1 rounded-full">{note.date}</span>
                        </div>

                        <div className="pl-12">
                            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 text-gray-700 italic relative">
                                <FilePenLine size={16} className="absolute top-4 left-4 text-amber-400 opacity-50" />
                                <p className="pl-6">{note.text}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PatientNotes;
