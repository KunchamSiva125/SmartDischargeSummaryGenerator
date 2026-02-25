import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import Input from '../components/ui/Input';
import { Search, Plus, User, ArrowRight } from 'lucide-react';
import { patientApi } from '../utils/api';
import { Link } from 'react-router-dom';

const Patients = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await patientApi.getAll();
                setPatients(response.data);
            } catch (error) {
                console.error("Failed to fetch patients", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toString().includes(searchTerm)
    );

    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
                        <p className="text-xs text-gray-500 font-medium tracking-tight">View and manage all patient records.</p>
                    </div>
                    <Button variant="primary" className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-100 rounded-xl px-6">
                        <Plus size={18} className="mr-2" />
                        Add Patient
                    </Button>
                </header>

                <Card className="bg-white shadow-sm border border-gray-100 rounded-3xl overflow-hidden">
                    <CardHeader className="px-8 py-6 border-b border-gray-50">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <Input
                                placeholder="Search by name or ID..."
                                className="w-full bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 pl-12 pr-4 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100">
                                    <TableHead className="pl-8 font-semibold text-gray-600 uppercase text-[10px] tracking-widest">ID</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Name</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Contact</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Recent Visit</TableHead>
                                    <TableHead className="text-right pr-8 font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-16">
                                            <div className="flex flex-col items-center">
                                                <div className="w-10 h-10 border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin mb-4" />
                                                <p className="text-sm font-medium text-gray-400">Loading patients...</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredPatients.length > 0 ? (
                                    filteredPatients.map((patient) => (
                                        <TableRow key={patient.id} className="hover:bg-teal-50/30 transition-colors border-b border-gray-50 group">
                                            <TableCell className="pl-8 font-bold text-gray-500 text-xs">
                                                <span className="bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                                                    PID-{String(patient.id).padStart(3, '0')}
                                                </span>
                                            </TableCell>
                                            <TableCell className="font-bold text-gray-800">{patient.name}</TableCell>
                                            <TableCell className="text-gray-500 font-medium">{patient.contact_number}</TableCell>
                                            <TableCell className="text-gray-500 font-medium">{patient.admission_date || '2026-02-19'}</TableCell>
                                            <TableCell className="text-right pr-8">
                                                <Link to={`/doctor/discharge-summary/${patient.id}`}>
                                                    <Button size="sm" variant="ghost" className="text-teal-600 hover:bg-teal-50 font-bold px-4 rounded-xl">
                                                        View Detail <ArrowRight size={14} className="ml-1.5" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-16 text-gray-400 font-medium">No patients found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};

export default Patients;
