import React from 'react';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Settings as SettingsIcon, Shield, Bell, Globe, Database } from 'lucide-react';
import Button from '../components/ui/Button';

const SettingsList = [
    { title: 'Security', description: 'Two-factor authentication and login history.', icon: Shield },
    { title: 'Notifications', description: 'Configure email and SMS alerts for new summaries.', icon: Bell },
    { title: 'Integrations', description: 'Connect with Hospital Management Systems (HMS).', icon: Globe },
    { title: 'Data Management', description: 'Export your records or clear local cache.', icon: Database },
];

const Settings = () => {
    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                        <p className="text-xs text-gray-500 font-medium tracking-tight">Manage your account preferences and system configuration.</p>
                    </div>
                </header>

                <div className="max-w-4xl space-y-6 pb-8">
                    {SettingsList.map((item, i) => (
                        <Card key={i} className="hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer rounded-3xl border border-gray-100 shadow-sm group">
                            <CardContent className="p-6 flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="p-4 bg-teal-50 rounded-2xl text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors border border-teal-100/50 shadow-sm">
                                        <item.icon size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                                        <p className="text-xs text-gray-400 font-medium">{item.description}</p>
                                    </div>
                                </div>
                                <Button size="md" variant="ghost" className="text-teal-600 font-bold hover:bg-teal-50 rounded-xl px-6">
                                    Configure
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default Settings;
