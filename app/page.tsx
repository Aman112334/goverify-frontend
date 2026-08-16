"use client";
import React, { useState } from 'react';
import { UploadCloud, ShieldCheck, AlertTriangle, FileText, CheckCircle2, XCircle, Search } from 'lucide-react';

export default function GoVerifyDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<'idle' | 'authentic' | 'forged'>('idle');
  const [resultDetails, setResultDetails] = useState<string>('');
  const [anomalyScore, setAnomalyScore] = useState<number | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [heatmapImage, setHeatmapImage] = useState<string | null>(null);
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult('idle');
    }
  };

  const verifyRealDocument = async () => {
    if (!file) return;
    setIsScanning(true);
    setResult('idle');

    // Package the file securely for HTTP transmission
    const formData = new FormData();
    formData.append('file', file);

   try {
      // Send the uploaded document directly to the Python AI Engine
      const response = await fetch('https://goverify-backend.onrender.com/verify', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      setResult(data.result); 
      setResultDetails(data.details);
      setAnomalyScore(data.score);
      setHeatmapImage(data.heatmap);
      setExtractedText(data.extracted_text);
      
      
    } catch (error) {
      console.error("Failed to connect to the AI engine:", error);
      alert("Error: Ensure the Python backend is running.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Top Navigation */}
      <nav className="bg-blue-900 text-white p-4 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-8 h-8 text-blue-300" />
            <span className="text-2xl font-bold tracking-tight">GoVerify</span>
          </div>
          <div className="space-x-6 text-sm font-medium hidden md:block">
            <a href="#" className="hover:text-blue-300 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-blue-300 transition-colors">Verification Logs</a>
            <a href="#" className="hover:text-blue-300 transition-colors">API Docs</a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto mt-10 p-6">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Government Document Authentication</h1>
          <p className="text-slate-600">Upload official orders or certificates to verify authenticity against the blockchain ledger.</p>
        </div>

        {/* Upload Card */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <div className="border-2 border-dashed border-blue-200 rounded-lg p-10 text-center hover:bg-blue-50 transition-colors">
            <input 
              type="file" 
              id="file-upload" 
              className="hidden" 
              onChange={handleFileUpload}
              accept=".pdf,.png,.jpg,.jpeg"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <UploadCloud className="w-16 h-16 text-blue-500 mb-4" />
              <span className="text-lg font-semibold text-slate-700">Drag & Drop or Browse Files</span>
              <span className="text-sm text-slate-500 mt-2">Supports PDF, PNG, JPG (Max 5MB)</span>
            </label>
          </div>

          {/* File Selected State */}
          {file && (
            <div className="mt-6 flex items-center justify-between bg-slate-100 p-4 rounded-md">
              <div className="flex items-center space-x-3">
                <FileText className="text-slate-500" />
                <span className="font-medium truncate max-w-[200px] md:max-w-md">{file.name}</span>
              </div>
              <button 
                onClick={verifyRealDocument}
                disabled={isScanning}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-all disabled:opacity-50 flex items-center"
              >
                {isScanning ? (
                  <span className="animate-pulse">Analyzing...</span>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" /> Verify Now
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Results Section */}
        {result !== 'idle' && (
          <div className={`mt-8 p-6 rounded-xl border ${result === 'authentic' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} transition-all`}>
            <div className="flex items-start space-x-4">
              {result === 'authentic' ? (
                <CheckCircle2 className="w-10 h-10 text-green-600 flex-shrink-0" />
              ) : (
                <XCircle className="w-10 h-10 text-red-600 flex-shrink-0" />
              )}
              
              <div>
                <h3 className={`text-xl font-bold ${result === 'authentic' ? 'text-green-800' : 'text-red-800'}`}>
                  {result === 'authentic' ? 'Document Verified Successfully' : 'Forgery Detected'}
                </h3>
               {/* DYNAMIC PYTHON TEXT */}
                <p className={`mt-2 ${result === 'authentic' ? 'text-green-700' : 'text-red-700'}`}>
                  {resultDetails}
                </p>

                {extractedText && (
                  <div className="mt-4 p-4 bg-slate-100 border border-slate-200 rounded-lg">
                    <h4 className="font-semibold text-slate-700 mb-2">Extracted Text:</h4>
                    <p className="text-slate-600">{extractedText}</p>
                  </div>
                )}

{/* DYNAMIC AI SCORE & HEATMAP */}
                {anomalyScore !== null && (
                  <div className="mt-5 flex flex-wrap gap-6 items-start">
                    
                    {/* Score Card */}
                    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm min-w-[200px]">
                      <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider block mb-1">ELA Anomaly Score</span>
                      <div className={`text-4xl font-black ${anomalyScore > 15.0 ? 'text-red-600' : 'text-green-600'}`}>
                        {anomalyScore?.toFixed(2) ?? '--'}
                      </div>
                    </div>

                    {/* Heatmap Image Card */}
                    {heatmapImage && (
                      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col">
                         <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider block mb-3">ELA Forgery Heatmap</span>
                         <img 
                           src={`data:image/jpeg;base64,${heatmapImage}`} 
                           alt="AI Forgery Heatmap" 
                           className="max-w-[250px] rounded border border-slate-200"
                         />
                      </div>
                    )}
                  </div>
                )}
                {/* Simulated Metadata */}
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold block opacity-70">Timestamp:</span>
                    {new Date().toLocaleString()}
                  </div>
                  <div>
                    <span className="font-semibold block opacity-70">Detection Engine:</span>
                    GoVerify AI v1.0 / Hyperledger
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}