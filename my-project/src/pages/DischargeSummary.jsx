import React, { useState, useEffect, useRef } from 'react';
// html2pdf is loaded via CDN in index.html
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import Input from '../components/ui/Input';
import { patientApi, summaryApi, fileApi } from '../utils/api';
import { toast } from '../components/ui/Toast';
import {
    FileText,
    User,
    Calendar,
    Stethoscope,
    Activity,
    Beaker,
    Image as ImageIcon,
    AlertTriangle,
    Pill,
    Utensils,
    ArrowLeft,
    Download,
    Share2,
    Sparkles,
    Loader2,
    ClipboardList,
    TrendingDown,
    ShieldAlert,
    CheckCircle2,
    Save,
    Printer,
    Edit3,
    Eye,
    Upload,
    X,
    Paperclip,
    File,
    Cloud
} from 'lucide-react';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

import { useAuthStore } from '../store/auth';

const DischargeSummary = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const summaryRef = useRef();
    const user = useAuthStore(state => state.user);

    // Core State
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('editor'); // 'editor' or 'preview'
    const [summaryMode, setSummaryMode] = useState('clinical'); // 'clinical' or 'patient-friendly'
    const [generating, setGenerating] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Data Entry State
    const [clinicalData, setClinicalData] = useState({
        patientName: '',
        gender: '',
        admitDate: '',
        dischargeDate: '',
        diseases: '', // Maps to Primary Diagnosis in UI but follows user naming
        reasonForAdmission: '',
        progressNotes: '',
        labResults: '',
        imagingReports: '',
        physicalExam: '',
        statusAtDischarge: '',
        medications: [
            { name: '', dosage: '', frequency: '', indication: '', status: 'New' }
        ],
        followup: '',
        redFlags: '',
        secondaryDiagnoses: '', // Added missing field
        attachments: []
    });

    // Generated Summary State
    const [generatedSummary, setGeneratedSummary] = useState({
        doctorSummary: null,
        patientSummary: null,
        insights: {
            redFlags: [],
            contradictions: [],
            readmissionRisk: null
        }
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await patientApi.getById(id);
                setPatient(response.data);
                // Pre-fill fields if available
                setClinicalData(prev => ({
                    ...prev,
                    patientName: response.data.name || '',
                    gender: response.data.gender || '',
                    admitDate: response.data.admission_date || '',
                    diseases: response.data.diagnosis || ''
                }));
            } catch (error) {
                toast.error("Failed to load patient data.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleAddMedication = () => {
        setClinicalData({
            ...clinicalData,
            medications: [...clinicalData.medications, { name: '', dosage: '', frequency: '', indication: '', status: 'New' }]
        });
    };

    const handleMedChange = (index, field, value) => {
        const updatedMeds = [...clinicalData.medications];
        updatedMeds[index][field] = value;
        setClinicalData({ ...clinicalData, medications: updatedMeds });
    };

    const handleFileUpload = async (e, category = 'GENERAL') => {
        const file = e.target.files[0];
        if (!file) return;

        // 1. Add to attachments immediately with 'uploading' status
        const tempId = Date.now();
        const pendingAttachment = {
            id: tempId,
            name: file.name,
            type: file.type,
            category: category,
            status: 'uploading',
            progress: 0
        };

        setClinicalData(prev => ({
            ...prev,
            attachments: [...prev.attachments, pendingAttachment]
        }));

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('patient_id', id);
        formData.append('category', category);

        try {
            toast.loading(`Processing ${file.name}...`);

            // 2. Parallel: Real Upload and AI Analysis
            const [uploadResp, aiResponse] = await Promise.all([
                fileApi.upload(formData).catch(err => {
                    console.error("Persistence failed", err);
                    return { data: { id: null, url: null } };
                }),
                summaryApi.analyzeMultimodal(id, formData, category).catch(err => {
                    console.error("AI Analysis failed", err);
                    return { data: { summary: "AI Analysis failed for this file." } };
                })
            ]);

            const fileId = uploadResp.data?.id;
            const fileUrl = uploadResp.data?.url;
            const analysis = aiResponse.data?.summary || "";

            // 3. Parse JSON block from AI markdown response
            let structuredData = {};
            try {
                const jsonMatch = analysis.match(/```json\n([\s\S]*?)\n```/);
                if (jsonMatch && jsonMatch[1]) {
                    structuredData = JSON.parse(jsonMatch[1]);
                }
            } catch (pError) {
                console.warn("Failed to parse AI JSON block", pError);
            }

            // 4. Update the specific attachment and populate fields
            setClinicalData(prev => {
                const updatedAttachments = prev.attachments.map(att =>
                    att.id === tempId ? {
                        ...att,
                        id: fileId || tempId,
                        url: fileUrl,
                        analysis: analysis,
                        status: 'completed'
                    } : att
                );

                const updatedMeds = [...prev.medications];
                if (structuredData.medications && Array.isArray(structuredData.medications)) {
                    structuredData.medications.forEach(m => {
                        if (m.name && !updatedMeds.some(existing => existing.name === m.name)) {
                            updatedMeds.push({
                                name: m.name,
                                dosage: m.dosage || '',
                                frequency: m.frequency || '',
                                indication: m.indication || '',
                                status: 'New'
                            });
                        }
                    });
                }

                return {
                    ...prev,
                    attachments: updatedAttachments,
                    labResults: structuredData.lab_results ? (prev.labResults + "\n" + structuredData.lab_results).trim() : prev.labResults,
                    imagingReports: structuredData.imaging_reports ? (prev.imagingReports + "\n" + structuredData.imaging_reports).trim() : prev.imagingReports,
                    physicalExam: structuredData.physical_exam ? (prev.physicalExam + "\n" + structuredData.physical_exam).trim() : prev.physicalExam,
                    statusAtDischarge: structuredData.status_at_discharge ? (prev.statusAtDischarge + "\n" + structuredData.status_at_discharge).trim() : prev.statusAtDischarge,
                    followup: structuredData.lifestyle ?
                        (prev.followup + `\nDiet: ${structuredData.lifestyle.food}\nExercise: ${structuredData.lifestyle.exercise}`).trim() :
                        prev.followup,
                    medications: updatedMeds.filter(m => m.name !== ''),
                    progressNotes: prev.progressNotes + (analysis ? "\n\n[AI Report Analysis]:\n" + analysis.replace(/```json[\s\S]*?```/, '').trim() : "")
                };
            });

            toast.dismiss();
            toast.success(`${file.name} processed successfully!`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to process file.");
            // Remove the failed attachment
            setClinicalData(prev => ({
                ...prev,
                attachments: prev.attachments.filter(att => att.id !== tempId)
            }));
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveAttachment = (idx) => {
        const updated = clinicalData.attachments.filter((_, i) => i !== idx);
        setClinicalData({ ...clinicalData, attachments: updated });
    };

    const handleDownloadPDF = async () => {
        const element = summaryRef.current;
        if (!element) return;

        try {
            toast.loading("Preparing PDF...");

            // Use direct imports (jsPDF and html2canvas)
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#ffffff"
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.98);
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pageWidth - 20; // 10mm margins
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'JPEG', 10, 10, imgWidth, Math.min(imgHeight, pageHeight - 20));

            pdf.save(`Discharge_Summary_${patient?.name || 'Patient'}_${new Date().toISOString().split('T')[0]}.pdf`);

            toast.dismiss();
            toast.success("PDF Downloaded Successfully!");
        } catch (error) {
            console.error("PDF Download Error:", error);
            toast.dismiss();
            toast.error("Failed to generate PDF. Please try again.");
        }
    };

    const handleUploadToS3 = async () => {
        const element = summaryRef.current;
        if (!element) return;

        try {
            toast.loading("Generating PDF & Uploading to S3...");

            // 1. Capture as canvas
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#ffffff"
            });

            // 2. Convert to PDF Blob
            const imgData = canvas.toDataURL('image/jpeg', 0.98);
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pageWidth - 20;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'JPEG', 10, 10, imgWidth, Math.min(imgHeight, pageHeight - 20));
            const pdfBlob = pdf.output('blob');

            // 3. Upload to Backend -> S3
            const response = await summaryApi.uploadPdfToS3(id, pdfBlob);

            toast.dismiss();
            toast.success("Summary Uploaded to AWS S3 Successfully!", {
                duration: 5000,
                icon: '🚀'
            });
            console.log("S3 Success:", response.data);
        } catch (error) {
            console.error("S3 Upload Error:", error);
            toast.dismiss();
            toast.error(error.response?.data?.detail || "Failed to upload to S3.");
        }
    };

    const handleGenerateSmartSummary = async () => {
        if (!clinicalData.diseases || !clinicalData.progressNotes) {
            toast.error("Please provide at least a primary diagnosis and progress notes.");
            return;
        }

        setGenerating(true);
        try {
            const payload = {
                primary_diagnosis: clinicalData.diseases,
                secondary_diagnoses: clinicalData.secondaryDiagnoses,
                progress_notes: clinicalData.progressNotes,
                lab_results: clinicalData.labResults,
                imaging_reports: clinicalData.imagingReports,
                physical_exam: clinicalData.physicalExam,
                status_at_discharge: clinicalData.statusAtDischarge,
                medications: clinicalData.medications,
                followup: clinicalData.followup,
                red_flags: clinicalData.redFlags
            };

            const response = await summaryApi.generateSmart(id, payload);
            const { summary, insights } = response.data;

            setGeneratedSummary({
                doctorSummary: summary,
                patientSummary: summary,
                insights: {
                    redFlags: insights?.red_flags || [],
                    contradictions: insights?.contradictions || [],
                    readmissionRisk: insights?.readmission_risk || 0
                }
            });

            setViewMode('preview');
            toast.success("AI Summary Generated with Insights!");
        } catch (error) {
            console.error(error);
            console.error(error);
            const errorMessage = error.response?.data?.detail
                ? JSON.stringify(error.response.data.detail)
                : "AI Generation failed. Check backend connection.";
            toast.error(errorMessage);
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <Loader2 className="animate-spin text-teal-600" size={48} />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full font-outfit">
            <main className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                {/* Top Action Bar */}
                <div className="flex justify-between items-center bg-white border-b border-gray-100 h-20 px-8 sticky top-0 z-10 -m-8 mb-8 shadow-sm">
                    <div className="flex items-center gap-6">
                        <Button variant="ghost" onClick={() => navigate('/patients')} className="p-2 hover:bg-gray-50 rounded-xl text-gray-400">
                            <ArrowLeft size={20} />
                        </Button>
                        <div className="h-8 w-[1px] bg-gray-100 mx-2" />
                        <div>
                            <h1 className="text-xl font-black text-gray-900 tracking-tight">Summary Builder</h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider bg-teal-50 px-1.5 py-0.5 rounded">PATIENT</span>
                                <p className="text-xs text-gray-500 font-bold tracking-tight">{patient?.name} <span className="mx-1.5 text-gray-300">•</span> PID-{String(id).padStart(3, '0')}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {viewMode === 'preview' && (
                            <div className="flex bg-gray-100 p-1.5 rounded-2xl mr-2">
                                <button
                                    onClick={() => setSummaryMode('clinical')}
                                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${summaryMode === 'clinical' ? 'bg-white text-teal-600 shadow-md' : 'text-gray-400'}`}
                                >
                                    CLINICAL
                                </button>
                                <button
                                    onClick={() => setSummaryMode('patient-friendly')}
                                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${summaryMode === 'patient-friendly' ? 'bg-white text-emerald-600 shadow-md' : 'text-gray-400'}`}
                                >
                                    PATIENT
                                </button>
                            </div>
                        )}

                        <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-2xl border border-gray-100">
                            <button
                                onClick={() => setViewMode('editor')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'editor' ? 'bg-white text-teal-600 shadow-sm border border-gray-100' : 'text-gray-400'}`}
                            >
                                <Edit3 size={16} /> Editor
                            </button>
                            <button
                                onClick={() => setViewMode('preview')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'preview' ? 'bg-white text-teal-600 shadow-sm border border-gray-100' : 'text-gray-400'}`}
                            >
                                <Eye size={16} /> Preview
                            </button>
                        </div>

                        {viewMode === 'preview' && (
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleDownloadPDF}
                                    className="bg-white border border-gray-200 text-teal-600 font-bold hover:bg-teal-50 rounded-xl px-5"
                                >
                                    <Download size={18} className="mr-2" /> Download
                                </Button>
                                <Button
                                    onClick={handleUploadToS3}
                                    className="bg-white border border-gray-200 text-cyan-600 font-bold hover:bg-cyan-50 rounded-xl px-5"
                                >
                                    <Cloud size={18} className="mr-2" /> Upload S3
                                </Button>
                            </div>
                        )}

                        <Button
                            disabled={generating}
                            onClick={handleGenerateSmartSummary}
                            className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-black shadow-lg shadow-teal-100 hover:shadow-xl transition-all rounded-xl px-6"
                        >
                            {generating ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Sparkles size={18} className="mr-2" />}
                            GENERATE AI
                        </Button>
                    </div>
                </div>

                {viewMode === 'editor' ? (
                    /* EDITOR VIEW */
                    <div className="max-w-7xl mx-auto space-y-6 pb-20">
                        {/* Section 1: Core Logistics */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <Card className="lg:col-span-2 rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                                <CardHeader className="bg-gray-50/50 border-b border-gray-100 px-6 py-4">
                                    <CardTitle className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Calendar size={18} className="text-teal-500" />
                                        Admission & Discharge Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                                    <Input
                                        label="Patient Name"
                                        value={clinicalData.patientName}
                                        onChange={(e) => setClinicalData({ ...clinicalData, patientName: e.target.value })}
                                        disabled
                                        className="bg-gray-50"
                                    />
                                    <Input
                                        label="Gender"
                                        value={clinicalData.gender}
                                        onChange={(e) => setClinicalData({ ...clinicalData, gender: e.target.value })}
                                        disabled
                                        className="bg-gray-50"
                                    />
                                    <Input
                                        label="Admit Date"
                                        type="date"
                                        value={clinicalData.admitDate}
                                        onChange={(e) => setClinicalData({ ...clinicalData, admitDate: e.target.value })}
                                    />
                                    <Input
                                        label="Discharge Date"
                                        type="date"
                                        value={clinicalData.dischargeDate}
                                        onChange={(e) => setClinicalData({ ...clinicalData, dischargeDate: e.target.value })}
                                    />
                                </CardContent>
                            </Card>

                            <Card className="rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                                <CardHeader className="bg-gray-50/50 border-b border-gray-100 flex flex-row items-center justify-between px-6 py-4">
                                    <CardTitle className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Paperclip size={18} className="text-cyan-500" />
                                        Attachments
                                    </CardTitle>
                                    <div className="relative">
                                        <input type="file" id="file-upload" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                        <label htmlFor="file-upload" className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all ${uploading ? 'bg-gray-100 text-gray-400' : 'bg-cyan-50 text-cyan-600 hover:bg-cyan-600 hover:text-white shadow-sm'}`}>
                                            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                            {uploading ? '...' : 'UPLOAD'}
                                        </label>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 h-[100px] overflow-y-auto">
                                    {clinicalData.attachments.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-1">
                                            <Paperclip size={20} className="opacity-20" />
                                            <p className="text-[10px] font-bold uppercase tracking-tighter">No files attached</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {[...clinicalData.attachments].reverse().map((file, idx) => (
                                                <div key={file.id || idx} className={`flex items-center justify-between p-2 rounded-xl border transition-all ${file.status === 'uploading' ? 'bg-blue-50/50 border-blue-100 animate-pulse' : 'bg-white border-gray-100 hover:border-teal-200 shadow-sm'}`}>
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {file.status === 'uploading' ? (
                                                            <Loader2 size={12} className="animate-spin text-blue-500" />
                                                        ) : (
                                                            <FileText size={12} className="text-teal-500" />
                                                        )}
                                                        <span className="truncate max-w-[140px] text-[11px] font-black text-gray-700">{file.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        {file.url && (
                                                            <a href={file.url} target="_blank" rel="noreferrer" className="p-1 hover:bg-gray-100 rounded-full text-blue-500">
                                                                <Eye size={12} />
                                                            </a>
                                                        )}
                                                        <button
                                                            onClick={() => handleRemoveAttachment(idx)}
                                                            className="p-1 hover:bg-red-50 rounded-full text-red-400 hover:text-red-600 transition-colors"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Section 2: Clinical Story */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader className="bg-gray-50/50 border-b">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Stethoscope size={18} className="text-red-500" />
                                        Diseases (Diagnosis)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <Input
                                        label="Primary Disease"
                                        value={clinicalData.diseases}
                                        onChange={(e) => setClinicalData({ ...clinicalData, diseases: e.target.value })}
                                        className="bg-gray-50 font-bold"
                                    />
                                    <div className="pt-2 border-t">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Professional Extraction (3 Fields)</p>
                                        <div className="grid grid-cols-1 gap-2">
                                            <div className="flex items-center justify-between p-2 bg-blue-50/50 rounded-lg border border-blue-100">
                                                <div className="flex items-center gap-2">
                                                    <Pill size={14} className="text-blue-600" />
                                                    <span className="text-[10px] font-bold text-gray-700">1. Doctors Medicine Prescription</span>
                                                </div>
                                                <label className="cursor-pointer bg-blue-600 text-white px-2 py-1 rounded text-[10px] font-black hover:bg-blue-700">
                                                    UPLOAD
                                                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'PRESCRIPTION')} disabled={uploading} />
                                                </label>
                                            </div>
                                            <div className="flex items-center justify-between p-2 bg-purple-50/50 rounded-lg border border-purple-100">
                                                <div className="flex items-center gap-2">
                                                    <Beaker size={14} className="text-purple-600" />
                                                    <span className="text-[10px] font-bold text-gray-700">2. Blood Reports</span>
                                                </div>
                                                <label className="cursor-pointer bg-purple-600 text-white px-2 py-1 rounded text-[10px] font-black hover:bg-purple-700">
                                                    UPLOAD
                                                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'BLOOD_REPORT')} disabled={uploading} />
                                                </label>
                                            </div>
                                            <div className="flex items-center justify-between p-2 bg-teal-50/50 rounded-lg border border-teal-100">
                                                <div className="flex items-center gap-2">
                                                    <ImageIcon size={14} className="text-teal-600" />
                                                    <span className="text-[10px] font-bold text-gray-700">3. Scanning Reports</span>
                                                </div>
                                                <label className="cursor-pointer bg-teal-600 text-white px-2 py-1 rounded text-[10px] font-black hover:bg-teal-700">
                                                    UPLOAD
                                                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'SCANNING_REPORT')} disabled={uploading} />
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="bg-gray-50/50 border-b">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Activity size={18} className="text-blue-600" />
                                        Daily Progress Notes & Course
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Detailed Progress Notes</label>
                                        <textarea
                                            value={clinicalData.progressNotes}
                                            onChange={(e) => setClinicalData({ ...clinicalData, progressNotes: e.target.value })}
                                            className="w-full h-40 p-3 border rounded-xl text-xs"
                                            placeholder="Day-by-day clinical progression and procedures performed..."
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Section 3: Results & Status */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <Card className="lg:col-span-1">
                                <CardHeader className="bg-gray-50/50 border-b">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Beaker size={18} className="text-purple-600" />
                                        Clinical Labs & Diagnostics
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Lab Results</label>
                                        <textarea
                                            value={clinicalData.labResults}
                                            onChange={(e) => setClinicalData({ ...clinicalData, labResults: e.target.value })}
                                            className="w-full h-24 p-3 border rounded-xl text-xs"
                                            placeholder="Chemistry, CBC, Cultures..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Imaging & Scans</label>
                                        <textarea
                                            value={clinicalData.imagingReports}
                                            onChange={(e) => setClinicalData({ ...clinicalData, imagingReports: e.target.value })}
                                            className="w-full h-20 p-3 border rounded-xl text-xs"
                                            placeholder="X-Ray, CT, MRI impressions..."
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="lg:col-span-2">
                                <CardHeader className="bg-gray-50/50 border-b">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <TrendingDown size={18} className="text-teal-600" />
                                        Discharge Exam & Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Physical Examination</label>
                                        <textarea
                                            value={clinicalData.physicalExam}
                                            onChange={(e) => setClinicalData({ ...clinicalData, physicalExam: e.target.value })}
                                            className="w-full h-32 p-3 border rounded-xl text-xs"
                                            placeholder="Vitals stable, Physical exam findings (CVS, RS, CNS, etc.)..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Status at Discharge</label>
                                        <textarea
                                            value={clinicalData.statusAtDischarge}
                                            onChange={(e) => setClinicalData({ ...clinicalData, statusAtDischarge: e.target.value })}
                                            className="w-full h-32 p-3 border rounded-xl text-xs"
                                            placeholder="Afebrile, walking independently, stable lab markers..."
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Section 4: Medications & Follow-up */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="h-full">
                                <CardHeader className="bg-gray-50/50 border-b flex flex-row items-center justify-between">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Pill size={18} className="text-blue-600" />
                                        Discharge Medication list
                                    </CardTitle>
                                    <Button variant="ghost" size="sm" onClick={handleAddMedication} className="text-teal-600 font-bold">
                                        + Add Medicine
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-0 max-h-[300px] overflow-y-auto">
                                    <Table>
                                        <TableHeader><TableRow className="bg-gray-50"><TableHead className="text-[10px] font-black uppercase">Medicine</TableHead><TableHead className="text-[10px] font-black uppercase">Dose/Freq</TableHead><TableHead className="text-[10px] font-black uppercase">Indication</TableHead></TableRow></TableHeader>
                                        <TableBody>
                                            {clinicalData.medications.map((med, idx) => (
                                                <TableRow key={idx}>
                                                    <TableCell className="p-2"><input value={med.name} onChange={(e) => handleMedChange(idx, 'name', e.target.value)} className="w-full border-none p-1 text-xs" /></TableCell>
                                                    <TableCell className="p-2"><input value={med.dosage} onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)} className="w-full border-none p-1 text-xs" /></TableCell>
                                                    <TableCell className="p-2"><input value={med.indication} onChange={(e) => handleMedChange(idx, 'indication', e.target.value)} className="w-full border-none p-1 text-xs" /></TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="bg-gray-50/50 border-b">
                                    <CardTitle className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <Utensils size={18} className="text-orange-600" />
                                        Follow-up & Red Flags
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Follow-up Plan & Referrals</label>
                                        <textarea
                                            value={clinicalData.followup}
                                            onChange={(e) => setClinicalData({ ...clinicalData, followup: e.target.value })}
                                            className="w-full h-32 p-3 border rounded-xl text-xs"
                                            placeholder="Cardiology in 1 week, repeat labs, medications to titrate..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-red-400 uppercase tracking-wider">Patient Red Flags</label>
                                        <textarea
                                            value={clinicalData.redFlags}
                                            onChange={(e) => setClinicalData({ ...clinicalData, redFlags: e.target.value })}
                                            className="w-full h-24 p-3 border border-red-100 rounded-xl text-xs bg-red-50/30"
                                            placeholder="Fever > 101F, Chest pain, Shortness of breath..."
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                ) : (
                    /* PREVIEW VIEW */
                    <div className="max-w-5xl mx-auto space-y-8 pb-20">
                        {/* Smart Insights Banner */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-red-900 text-white shadow-xl transform hover:scale-[1.02] transition-all">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-2 mb-3">
                                        <AlertTriangle size={24} className="text-yellow-400" />
                                        <h3 className="font-black uppercase tracking-widest text-sm">Critical Red Flags</h3>
                                    </div>
                                    <ul className="space-y-2">
                                        {generatedSummary.insights.redFlags.map((flag, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs font-bold text-red-100">
                                                <div className="w-1 h-1 rounded-full bg-white mt-1.5 flex-shrink-0" />
                                                {flag}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-xl">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-2 mb-3">
                                        <ShieldAlert size={24} />
                                        <h3 className="font-black uppercase tracking-widest text-sm">Clinical Warnings</h3>
                                    </div>
                                    {generatedSummary.insights.contradictions.length > 0 ? (
                                        <p className="text-xs font-black bg-white/20 p-2 rounded-lg leading-relaxed">
                                            {generatedSummary.insights.contradictions[0]}
                                        </p>
                                    ) : (
                                        <div className="flex items-center gap-2 text-orange-100 font-bold">
                                            <CheckCircle2 size={16} /> No interaction flags
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="bg-white border border-gray-100 shadow-xl rounded-3xl overflow-hidden">
                                <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                                    <div className={`text-4xl font-black mb-1 ${generatedSummary.insights.readmissionRisk > 20 ? 'text-red-500' : 'text-teal-600'}`}>
                                        {generatedSummary.insights.readmissionRisk}%
                                    </div>
                                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-3">Readmission Risk</h3>
                                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-teal-500 transition-all duration-1000 shadow-[0_0_10px_rgba(20,184,166,0.3)]"
                                            style={{ width: `${generatedSummary.insights.readmissionRisk}%` }}
                                        />
                                    </div>
                                    <p className="text-[10px] font-bold text-gray-400 mt-3 italic">Calculated based on clinical length</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* The Actual Document */}
                        <div ref={summaryRef}>
                            <Card className="border-none shadow-2xl bg-white overflow-hidden">
                                <div className="p-12 space-y-10">
                                    {/* Letterhead */}
                                    <div className="flex justify-between items-start border-b-4 border-teal-600 pb-8">
                                        <div className="space-y-2">
                                            <h2 className="text-4xl font-black text-gray-900 uppercase">Discharge Summary</h2>
                                            <div className="flex gap-4 text-xs font-bold text-gray-500">
                                                <span>UHID: {id.slice(0, 8).toUpperCase()}</span>
                                                <span>|</span>
                                                <span>VISIT: #VST-99</span>
                                            </div>
                                        </div>
                                        <div className="text-right space-y-1">
                                            <p className="font-black text-lg text-teal-600">MediConnect Health</p>
                                            <p className="text-xs font-bold text-gray-400">Main Square, Medical Block, NY</p>
                                            <p className="text-xs font-bold text-gray-400">Emergency: +1-800-MEDIC</p>
                                        </div>
                                    </div>

                                    {/* Patient Details Grid */}
                                    <div className="grid grid-cols-2 gap-8 py-6 bg-gray-50 p-6 rounded-2xl border">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Name of the patient</label>
                                            <p className="font-black text-gray-800">{patient?.name}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Gender</label>
                                            <p className="font-black text-gray-800">{patient?.gender}</p>
                                        </div>
                                        <div className="space-y-1 col-span-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Diseases</label>
                                            <p className="font-black text-gray-800">{clinicalData.diseases || patient?.diagnosis}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Admission Date</label>
                                            <p className="font-bold text-gray-600">{clinicalData.admitDate || patient?.admission_date}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Discharge Date</label>
                                            <p className="font-black text-gray-800">{clinicalData.dischargeDate || 'TBD'}</p>
                                        </div>
                                    </div>

                                    {/* Detailed Clinical Content */}
                                    <div className="space-y-12">
                                        {/* Diagnoses */}
                                        <section>
                                            <div className="flex items-center gap-2 border-b pb-2 mb-4">
                                                <Stethoscope className="text-red-600" size={20} />
                                                <h3 className="font-black text-gray-900 uppercase tracking-widest">Reason for Admission</h3>
                                            </div>
                                            <div className="grid grid-cols-1 gap-6">
                                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                                    <p className="text-sm font-medium leading-relaxed">{clinicalData.reasonForAdmission}</p>
                                                </div>
                                            </div>
                                        </section>

                                        {/* Hospital Narrative */}
                                        <section>
                                            <div className="flex items-center gap-2 border-b pb-2 mb-4">
                                                <FileText className="text-teal-600" size={20} />
                                                <h3 className="font-black text-gray-900 uppercase tracking-widest">
                                                    {summaryMode === 'clinical' ? 'Clinical Narrative' : 'Summary of Your Stay'}
                                                </h3>
                                            </div>
                                            <div className={`p-8 rounded-3xl leading-relaxed text-md border-2 border-dashed ${summaryMode === 'clinical' ? 'bg-white border-gray-100' : 'bg-blue-50/50 border-blue-100 text-blue-900'}`}>
                                                <div className="mb-6">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Hospital Course Narrative</p>
                                                    <div className={`prose prose-sm max-w-none ${summaryMode === 'clinical' ? 'text-gray-800' : 'text-blue-900'}`}>
                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                            {summaryMode === 'clinical' ? generatedSummary.doctorSummary || clinicalData.progressNotes : generatedSummary.patientSummary || 'No summary available.'}
                                                        </ReactMarkdown>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>

                                        {/* Results & Examination */}
                                        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2 border-b pb-2">
                                                    <Beaker className="text-purple-600" size={18} />
                                                    <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">Blood Reports Summary</h3>
                                                </div>
                                                <div className="p-4 bg-gray-50 rounded-xl border min-h-[100px] space-y-4">
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-700 whitespace-pre-wrap">{clinicalData.labResults || 'None recorded'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2 border-b pb-2">
                                                    <ImageIcon className="text-teal-600" size={18} />
                                                    <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">Scanning & Imaging Reports</h3>
                                                </div>
                                                <div className="p-4 bg-gray-50 rounded-xl border min-h-[100px] space-y-3">
                                                    <div>
                                                        <p className="text-xs font-bold text-gray-800 whitespace-pre-wrap">{clinicalData.imagingReports || 'None recorded'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>

                                        {/* Medication Grid */}
                                        <section>
                                            <div className="flex items-center gap-2 border-b pb-2 mb-4">
                                                <Pill className="text-blue-600" size={20} />
                                                <h3 className="font-black text-gray-900 uppercase tracking-widest">Discharge Medication list</h3>
                                            </div>
                                            <Table className="border rounded-2xl overflow-hidden shadow-sm">
                                                <TableHeader><TableRow className="bg-gray-50"><TableHead className="font-black uppercase text-[10px]">Medicine</TableHead><TableHead className="font-black uppercase text-[10px]">Dose / Frequency</TableHead><TableHead className="font-black uppercase text-[10px]">Indication</TableHead></TableRow></TableHeader>
                                                <TableBody>
                                                    {clinicalData.medications.map((m, i) => (
                                                        <TableRow key={i}>
                                                            <TableCell className="font-black text-gray-800">{m.name}</TableCell>
                                                            <TableCell className="font-bold text-blue-600">{m.dosage} • {m.frequency}</TableCell>
                                                            <TableCell className="text-sm font-medium text-gray-500 italic">{m.indication}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </section>

                                        {/* Lifestyle Suggestions */}
                                        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2 border-b pb-2 border-orange-200">
                                                    <Utensils className="text-orange-600" size={18} />
                                                    <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">Dietary Recommendations (Food)</h3>
                                                </div>
                                                <div className="p-6 bg-orange-50/30 rounded-xl border border-orange-100 min-h-[100px]">
                                                    <div className="prose prose-sm text-gray-800 font-medium">
                                                        <ReactMarkdown>
                                                            {clinicalData.followup?.match(/Diet: ([\s\S]*?)(?:\n|$)/)?.[1] || "Consult with a nutritionist for personalized mapping based on your recovery."}
                                                        </ReactMarkdown>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2 border-b pb-2 border-blue-200">
                                                    <Activity className="text-blue-600" size={18} />
                                                    <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">Exercise & Activity Plan</h3>
                                                </div>
                                                <div className="p-6 bg-blue-50/30 rounded-xl border border-blue-100 min-h-[100px]">
                                                    <div className="prose prose-sm text-gray-800 font-medium">
                                                        <ReactMarkdown>
                                                            {clinicalData.followup?.match(/Exercise: ([\s\S]*?)(?:\n|$)/)?.[1] || "Resume light activity as tolerated. Avoid strenuous exercise until cleared by your doctor."}
                                                        </ReactMarkdown>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>

                                        {/* Follow-up & Actions */}
                                        <section>
                                            <div className="flex items-center gap-2 border-b pb-2">
                                                <CheckCircle2 className="text-teal-600" size={18} />
                                                <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">Follow-up Plan & Clinical Instructions</h3>
                                            </div>
                                            <div className="p-6 bg-teal-50/30 rounded-xl border border-teal-100 mt-4">
                                                <p className="text-sm font-bold text-teal-900 whitespace-pre-wrap leading-relaxed">
                                                    {clinicalData.followup?.replace(/Diet: [\s\S]*?\nExercise: [\s\S]*?/, '').trim() || 'No specific follow-up required.'}
                                                </p>
                                            </div>
                                        </section>
                                    </div>

                                    {/* Footer Sig */}
                                    <div className="pt-20 flex justify-between items-end">
                                        <div className="space-y-4">
                                            <div className="p-4 bg-teal-50 rounded-2xl border-2 border-teal-100 max-w-xs">
                                                <p className="text-[10px] font-black text-teal-600 uppercase mb-1">Authenticated By</p>
                                                <p className="font-black text-gray-800">DR. {user?.name?.toUpperCase() || 'PHYSICIAN'}</p>
                                                <p className="text-[10px] font-bold text-gray-400 italic">Chief Medical Resident</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-gray-300 uppercase leading-none">Generated On</p>
                                            <p className="text-xs font-bold text-gray-400">{new Date().toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DischargeSummary;
