import React from 'react';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Activity, Users, FileCheck, Clock, TrendingUp } from 'lucide-react';

const Analytics = () => {
    const stats = [
        { label: 'Total Discharges', value: '128', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Summaries Generated', value: '1,042', icon: FileCheck, color: 'text-teal-600', bg: 'bg-teal-100' },
        { label: 'Avg. Time per Summary', value: '45s', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-100' },
        { label: 'Efficiency Gain', value: '+32%', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100' },
    ];

    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                        <p className="text-xs text-gray-500 font-medium tracking-tight">Insights into your clinical workflow and AI performance.</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {stats.map((stat, i) => (
                        <Card key={i} className="rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                            <CardContent className="p-6 flex items-center space-x-4">
                                <div className={`p-4 rounded-2xl ${stat.bg.replace('100', '50')} border ${stat.bg.replace('100', '200')}/30 shadow-sm`}>
                                    <stat.icon size={24} className={stat.color} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-2xl font-black text-gray-900 leading-tight">{stat.value}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
                    <Card className="h-96 flex flex-col items-center justify-center border-dashed border-2 border-teal-100 bg-teal-50/20 rounded-3xl text-teal-300">
                        <Activity size={48} className="mb-4 opacity-40 animate-pulse" />
                        <p className="font-bold text-xs uppercase tracking-widest text-teal-400">Discharge Volume Trends</p>
                    </Card>
                    <Card className="h-96 flex flex-col items-center justify-center border-dashed border-2 border-emerald-100 bg-emerald-50/20 rounded-3xl text-emerald-300">
                        <Activity size={48} className="mb-4 opacity-40 animate-pulse" />
                        <p className="font-bold text-xs uppercase tracking-widest text-emerald-400">AI Accuracy Metrics</p>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default Analytics;
