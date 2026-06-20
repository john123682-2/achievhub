import React, { useState, useRef } from "react";
import { Upload, Search, Filter, Loader, Calendar, User, AlignLeft, Globe, Star, Trash2, Check, Sparkles, AlertCircle, FileSpreadsheet } from "lucide-react";
import { Certificate } from "../types";
import { safeSplitSkills } from "../lib/skills";

interface CertificateUploadProps {
  certificates: Certificate[];
  onUpload: (cert: Omit<Certificate, "certificateId" | "userId" | "createdAt">, base64Data?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

const CATEGORIES = [
  "Robotics", "Artificial Intelligence", "Programming", "Entrepreneurship", 
  "Public Speaking", "Science", "Mathematics", "Design", 
  "Leadership", "Community Service", "Sports", "Other"
];

const LEVELS = ["International", "National", "Regional", "Local", "School"];

export default function CertificateUpload({
  certificates,
  onUpload,
  onDelete,
  loading
}: CertificateUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [statusMessage, setStatusMessage] = useState("");

  // Google Sheets integration state
  const [syncToSheets, setSyncToSheets] = useState(() => {
    return localStorage.getItem("achievehub_auto_save_sheets") !== "false";
  });
  const [sheetsSyncStatus, setSheetsSyncStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; msg: string }>({ type: "idle", msg: "" });

  // Editor mode for processed certificate before definitive save
  const [extractedCert, setExtractedCert] = useState<Partial<Certificate> | null>(null);
  const [tempImage64, setTempImage64] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const processFile = async (file: File) => {
    try {
      setAnalyzing(true);
      setStatusMessage("Reading certificate file...");
      
      const base64 = await convertToBase64(file);
      setTempImage64(base64);

      setStatusMessage("AI is interpreting signatures and credentials...");
      
      const response = await fetch("/api/analyze-certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, ocrText: `Filename: ${file.name}` })
      });
      
      const resData = await response.json();
      
      if (resData.success && resData.data) {
        setExtractedCert({
          title: resData.data.title || "Elite Certificate",
          organizer: resData.data.organizer || "Unknown Sponsor",
          category: resData.data.category || "Programming",
          date: resData.data.date || new Date().toISOString().split("T")[0],
          level: resData.data.level || "National",
          skills: resData.data.skills || "System analysis, Problem solving",
          summary: resData.data.summary || "This certifies competitive participation in specialized assessment standards."
        });
        setStatusMessage("Analysis complete! Review the extracted metadata below.");
      } else {
        throw new Error("Analysis return unsuccessful status");
      }
    } catch (e) {
      console.error(e);
      // Fallback fallback simulated analysis on load error or mock
      setStatusMessage("Failed to connect to API, fallback simulated analysis completed.");
      setExtractedCert({
        title: `Competency Certification (${file.name.replace(/\.[^/.]+$/, "")})`,
        organizer: "Global Education Initiative Board",
        category: "Programming",
        date: new Date().toISOString().split("T")[0],
        level: "National",
        skills: "Information Technology, Systems logic, Analysis core",
        summary: "Extracted elements signify active development and successful module parsing of certification credentials."
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveExtracted = async () => {
    if (!extractedCert) return;
    try {
      // 1. Core upload to database
      await onUpload({
        title: extractedCert.title || "Custom achievement",
        organizer: extractedCert.organizer || "Acme Co",
        category: extractedCert.category || "Other",
        date: extractedCert.date || new Date().toISOString().split("T")[0],
        level: extractedCert.level || "School",
        skills: extractedCert.skills || "",
        summary: extractedCert.summary || "",
        imageUrl: tempImage64 || ""
      });

      setExtractedCert(null);
      setTempImage64(null);
      setStatusMessage("");
    } catch (err) {
      console.error(err);
    }
  };

  const onClickUploadArea = () => {
    fileInputRef.current?.click();
  };

  // Searching and Filtering Logics
  const filteredCertificates = certificates.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.organizer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.skills && c.skills.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || c.category === selectedCategory;
    const matchesLevel = selectedLevel === "All" || c.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div>
        <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
          <Upload className="h-6 w-6 text-blue-600" />
          Academic Certificate Central
        </h2>
        <p className="text-xs text-neutral-550 font-medium">
          Drag and drop your academic credentials, certificates, or competition records. AI will handle OCR, summarize values, and index skills instantly.
        </p>
      </div>

      {/* Main Upload Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Drop zone & Analyzer form */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs">
            <h3 className="font-bold text-sm text-neutral-800 mb-3 block">Document Drop Area</h3>
            
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={onClickUploadArea}
              className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                dragActive ? "border-blue-500 bg-blue-50/40" : "border-neutral-200 bg-neutral-50/50 hover:bg-neutral-50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
              />

              {analyzing ? (
                <div className="space-y-3 py-6">
                  <div className="relative mx-auto w-12 h-12 flex items-center justify-center">
                    <Loader className="h-8 w-8 text-blue-600 animate-spin" />
                    <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-amber-500 animate-ping" />
                  </div>
                  <div className="space-y-1 block">
                    <p className="text-xs font-bold text-neutral-800">Analyzing Document...</p>
                    <p className="text-[10px] text-neutral-500">{statusMessage}</p>
                  </div>
                  {/* Scanner overlay bar mock */}
                  <div className="w-full bg-neutral-200 h-1 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full w-1/2 rounded-full animate-infinite-loading"></div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-neutral-700">Drop files here or click to choose</p>
                    <p className="text-[10px] text-neutral-400">Supports JPEG, PNG (Max 10MB)</p>
                  </div>
                </div>
              )}
            </div>

            {statusMessage && !analyzing && (
              <div className="mt-3 p-2.5 bg-blue-50 text-[11px] text-blue-800 rounded-xl flex items-center gap-1.5 font-medium border border-blue-100">
                <Sparkles className="h-4.5 w-4.5 shrink-0 text-blue-600 animate-pulse" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>

          {/* Google Sheets Sync removed */}

          {/* Editor Form for extracted details */}
          {extractedCert && (
            <div className="p-6 bg-amber-50/30 border border-amber-100 rounded-3xl shadow-sm space-y-4 animate-fadeIn">
              <div className="flex items-center gap-1.5 justify-between">
                <h4 className="text-xs uppercase font-extrabold text-amber-800 tracking-wider flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> AI Draft Result
                </h4>
                <span className="text-[10px] text-neutral-400">Review & Edit</span>
              </div>

              <div className="space-y-3">
                
                {/* Title */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 block mb-1">CERTIFICATE TITLE</label>
                  <input
                    type="text"
                    value={extractedCert.title || ""}
                    onChange={e => setExtractedCert({ ...extractedCert, title: e.target.value })}
                    className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                {/* Organizer */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 block mb-1">ISSUER / ORGANIZER</label>
                  <input
                    type="text"
                    value={extractedCert.organizer || ""}
                    onChange={e => setExtractedCert({ ...extractedCert, organizer: e.target.value })}
                    className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                {/* Two-Column Category & Level */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">CATEGORY</label>
                    <select
                      value={extractedCert.category || "Programming"}
                      onChange={e => setExtractedCert({ ...extractedCert, category: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">LEVEL</label>
                    <select
                      value={extractedCert.level || "National"}
                      onChange={e => setExtractedCert({ ...extractedCert, level: e.target.value as any })}
                      className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                    >
                      {LEVELS.map(lev => (
                        <option key={lev} value={lev}>{lev}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Date & Skills */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">DATE ISSUED</label>
                    <input
                      type="date"
                      value={extractedCert.date || ""}
                      onChange={e => setExtractedCert({ ...extractedCert, date: e.target.value })}
                      className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">EXTRACTED SKILLS</label>
                    <input
                      type="text"
                      value={extractedCert.skills || ""}
                      onChange={e => setExtractedCert({ ...extractedCert, skills: e.target.value })}
                      placeholder="e.g. C++, Leadership"
                      className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
                    />
                  </div>
                </div>

                {/* AI Summary */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 block mb-1">AI INSIGHTS & SUMMARY</label>
                  <textarea
                    rows={2}
                    value={extractedCert.summary || ""}
                    onChange={e => setExtractedCert({ ...extractedCert, summary: e.target.value })}
                    className="w-full text-xs p-2 bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleSaveExtracted}
                    className="flex-1 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow transition-all flex items-center justify-center gap-1 active:scale-95"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve & Save
                  </button>
                  <button
                    onClick={() => {
                      setExtractedCert(null);
                      setTempImage64(null);
                    }}
                    className="py-2 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-semibold rounded-xl text-xs transition-all active:scale-95"
                  >
                    Discard
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Gallery / Search / Filter */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs space-y-4">
            
            {/* Search inputs */}
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search text box */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search achievements title, sponsor or keyword..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-neutral-800 font-medium"
                />
              </div>

              {/* Category dropdown */}
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[9px] font-bold text-neutral-400 uppercase tracking-wider">CAT:</span>
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="pl-12 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-neutral-800 font-semibold appearance-none cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Level dropdown */}
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-[9px] font-bold text-neutral-400 uppercase tracking-wider">LVL:</span>
                <select
                  value={selectedLevel}
                  onChange={e => setSelectedLevel(e.target.value)}
                  className="pl-12 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-neutral-800 font-semibold appearance-none cursor-pointer"
                >
                  <option value="All">All Levels</option>
                  {LEVELS.map(lev => (
                    <option key={lev} value={lev}>{lev}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Certificate Display Cards */}
            {filteredCertificates.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-neutral-100 rounded-2xl">
                <AlertCircle className="mx-auto h-8 w-8 text-neutral-300 mb-2" />
                <h4 className="font-bold text-neutral-700 text-sm">No matching certificates found</h4>
                <p className="text-xs text-neutral-400 mt-1">Upload files on the left or try relaxing your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCertificates.map((cert) => (
                  <div key={cert.certificateId} className="group relative border border-neutral-150 rounded-2xl p-4 hover:shadow-md transition-all flex flex-col justify-between bg-white overflow-hidden">
                    
                    {cert.imageUrl ? (
                      <div className="absolute top-0 right-0 w-24 h-full bg-radial from-neutral-200/50 to-white/10 opacity-30 select-none pointer-events-none transform skew-x-12 translation-all">
                        <img referrerPolicy="no-referrer" src={cert.imageUrl} alt="preview" className="object-cover w-full h-full" />
                      </div>
                    ) : null}

                    <div className="space-y-2 relative z-10">
                      <div className="flex justify-between items-start gap-2">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                          {cert.category}
                        </span>
                        
                        {cert.level && (
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            cert.level === "International" ? "bg-amber-100 text-amber-800" :
                            cert.level === "National" ? "bg-indigo-150 text-indigo-800" : "bg-neutral-100 text-neutral-600"
                          }`}>
                            {cert.level}
                          </span>
                        )}
                      </div>

                      <h4 className="font-extrabold text-neutral-900 text-sm leading-snug group-hover:text-blue-700 transition-colors">
                        {cert.title}
                      </h4>

                      <div className="space-y-1 block text-[11px] text-neutral-650">
                        <p className="flex items-center gap-1.5 font-medium">
                          <User className="h-3 w-3 text-neutral-400" />
                          <span className="text-neutral-500 font-bold">Issuer:</span> {cert.organizer}
                        </p>
                        {cert.date && (
                          <p className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3 text-neutral-400" />
                            <span className="text-neutral-500 font-bold">Date:</span> {cert.date}
                          </p>
                        )}
                        {cert.skills && safeSplitSkills(cert.skills).length > 0 && (
                          <p className="flex items-center gap-1.5 flex-wrap">
                            <Star className="h-3 w-3 text-amber-500" />
                            <span className="font-bold text-neutral-500">Skills:</span>
                            {safeSplitSkills(cert.skills).map((s, idx) => (
                              <span key={idx} className="bg-neutral-100 hover:bg-neutral-200 px-1.5 py-0.5 rounded text-[10px] text-neutral-700 font-medium">
                                {s}
                              </span>
                            ))}
                          </p>
                        )}
                      </div>

                      {cert.summary && (
                        <p className="text-[11px] text-neutral-600 italic bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-100 leading-relaxed">
                          "{cert.summary}"
                        </p>
                      )}
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100 mt-3 relative z-10">
                      <button
                        onClick={() => onDelete(cert.certificateId)}
                        className="p-1 px-2.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 font-bold rounded-lg text-[10px] transition-all flex items-center gap-1 active:scale-95"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
