import React, { useState } from 'react';
import { useAuthStore } from '../store/auth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { User, Camera, Save } from 'lucide-react';
import { toast } from '../components/ui/Toast';

const Profile = () => {
    const { user } = useAuthStore();
    const [formData, setFormData] = useState({
        name: user?.name || 'John Doe',
        email: user?.email || 'john@example.com',
        phone: user?.phone || '+1 234 567 890',
        specialization: user?.specialization || 'Cardiology',
    });

    const handleSave = () => {
        toast.success('Profile updated successfully!');
    };

    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                        <p className="text-xs text-gray-500 font-medium tracking-tight">Manage your professional information and account settings.</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
                    {/* Avatar Section */}
                    <Card className="text-center p-8 h-fit rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
                        <div className="relative inline-block mb-6">
                            <div className="w-40 h-40 bg-gray-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden ring-1 ring-gray-100">
                                <User size={80} className="text-gray-200" />
                            </div>
                            <button className="absolute bottom-2 right-2 bg-teal-600 text-white p-3 rounded-2xl hover:bg-teal-700 shadow-lg transition-transform hover:scale-110">
                                <Camera size={20} />
                            </button>
                        </div>
                        <h2 className="text-xl font-black text-gray-900 tracking-tight">{formData.name}</h2>
                        <span className="mt-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                            {user?.role || 'Doctor'}
                        </span>
                    </Card>

                    {/* Details Form */}
                    <Card className="md:col-span-2 rounded-3xl border border-gray-100 shadow-sm">
                        <CardHeader className="px-8 py-6 border-b border-gray-50">
                            <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                <User size={18} className="text-teal-600" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Full Name"
                                    className="bg-gray-50/50 rounded-xl"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                                <Input
                                    label="Email Address"
                                    className="bg-gray-50/50 rounded-xl"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                                <Input
                                    label="Phone Number"
                                    className="bg-gray-50/50 rounded-xl"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                                <Input
                                    label="Specialization"
                                    className="bg-gray-50/50 rounded-xl"
                                    value={formData.specialization}
                                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                />
                            </div>

                            <div className="pt-6 flex justify-end">
                                <Button
                                    onClick={handleSave}
                                    className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-100 rounded-xl px-10 py-5 font-bold"
                                >
                                    <Save size={18} className="mr-2" />
                                    Save Changes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default Profile;
