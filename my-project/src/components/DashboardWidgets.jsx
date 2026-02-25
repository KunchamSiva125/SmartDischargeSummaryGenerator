import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { MoreHorizontal, ArrowUpRight, ArrowDownRight, Check } from 'lucide-react';

export const VitalCard = ({ title, value, unit, status, icon: Icon, color, data }) => {
    const isNormal = status === 'Normal';

    return (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl ${color.bg} ${color.text}`}>
                    <Icon size={20} />
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div>
                <h3 className="text-gray-500 font-medium text-sm">{title}</h3>
                <div className="flex items-baseline space-x-1 mt-1">
                    <span className="text-2xl font-bold text-gray-900">{value}</span>
                    <span className="text-xs text-gray-400 font-medium">{unit}</span>
                </div>

                <div className="flex items-center justify-between mt-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isNormal ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-600'}`}>
                        {status}
                    </span>

                    <div className="h-8 w-24">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke={isNormal ? '#0d9488' : '#ef4444'}
                                    fill={isNormal ? '#f0fdfa' : '#fef2f2'}
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ReportItem = ({ title, size, status, date, icon: Icon }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl hover:bg-gray-50 transition-colors group">
        <div className="flex items-center space-x-4">
            <div className="p-2 bg-white rounded-lg group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                <Icon size={20} className="text-gray-400 group-hover:text-teal-600" />
            </div>
            <div>
                <h4 className="font-semibold text-gray-800 text-sm">{title}</h4>
                <p className="text-[10px] text-gray-400 font-medium uppercase">{size}</p>
            </div>
        </div>
        <div className="flex items-center space-x-3">
            {status === 'done' && <Check size={18} className="text-teal-500" />}
            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-all">
                <MoreHorizontal size={18} />
            </button>
        </div>
    </div>
);

export const HistoryItem = ({ title, doctor, date, icon: Icon }) => (
    <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors">
        <div className="flex items-center space-x-4">
            <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl">
                <Icon size={20} />
            </div>
            <div>
                <h4 className="font-semibold text-gray-800 text-sm">{title}</h4>
                <p className="text-xs text-gray-400">{doctor}</p>
            </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal size={18} />
        </button>
    </div>
);

export const HealthStatsChart = ({ data }) => (
    <div className="h-[250px] w-full mt-6">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    dy={10}
                />
                <YAxis
                    hide
                />
                <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0ea5e9' }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Line
                    type="monotone"
                    dataKey="carbs"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10b981' }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                />
            </LineChart>
        </ResponsiveContainer>
    </div>
);
