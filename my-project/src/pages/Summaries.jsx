import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import Button from '../components/ui/Button';
import { FileText, Download, Eye, Search } from 'lucide-react';
import Input from '../components/ui/Input';
import { Link } from 'react-router-dom';

const Summaries = () => {
    const [searchTerm, setSearchTerm] = useState('');

    // Mock data for now
    const mockSummaries = [
        { id: 'SUM-001', patient: 'Alice Johnson', date: '2026-02-10', doctor: 'Dr. Sarah Smith', status: 'Approved' },
        { id: 'SUM-002', patient: 'Bob Wilson', date: '2026-02-11', doctor: 'Dr. Sarah Smith', status: 'Draft' },
        { id: 'SUM-003', patient: 'Charlie Brown', date: '2026-02-12', doctor: 'Dr. Sarah Smith', status: 'Approved' },
    ];

    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                <header className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Discharge Summaries</h1>
                        <p className="text-xs text-gray-500 font-medium tracking-tight">History and status of all generated summaries.</p>
                    </div>
                </header>

                <Card className="bg-white shadow-sm border border-gray-100 rounded-3xl overflow-hidden">
                    <CardHeader className="px-8 py-6 border-b border-gray-50">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <Input
                                placeholder="Search by patient or doctor..."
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
                                    <TableHead className="pl-8 font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Summary ID</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Patient</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Date</TableHead>
                                    <TableHead className="font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Status</TableHead>
                                    <TableHead className="text-right pr-8 font-semibold text-gray-600 uppercase text-[10px] tracking-widest">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockSummaries.map((item) => (
                                    <TableRow key={item.id} className="hover:bg-teal-50/30 transition-colors border-b border-gray-50 group">
                                        <TableCell className="pl-8 font-bold text-gray-500 text-xs">
                                            <span className="bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                                                {item.id}
                                            </span>
                                        </TableCell>
                                        <TableCell className="font-bold text-gray-800">{item.patient}</TableCell>
                                        <TableCell className="text-gray-500 font-medium">{item.date}</TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border
                                                ${item.status === 'Approved'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                                                {item.status}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right pr-8 space-x-2">
                                            <Link to={`/doctor/discharge-summary/${item.id}`}>
                                                <Button size="sm" variant="ghost" className="text-teal-600 hover:bg-teal-50 rounded-xl p-2 transition-all">
                                                    <Eye size={18} />
                                                </Button>
                                            </Link>
                                            <Button size="sm" variant="ghost" className="text-cyan-600 hover:bg-cyan-50 rounded-xl p-2 transition-all">
                                                <Download size={18} />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};

export default Summaries;
