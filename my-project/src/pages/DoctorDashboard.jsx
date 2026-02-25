import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import Input from '../components/ui/Input';
import { Link } from 'react-router-dom';
import { Search, Plus, FileText, User, Activity, ArrowRight, Eye, Loader2, Bell, ChevronDown } from 'lucide-react';
import { patientApi } from '../utils/api';
import { toast } from '../components/ui/Toast';
import UserMenu from '../components/UserMenu';
import { useAuthStore } from '../store/auth';

const AdmissionModal = ({ isOpen, onClose, onAdd }) => {
    const [formData, setFormData] = useState({
        name: '',
        age: '',
        gender: 'MALE',
        contact_number: '',
        ward: '',
        diagnosis: ''
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await patientApi.create({
                ...formData,
                age: parseInt(formData.age)
            });
            toast.success('Patient admitted successfully!');
            onAdd();
            onClose();
            setFormData({ name: '', age: '', gender: 'MALE', contact_number: '', ward: '', diagnosis: '' });
        } catch (error) {
            console.error("Failed to admit patient", error);
            const message = error.response?.data?.detail || 'Failed to admit patient. Please check your connection.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <Card className="w-full max-w-lg bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 rounded-[2rem]">
                <CardHeader className="bg-gray-50 border-b p-6">
                    <CardTitle className="text-xl font-bold flex items-center gap-2">
                        <Plus className="text-teal-600" size={20} />
                        Admit New Patient
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <Input
                                    required
                                    placeholder="Patient Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Age</label>
                                <Input
                                    required
                                    type="number"
                                    placeholder="Age"
                                    value={formData.age}
                                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Gender</label>
                                <select
                                    className="w-full h-10 px-3 py-2 bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                >
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Contact Number</label>
                                <Input
                                    required
                                    placeholder="9876543210"
                                    value={formData.contact_number}
                                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Ward / Room</label>
                            <Input
                                placeholder="e.g. Ward A - Room 204"
                                value={formData.ward}
                                onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Preliminary Diagnosis</label>
                            <Input
                                placeholder="Primary complaint or diagnosis"
                                value={formData.diagnosis}
                                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancel
                            </Button>
                            <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-100 px-6 rounded-xl" disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Admit Patient
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

const DoctorDashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useAuthStore((state) => state.user);

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const response = await patientApi.getAll();
            setPatients(response.data);
        } catch (error) {
            console.error("Failed to fetch patients", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    // Filter patients
    const filteredPatients = patients.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(p.id).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full font-outfit">
            {/* Header */}
            <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">
                <div className="flex items-center flex-1 max-w-xl">
                    <div className="relative w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search active patients..."
                            className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 pl-12 pr-4 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex items-center space-x-6">
                    <button className="relative p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all">
                        <Bell size={22} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border-2 border-white"></span>
                    </button>

                    <UserMenu user={user} userType="DOCTOR" />
                </div>
            </header>

            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Patient Overview</h1>
                        <p className="text-gray-500 mt-1">Manage admissions and discharge summaries.</p>
                    </div>
                    <Button
                        variant="primary"
                        size="md"
                        className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-100 rounded-xl px-6"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <Plus size={18} className="mr-2" />
                        Admit New Patient
                    </Button>
                </div>

                <AdmissionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onAdd={fetchPatients}
                />

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4">
                        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50 shadow-sm">
                            <Activity className="h-6 w-6 text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Ready for Discharge</p>
                            <h3 className="text-2xl font-bold text-gray-900">{patients.filter(p => p.status === 'Ready for Discharge').length}</h3>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4">
                        <div className="p-4 bg-orange-50 rounded-2xl">
                            <FileText className="h-6 w-6 text-orange-500" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Drafts in Progress</p>
                            <h3 className="text-2xl font-bold text-gray-900">{patients.filter(p => p.status === 'Drafting Summary').length}</h3>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4 hover:shadow-md transition-all">
                        <div className="p-4 bg-cyan-50 rounded-2xl border border-cyan-100/50 shadow-sm">
                            <User className="h-6 w-6 text-cyan-500" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Active</p>
                            <h3 className="text-2xl font-bold text-gray-900">{patients.length}</h3>
                        </div>
                    </div>
                </div>

                {/* Patient Table */}
                <div className="bg-white shadow-sm border border-gray-100 rounded-3xl overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-50">
                        <h3 className="text-lg font-bold text-gray-900">Recent Admitted Patients</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100">
                                    <TableHead className="pl-8 font-semibold text-gray-600">Patient ID</TableHead>
                                    <TableHead className="font-semibold text-gray-600">Name</TableHead>
                                    <TableHead className="font-semibold text-gray-600">Ward</TableHead>
                                    <TableHead className="font-semibold text-gray-600">Diagnosis</TableHead>
                                    <TableHead className="font-semibold text-gray-600">Status</TableHead>
                                    <TableHead className="text-right pr-8 font-semibold text-gray-600">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-32 text-center">
                                            <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-2" />
                                            <p className="text-gray-500 font-medium">Loading patients...</p>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredPatients.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="p-4 bg-gray-50 rounded-full text-gray-400">
                                                    <User size={48} />
                                                </div>
                                                <p className="text-lg font-bold text-gray-700">No active patients found</p>
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    className="bg-teal-600 hover:bg-teal-700 text-white mt-2"
                                                    onClick={() => setIsModalOpen(true)}
                                                >
                                                    <Plus size={16} className="mr-2" />
                                                    Admit First Patient
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredPatients.map((patient) => (
                                        <TableRow key={patient.id} className="hover:bg-teal-50/30 transition-colors border-b border-gray-50 group">
                                            <TableCell className="pl-8 font-medium text-gray-900">{patient.patient_id_label || `P-${patient.id}`}</TableCell>
                                            <TableCell className="font-bold text-gray-800">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold text-xs">
                                                        {patient.name.charAt(0)}
                                                    </div>
                                                    <span>{patient.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-gray-600">{patient.ward || 'General'}</TableCell>
                                            <TableCell className="text-gray-600 truncate max-w-[150px]">{patient.diagnosis || 'Under Evaluation'}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border
                                                    ${patient.status === 'Ready for Discharge' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                        patient.status === 'Drafting Summary' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                                            'bg-teal-50 text-teal-700 border-teal-200'}`}>
                                                    {patient.status || 'Active Care'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right pr-8">
                                                <Link to={`/doctor/discharge-summary/${patient.id}`}>
                                                    <Button size="sm" className="bg-white text-teal-600 border border-teal-200 hover:bg-teal-600 hover:text-white transition-all font-bold px-4 shadow-sm group-hover:shadow-md rounded-xl">
                                                        View Summary <ArrowRight size={14} className="ml-1.5" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;
