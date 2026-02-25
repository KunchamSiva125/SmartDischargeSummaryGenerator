import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import RichTextEditor from '../components/RichTextEditor';
import { Sparkles, Save, ArrowLeft, Loader2, FileText, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from '../components/ui/Toast';

const DataEntry = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('doctor');
    const [isGenerating, setIsGenerating] = useState(false);

    // State for form inputs
    const [formData, setFormData] = useState({
        diagnosis: '',
        vitals: '',
        labResults: '',
    });

    // State for summaries
    const [summaries, setSummaries] = useState({
        doctor: '',
        patient: ''
    });

    const handleGenerate = async () => {
        setIsGenerating(true);
        // Mock API call
        setTimeout(() => {
            setSummaries({
                doctor: `<h2>Discharge Summary for Patient ${id}</h2><p><strong>Diagnosis:</strong> ${formData.diagnosis}</p><p><strong>Vitals:</strong> ${formData.vitals}</p><p>Patient is stable and ready for discharge. Follow standard post-op care.</p>`,
                patient: `<h2>Your Care Summary</h2><p>You were treated for <strong>${formData.diagnosis}</strong>. Your health signs are good. Please take rest and follow medication instructions.</p>`
            });
            setIsGenerating(false);
            toast.success('AI Summary Generated Successfully!');
        }, 2000);
    };

    const handleSave = () => {
        toast.success('Summary Saved!');
        // API call to save
    };

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto h-screen">
                <header className="flex items-center space-x-4 mb-8">
                    <Link to="/doctor-dashboard">
                        <Button variant="ghost" size="sm" className="p-2">
                            <ArrowLeft size={20} />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Patient Review: {id || 'PID-001'}</h1>
                        <p className="text-gray-500">Input clinical data and generate AI summaries.</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column: Data Entry */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Clinical Data</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Input
                                    label="Primary Diagnosis"
                                    placeholder="e.g. Acute Bronchitis"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vitals (BP, HR, SpO2)</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="e.g. BP: 120/80, HR: 72, SpO2: 98%"
                                        value={formData.vitals}
                                        onChange={(e) => setFormData({ ...formData, vitals: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Lab Results / Key Notes</label>
                                    <textarea
                                        className="flex min-h-[100px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter key findings..."
                                        value={formData.labResults}
                                        onChange={(e) => setFormData({ ...formData, labResults: e.target.value })}
                                    />
                                </div>

                                <Button
                                    onClick={handleGenerate}
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md"
                                    isLoading={isGenerating}
                                >
                                    {isGenerating ? 'Analyzing data...' : (
                                        <>
                                            <Sparkles size={18} className="mr-2" />
                                            Generate AI Summary
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: AI Output */}
                    <div className="space-y-6">
                        <Card className="h-full flex flex-col">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => setActiveTab('doctor')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${activeTab === 'doctor' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                                    >
                                        <User size={16} className="mr-2" />
                                        Doctor View
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('patient')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${activeTab === 'patient' ? 'bg-teal-50 text-teal-700' : 'text-gray-600 hover:bg-gray-100'}`}
                                    >
                                        <User size={16} className="mr-2" />
                                        Patient View
                                    </button>
                                </div>
                                <Button size="sm" variant="ghost" className="text-green-600" onClick={handleSave}>
                                    <Save size={18} />
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 p-4 bg-gray-50/50">
                                {summaries[activeTab] ? (
                                    <RichTextEditor
                                        value={summaries[activeTab]}
                                        onChange={(val) => setSummaries({ ...summaries, [activeTab]: val })}
                                    />
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg p-12">
                                        <Sparkles size={48} className="mb-4 text-blue-200" />
                                        <p>Enter clinical data and click Generate to see the AI summary.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DataEntry;
