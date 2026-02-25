import React, { useState, useEffect } from 'react';
import { patientApi, summaryApi } from '../utils/api';
import Sidebar from '../components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import RichTextEditor from '../components/RichTextEditor';
import { Sparkles, Save, ArrowLeft, Loader2, FileText, User, Printer, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from '../components/ui/Toast';

const DataEntryReview = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('doctor'); // 'doctor' or 'patient'
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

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
        if (!formData.diagnosis) {
            toast.error('Please enter a diagnosis first.');
            return;
        }

        setIsGenerating(true);
        try {
            // In a real scenario, we might save the clinical data to patient record first
            // Then trigger summary generation
            const response = await summaryApi.generateSmart(id, {
                progress_notes: formData.diagnosis + "\n" + formData.vitals + "\n" + formData.labResults
            });
            const { summary } = response.data;
            setSummaries({
                doctor: summary,
                patient: summary
            });
            toast.success('AI Summaries Generated Successfully!');
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate summary');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // We need a summary ID to update. 
            // For now, assuming we have it or fetching it.
            // Simplified: fetch summary by patient ID first to get summary ID, then update.
            // Or generate returns ID.

            // Let's assume we maintain a summary object in state.
            // For this snippet, I'll just try to update based on patientId if API supports it, 
            // BUT api.js has update(id, data).
            // So we need summary ID.

            const summaryResponse = await summaryApi.get(id); // fetching by patientId
            const summaryId = summaryResponse.data.id;

            await summaryApi.update(summaryId, {
                doctorSummaryJson: summaries.doctor,
                patientSummaryJson: summaries.patient
            });
            toast.success('Summary Saved to Database!');
        } catch (error) {
            console.error(error);
            toast.error('Failed to save summary');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto h-screen">
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-4">
                        <Link to="/doctor-dashboard">
                            <Button variant="ghost" size="sm" className="p-2 hover:bg-gray-200 rounded-full">
                                <ArrowLeft size={20} />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Patient Review: {id || 'PID-001'}</h1>
                            <p className="text-gray-500">Input clinical data and generate AI summaries.</p>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <Button variant="outline" size="sm" className="hidden md:flex">
                            <Printer size={16} className="mr-2" /> Print
                        </Button>
                        <Button variant="outline" size="sm" className="hidden md:flex">
                            <Send size={16} className="mr-2" /> Email
                        </Button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
                    {/* Left Column: Data Entry */}
                    <div className="space-y-6 overflow-y-auto pr-2">
                        <Card className="border-gray-200 shadow-sm">
                            <CardHeader className="bg-gray-50 border-b border-gray-100 py-3">
                                <CardTitle className="text-base font-semibold text-gray-700">Clinical Data Input</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5 p-5">
                                <Input
                                    label="Primary Diagnosis"
                                    placeholder="e.g. Acute Bronchitis"
                                    value={formData.diagnosis}
                                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vitals (BP, HR, SpO2)</label>
                                    <textarea
                                        className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                                        placeholder="e.g. BP: 120/80, HR: 72, SpO2: 98%"
                                        value={formData.vitals}
                                        onChange={(e) => setFormData({ ...formData, vitals: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Lab Results / Key Notes</label>
                                    <textarea
                                        className="flex min-h-[120px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                                        placeholder="Enter key findings, lab values, and other notes..."
                                        value={formData.labResults}
                                        onChange={(e) => setFormData({ ...formData, labResults: e.target.value })}
                                    />
                                </div>

                                <Button
                                    onClick={handleGenerate}
                                    className="w-full bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white shadow-md py-6 text-lg"
                                    isLoading={isGenerating}
                                >
                                    {isGenerating ? 'Analyzing data...' : (
                                        <>
                                            <Sparkles size={20} className="mr-2" />
                                            Generate AI Summary
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: AI Output */}
                    <div className="space-y-6 h-full flex flex-col">
                        <Card className="flex-1 flex flex-col border-gray-200 shadow-lg h-full overflow-hidden">
                            <CardHeader className="flex flex-row items-center justify-between py-3 px-4 border-b bg-white z-10">
                                <div className="flex bg-gray-100 p-1 rounded-lg">
                                    <button
                                        onClick={() => setActiveTab('doctor')}
                                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center ${activeTab === 'doctor' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <User size={14} className="mr-2" />
                                        Doctor View
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('patient')}
                                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center ${activeTab === 'patient' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <User size={14} className="mr-2" />
                                        Patient View
                                    </button>
                                </div>
                                <Button size="sm" onClick={handleSave} isLoading={isSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
                                    <Save size={16} className="mr-2" /> Save
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 p-0 bg-gray-50 relative overflow-hidden flex flex-col">
                                {summaries[activeTab] ? (
                                    <div className="flex-1 overflow-y-auto">
                                        <RichTextEditor
                                            value={summaries[activeTab]}
                                            onChange={(val) => setSummaries({ ...summaries, [activeTab]: val })}
                                            placeholder="AI generated summary will appear here..."
                                        />
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50/50">
                                        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                                            <Sparkles size={32} className="text-teal-400" />
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-600">Ready to Generate</h3>
                                        <p className="max-w-xs mt-2 text-sm">Fill in the clinical data on the left and click "Generate AI Summary".</p>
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

export default DataEntryReview;
