import React, { useState } from "react";
import { FileText, Printer, Sparkles, Award, Code, Globe, User, BookOpen, Layers, CheckCircle } from "lucide-react";
import { Certificate, Project, UserProfile } from "../types";

interface ResumeBuilderProps {
  profile: UserProfile;
  certificates: Certificate[];
  projects: Project[];
}

export default function ResumeBuilder({
  profile,
  certificates,
  projects
}: ResumeBuilderProps) {
  const [activeTab, setActiveTab] = useState<"resume" | "bragsheet">("resume");
  const [templateType, setTemplateType] = useState<"student" | "competition" | "internship">("student");
  const [useAchievements, setUseAchievements] = useState<string[]>(certificates.map(c => c.certificateId));
  const [useProjects, setUseProjects] = useState<string[]>(projects.map(p => p.projectId));

  const toggleAchievement = (id: string) => {
    setUseAchievements(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleProject = (id: string) => {
    setUseProjects(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const activeCerts = certificates.filter(c => useAchievements.includes(c.certificateId));
  const activeProjs = projects.filter(p => useProjects.includes(p.projectId));

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" />
            Resume & Brag Sheet Forge
          </h2>
          <p className="text-xs text-neutral-550 font-medium">
            Generate standard student portfolios or one-page sheets for college recruiters, scholarships, or internship applications.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow transition-all active:scale-95 shrink-0"
        >
          <Printer className="h-4 w-4" /> Export/Print PDF
        </button>
      </div>

      {/* Main Tab Controls (Exclude from Print view) */}
      <div className="flex flex-col xl:flex-row gap-6 print:hidden">
        
        {/* Configurations Side Panel */}
        <div className="w-full xl:w-80 shrink-0 space-y-6">
          
          {/* Main Tab switches */}
          <div className="p-1.5 bg-neutral-100 rounded-2xl flex gap-1.5">
            <button
              onClick={() => setActiveTab("resume")}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all ${
                activeTab === "resume" ? "bg-white text-blue-700 shadow-sm" : "text-neutral-600 hover:text-neutral-950"
              }`}
            >
              Resume Builder
            </button>
            <button
              onClick={() => setActiveTab("bragsheet")}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all ${
                activeTab === "bragsheet" ? "bg-white text-blue-700 shadow-sm" : "text-neutral-600 hover:text-neutral-950"
              }`}
            >
              Brag Sheet Forge
            </button>
          </div>

          {/* Template Selectors */}
          {activeTab === "resume" && (
            <div className="p-5 bg-white border border-neutral-150 rounded-3xl space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500 block">Template Standard</span>
              <div className="space-y-2">
                {[
                  { id: "student", name: "ATS Student Slate", desc: "For general admission" },
                  { id: "competition", name: "Science & Olympiad Core", desc: "For competitive STEM networks" },
                  { id: "internship", name: "Applied Tech Specialist", desc: "Optimized for software/robotics jobs" }
                ].map(t => (
                  <label
                    key={t.id}
                    onClick={() => setTemplateType(t.id as any)}
                    className={`block p-3 rounded-xl border cursor-pointer transition-all ${
                      templateType === t.id ? "border-blue-600 bg-blue-50/20" : "border-neutral-200 hover:border-neutral-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      checked={templateType === t.id}
                      onChange={() => {}}
                      className="sr-only"
                    />
                    <span className="text-xs font-bold text-neutral-800 block">{t.name}</span>
                    <span className="text-[10px] text-neutral-500 font-medium">{t.desc}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Target Achievements Select list */}
          <div className="p-5 bg-white border border-neutral-150 rounded-3xl space-y-3 max-h-80 overflow-y-auto">
            <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500 block">Exclude Certificates</span>
            {certificates.length === 0 ? (
              <span className="text-xs text-neutral-400 block font-normal">No certificates uploaded to toggle.</span>
            ) : (
              <div className="space-y-2">
                {certificates.map(c => (
                  <div
                    key={c.certificateId}
                    onClick={() => toggleAchievement(c.certificateId)}
                    className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-neutral-50 rounded-lg"
                  >
                    <div className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center shrink-0 ${
                      useAchievements.includes(c.certificateId) ? "bg-blue-600 border-blue-600 text-white" : "border-neutral-300"
                    }`}>
                      {useAchievements.includes(c.certificateId) && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                    </div>
                    <span className="text-xs font-medium text-neutral-700 truncate">{c.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Target Projects Select list */}
          <div className="p-5 bg-white border border-neutral-150 rounded-3xl space-y-3 max-h-80 overflow-y-auto">
            <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500 block font-bold">Exclude Projects</span>
            {projects.length === 0 ? (
              <span className="text-xs text-neutral-400 block">No projects documented to toggle.</span>
            ) : (
              <div className="space-y-2">
                {projects.map(p => (
                  <div
                    key={p.projectId}
                    onClick={() => toggleProject(p.projectId)}
                    className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-neutral-50 rounded-lg animate-fadeIn"
                  >
                    <div className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center shrink-0 ${
                      useProjects.includes(p.projectId) ? "bg-blue-600 border-blue-600 text-white" : "border-neutral-300"
                    }`}>
                      {useProjects.includes(p.projectId) && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                    </div>
                    <span className="text-xs font-medium text-neutral-700 truncate">{p.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Custom PDF instructions tip */}
          <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl">
            <p className="text-[10px] text-blue-900 leading-relaxed font-medium">
              💡 **Expert Export Tip**: When the print dialog opens, ensure **"Save as PDF"** is chosen, and ticket on **"Hide Headers and Footers"** in your browser options to yield an aesthetic, high-contrast resume sheet without system links.
            </p>
          </div>

        </div>

        {/* Dynamic sheet preview board */}
        <div className="flex-1 bg-neutral-900/5 p-4 md:p-8 rounded-3xl border border-neutral-200/50 flex items-center justify-center min-h-[85vh]">
          
          <div id="print-area" className="w-[210mm] min-h-[297mm] bg-white border border-neutral-200 shadow-2xl p-[20mm] text-neutral-900 space-y-8 print:border-none print:shadow-none print:p-0">
            
            {/* Template Header Switcher */}
            {activeTab === "resume" ? (
              // ---------------- RESUME VIEW ----------------
              <div className="space-y-6">
                
                {/* Header elements */}
                <div className="text-center pb-6 border-b-2 border-neutral-900 space-y-1">
                  <h1 className="text-3xl font-black uppercase tracking-tight text-neutral-900">{profile.name}</h1>
                  <p className="text-[11px] font-bold tracking-wider uppercase text-neutral-500">
                    Student Researcher & Developer &bull; {profile.email}
                  </p>
                  {profile.careerInterests && (
                    <p className="text-[10px] text-blue-700 font-extrabold tracking-widest uppercase">
                      Core Interests: {profile.careerInterests}
                    </p>
                  )}
                </div>

                {/* Grid layout */}
                <div className="grid grid-cols-1 gap-6 text-xs text-neutral-800">
                  
                  {/* Objective Summary statement */}
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold uppercase border-b border-neutral-350 pb-1 text-xs text-neutral-900 tracking-wider">
                      Academic Objective
                    </h3>
                    <p className="leading-relaxed font-light">
                      High-performing academic candidate seeking entrance into challenging technical cohorts. Leveraging strong foundational parameters in robotics, design principles, and problem-solving evidenced by authenticated national accolades and hands-on production templates.
                    </p>
                  </div>

                  {/* Certified Achievements */}
                  <div className="space-y-3">
                    <h3 className="font-extrabold uppercase border-b border-neutral-350 pb-1 text-xs text-neutral-900 tracking-wider">
                      Verified Credentials & Accolades
                    </h3>
                    {activeCerts.length === 0 ? (
                      <p className="text-xs text-neutral-400 italic">No certificates selected for display on resume.</p>
                    ) : (
                      <div className="space-y-4">
                        {activeCerts.map(cert => (
                          <div key={cert.certificateId} className="space-y-1 block">
                            <div className="flex justify-between items-start font-bold">
                              <span className="text-[13px] font-black text-neutral-900">{cert.title}</span>
                              <span className="text-[11px] font-semibold text-neutral-550 italic">{cert.date || "Ongoing"}</span>
                            </div>
                            <div className="flex items-center gap-1.5 justify-between">
                              <span className="text-[11px] font-bold text-neutral-600 italic">Issuer: {cert.organizer}</span>
                              {cert.level && (
                                <span className="bg-neutral-100 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider text-neutral-700">
                                  {cert.level} Accolade
                                </span>
                              )}
                            </div>
                            {cert.summary && (
                              <p className="text-[11px] text-neutral-650 leading-relaxed font-light">{cert.summary}</p>
                            )}
                            {cert.skills && (
                              <p className="text-[10px] text-blue-700 font-bold uppercase tracking-wider">
                                Skills Index: {cert.skills}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Hands-on experience Projects */}
                  <div className="space-y-3">
                    <h3 className="font-extrabold uppercase border-b border-neutral-350 pb-1 text-xs text-neutral-900 tracking-wider">
                      Applied Software & Engineering Projects
                    </h3>
                    {activeProjs.length === 0 ? (
                      <p className="text-xs text-neutral-400 italic">No projects selected for displaying on resume.</p>
                    ) : (
                      <div className="space-y-4">
                        {activeProjs.map(proj => (
                          <div key={proj.projectId} className="space-y-1 block">
                            <div className="flex justify-between items-start font-bold">
                              <span className="text-[13px] font-black text-neutral-900">{proj.title}</span>
                              <span className="text-[11px] font-semibold text-neutral-550 shrink-0">
                                {new Date(proj.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-650 leading-relaxed">{proj.description}</p>
                            {proj.skills && (
                              <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-wide">
                                Technologies: {proj.skills}
                              </p>
                            )}
                            {proj.githubUrl && (
                              <p className="text-[9px] text-neutral-500 font-semibold italic">Codebase: {proj.githubUrl}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Educational background fallback */}
                  <div className="space-y-2">
                    <h3 className="font-extrabold uppercase border-b border-neutral-350 pb-1 text-xs text-neutral-900 tracking-wider">
                      Pre-University Academic Background
                    </h3>
                    <div className="flex justify-between items-start font-bold text-neutral-900">
                      <span>Advanced Secondary Science Curriculum</span>
                      <span className="text-[11px] font-semibold text-neutral-550">Class of 2027</span>
                    </div>
                    <p className="leading-relaxed font-light">
                      Emphasis on advanced programming and mathematical parameters. Cumulative validation GPA 3.96/4.00 equivalent.
                    </p>
                  </div>

                </div>

              </div>
            ) : (
              // ---------------- BRAG SHEET VIEW ----------------
              <div className="space-y-6">
                
                <div className="border-l-4 border-blue-600 pl-4 space-y-1">
                  <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-800 text-[9px] font-extrabold rounded-full uppercase tracking-widest">
                    Prestige Candidate Summary
                  </span>
                  <h1 className="text-2xl font-black text-neutral-900">{profile.name}'s Academic Achievements</h1>
                  <p className="text-xs text-neutral-500">Curated specifically for Counselor brag sheets & College applications.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category highlights */}
                  <div className="p-4 border border-neutral-200 rounded-xl space-y-2.5">
                    <h3 className="text-xs font-extrabold text-blue-700 uppercase tracking-widest flex items-center gap-1">
                      <Award className="h-4 w-4 bg-blue-50 text-blue-700" /> Certificate Tally
                    </h3>
                    <div className="space-y-1 text-xs text-neutral-700">
                      <p className="flex justify-between">
                        <span>Total Records Verified:</span>
                        <span className="font-extrabold text-neutral-900">{certificates.length}</span>
                      </p>
                      <p className="flex justify-between">
                        <span>International Level Fairs:</span>
                        <span className="font-extrabold text-amber-600">{certificates.filter(c => c.level === "International").length}</span>
                      </p>
                      <p className="flex justify-between">
                        <span>National Competitions:</span>
                        <span className="font-extrabold text-indigo-700">{certificates.filter(c => c.level === "National").length}</span>
                      </p>
                    </div>
                  </div>

                  {/* Skills radar outline */}
                  <div className="p-4 border border-neutral-200 rounded-xl space-y-2.5 bg-neutral-50/50">
                    <h3 className="text-xs font-extrabold text-emerald-800 uppercase tracking-widest flex items-center gap-1">
                      <Layers className="h-4 w-4" /> Applied Projects Inventory
                    </h3>
                    <div className="space-y-1 text-xs text-neutral-700">
                      <p className="flex justify-between">
                        <span>Hands-On Builds:</span>
                        <span className="font-extrabold text-neutral-900">{projects.length}</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Technical categories:</span>
                        <span className="font-bold text-neutral-600">
                          {Array.from(new Set(projects.map(p => p.category).filter(Boolean))).slice(0, 2).join(", ") || "STEM Core"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed highlights checklist */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-black text-neutral-800 text-xs uppercase tracking-wider block">
                    🌟 Core Merit Highlights & Credentials
                  </h3>
                  {activeCerts.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic">Select certificate entities to compile counselor brag-summary.</p>
                  ) : (
                    <div className="space-y-3">
                      {activeCerts.slice(0, 5).map((cert, index) => (
                        <div key={index} className="flex gap-2 text-xs">
                          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div className="leading-normal">
                            <span className="font-extrabold text-neutral-900">{cert.title}</span> – Generated skill parameters: {cert.summary || "Participation in national competency initiatives, evidencing expertise in core technical areas."}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Career readiness narrative summary */}
                <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-150 space-y-2">
                  <h4 className="text-xs uppercase font-extrabold text-neutral-500 tracking-wider">Candidate Narrative Summary</h4>
                  <p className="text-xs text-neutral-750 font-normal leading-relaxed">
                    This candidate acts as a motivated {profile.careerInterests || "specialist candidate"}. Combining theoretical excellence (evidenced by certified honors) with active prototype repositories, they display the key indicators necessary to succeed in elite environments.
                  </p>
                </div>

              </div>
            )}

            {/* Print specific footer */}
            <div className="hidden print:block text-center border-t border-neutral-250 pt-4 text-[9px] text-neutral-400 font-semibold">
              AchieveHub Verified portfolio &middot; Exported on {new Date().toLocaleDateString()}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
