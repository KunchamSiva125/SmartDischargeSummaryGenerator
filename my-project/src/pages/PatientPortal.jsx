import React from 'react';
import Navbar from '../components/Navbar';
import Timeline from '../components/Timeline';
import MedicationTable from '../components/MedicationTable';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Download, Share2 } from 'lucide-react';

const PatientPortal = () => {
    // Mock Data
    const timelineEvents = [
        { date: '10 Feb 2026', title: 'Discharge Summary Generated', description: 'Dr. Smith finalized the summary. Ready for download.' },
        { date: '08 Feb 2026', title: 'MRI Scan Completed', description: 'Results are normal. Follow up in 6 months.' },
        { date: '05 Feb 2026', title: 'Admitted for Observation', description: 'Admitted due to severe migraine and dehydration.' },
    ];

    const medications = [
        { name: 'Paracetamol', dosage: '500mg', time: 'Morning/Night', instructions: 'After Food' },
        { name: 'Pantoprazole', dosage: '40mg', time: 'Morning', instructions: 'Before Food' },
        { name: 'Vitamin C', dosage: '1000mg', time: 'Afternoon', instructions: 'With Food' },
    ];

    return (
        <div className="bg-gray-50 min-h-screen pb-12">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 pt-8">
                <header className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
                        <p className="text-gray-500">Welcome back, John Doe</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Summary Action Card */}
                        <Card className="bg-gradient-to-r from-blue-600 to-teal-500 text-white border-none shadow-lg">
                            <CardContent className="flex justify-between items-center p-6">
                                <div>
                                    <h3 className="text-xl font-bold mb-1">Your Discharge Summary is Ready</h3>
                                    <p className="text-blue-100 text-sm">Generated on 10 Feb 2026</p>
                                </div>
                                <div className="flex space-x-2">
                                    <Button variant="secondary" size="sm" className="text-blue-600">
                                        <Download size={18} className="mr-2" />
                                        PDF
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                                        <Share2 size={18} />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Health Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Health Journey</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Timeline events={timelineEvents} />
                            </CardContent>
                        </Card>

                        {/* Medications */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Current Medications</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <MedicationTable medications={medications} />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar / Right Column */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Upcoming Appointments</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="p-3 bg-blue-50 rounded-md border border-blue-100 mb-2">
                                    <p className="font-semibold text-blue-900">Dr. Sarah Smith</p>
                                    <p className="text-sm text-blue-700">Cardiologist • 15 Feb, 10:00 AM</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientPortal;
