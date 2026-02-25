import React from 'react';
import { CheckCircle, Clock } from 'lucide-react';

const Timeline = ({ events }) => {
    return (
        <div className="space-y-6 border-l-2 border-teal-100 ml-3 pl-6 py-2">
            {events.map((event, index) => (
                <div key={index} className="relative">
                    <div className="absolute -left-[33px] bg-teal-100 h-8 w-8 rounded-full flex items-center justify-center border-4 border-white">
                        {event.status === 'completed' ? (
                            <CheckCircle size={16} className="text-teal-600" />
                        ) : (
                            <Clock size={16} className="text-gray-400" />
                        )}
                    </div>
                    <div>
                        <span className="text-xs font-semibold text-teal-600 uppercase tracking-wide">{event.date}</span>
                        <h4 className="text-lg font-bold text-gray-800">{event.title}</h4>
                        <p className="text-gray-600 mt-1">{event.description}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Timeline;
