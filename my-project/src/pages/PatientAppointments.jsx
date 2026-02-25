import React from 'react';
import { Calendar, Clock, MapPin, User } from 'lucide-react';

const PatientAppointments = () => {
    const appointments = [
        { doctor: 'Dr. Sarah Wilson', type: 'General Checkup', date: '2024-03-20', time: '10:00 AM', location: 'Clinic A, Room 102' },
        { doctor: 'Dr. John Doe', type: 'Cardiology Review', date: '2024-03-25', time: '02:30 PM', location: 'Heart Center, 3rd Floor' },
    ];

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Appointments</h1>

            <div className="grid gap-4">
                {appointments.map((appt, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                                <User size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">{appt.doctor}</h3>
                                <p className="text-sm text-gray-500">{appt.type}</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                                <Calendar size={16} />
                                <span>{appt.date}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Clock size={16} />
                                <span>{appt.time}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <MapPin size={16} />
                                <span>{appt.location}</span>
                            </div>
                        </div>

                        <button className="px-4 py-2 bg-teal-50 text-teal-700 rounded-lg font-medium hover:bg-teal-100 transition-colors">
                            Reschedule
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PatientAppointments;
