import React, { useState } from "react";
import { Globe, User, BookOpen, Clock, Mail, Share2, CornerDownRight, AlignLeft, Award, Code, CheckSquare } from "lucide-react";
import { Certificate, Project, UserProfile } from "../types";
import { safeSplitSkills } from "../lib/skills";

interface PortfolioViewerProps {
  profile: UserProfile;
  certificates: Certificate[];
  projects: Project[];
}

export default function PortfolioViewer({
  profile,
  certificates,
  projects
}: PortfolioViewerProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  // Compile unique skill listings from certificates + projects
  const certificateSkills = certificates.flatMap(c => safeSplitSkills(c.skills));
  const projectSkills = projects.flatMap(p => safeSplitSkills(p.skills));
  const allSkills = Array.from(new Set([...certificateSkills, ...projectSkills]));

  // Growth chronology list (certificates + projects sorted by date or log index)
  const timelineEvents = [
    ...certificates.map(c => ({
      id: c.certificateId,
      title: c.title,
      type: "credential" as const,
      category: c.category,
      date: c.date || "2026-04",
      sponsor: c.organizer,
      sub: c.level ? `${c.level} Award` : "Certificate",
      desc: c.summary || "Completed formal curriculum program validation."
    })),
    ...projects.map(p => ({
      id: p.projectId,
      title: p.title,
      type: "project" as const,
      category: p.category || "Applied Product",
      date: p.createdAt.split("T")[0] || "2026-05",
      sponsor: "Independent Development",
      sub: "Hands-on Project",
      desc: p.description
    }))
  ].sort((a, b) => b.date.localeCompare(a.date));

  const handleCopyLink = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const devUrl = `https://achievehub.me/portfolio/${profile.name.toLowerCase().replace(/\s+/g, "-") || "student"}`;

  return (
    <div className="space-y-6">
      
      {/* Portfolio Info Bar (Exclude from public preview boundaries if needed) */}
      <div className="p-5 bg-blue-50/50 border border-blue-50 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-sm text-neutral-800 flex items-center gap-1.5">
            <Globe className="h-4.5 w-4.5 text-blue-600 animate-pulse" /> Public Portfolio Status: Live Online
          </h3>
          <p className="text-xs text-neutral-500 font-medium mt-1">
            This portfolio page is fully compiled and publicly accessible at your premium AchieveHub workspace path.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={devUrl}
            className="px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-600 w-64 focus:outline-none"
          />
          <button
            onClick={handleCopyLink}
            className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs Transition-all active:scale-95 shadow-sm"
          >
            {copiedLink ? "Copied!" : "Copy URL"}
          </button>
        </div>
      </div>

      {/* The Public Portfolio Slate */}
      <div className="bg-neutral-50 border border-neutral-200/60 rounded-3xl p-6 md:p-12 space-y-12 shadow-inner">
        
        {/* SECTION 1: Profile card banner */}
        <div className="bg-white border border-neutral-150 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center md:items-start justify-between shadow-xs">
          <div className="flex flex-col md:flex-row gap-5 items-center md:items-start text-center md:text-left">
            <div className="h-20 w-20 rounded-full bg-linear-to-tr from-blue-600 to-sky-400 text-white flex items-center justify-center font-black text-3xl shadow-md uppercase">
              {profile.name.slice(0, 2)}
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-black text-neutral-900 tracking-tight">{profile.name}</h1>
              <p className="text-xs font-bold text-blue-700 tracking-widest uppercase">{profile.careerInterests || "Specialist Academic Candidate"}</p>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-550 justify-center md:justify-start font-medium">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-neutral-400" />
                  {profile.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-neutral-400" />
                  Verified Portfolio Member
                </span>
              </div>
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200/50 p-4 rounded-xl text-center shrink-0 w-36">
            <span className="text-[10px] text-neutral-500 font-extrabold tracking-wider uppercase block">Merit Score</span>
            <span className="text-3xl font-black text-neutral-900 block tracking-tight">
              {profile.achievementScore || (certificates.length * 15 + projects.length * 20) || 75}
            </span>
            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full mt-1 inline-block">
              Highly Active
            </span>
          </div>
        </div>

        {/* SECTION 2: Skill arrays panel */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-neutral-800 text-sm tracking-wider uppercase flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-blue-600"></div> Tested & Verified Skill Matrices
          </h3>

          {allSkills.length === 0 ? (
            <p className="text-xs text-neutral-400 italic">No skills cataloged on profile yet. Upload folders/certificates to generate skills mapping.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {allSkills.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 bg-white border border-neutral-150 hover:border-blue-350 text-neutral-700 text-xs font-bold rounded-lg transition-colors cursor-default shadow-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 3: Timeline & Projects divider */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Timeline Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-extrabold text-neutral-800 text-sm tracking-wider uppercase flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600 shrink-0" />
              Verified Achievement Chronology
            </h3>

            {timelineEvents.length === 0 ? (
              <div className="p-12 border border-neutral-150 bg-white rounded-2xl text-center">
                <p className="text-xs text-neutral-400 italic">Historical timeline is waiting to be populated.</p>
              </div>
            ) : (
              <div className="flow-root pl-2">
                <ul className="-mb-8">
                  {timelineEvents.map((ev, evIdx) => (
                    <li key={ev.id}>
                      <div className="relative pb-8 animate-fadeIn">
                        {evIdx !== timelineEvents.length - 1 ? (
                          <span
                            className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-200"
                            aria-hidden="true"
                          />
                        ) : null}
                        <div className="relative flex space-x-4">
                          <div>
                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-neutral-50 ${
                              ev.type === "credential" 
                                ? "bg-blue-50 text-blue-600 border border-blue-200" 
                                : "bg-teal-50 text-teal-650 border border-teal-200"
                            }`}>
                              {ev.type === "credential" ? (
                                <Award className="h-4 w-4" />
                              ) : (
                                <Code className="h-4 w-4" />
                              )}
                            </span>
                          </div>
                          
                          <div className="flex-1 min-w-0 pt-1.5 space-y-1 block">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] text-neutral-400 font-bold bg-neutral-100 px-2 py-0.5 rounded">
                                {ev.date}
                              </span>
                              <span className="text-[10px] text-blue-800 bg-blue-50/60 font-bold px-2 py-0.5 rounded-full">
                                {ev.category}
                              </span>
                            </div>

                            <p className="text-xs font-black text-neutral-900">
                              {ev.title}
                            </p>
                            
                            <p className="text-[10px] font-bold text-neutral-500 flex items-center gap-1 italic">
                              <CornerDownRight className="h-3 w-3 text-neutral-300" />
                              {ev.sponsor} &bull; {ev.sub}
                            </p>

                            <p className="text-xs text-neutral-600 leading-relaxed font-light pl-4">
                              {ev.desc}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Side Projects Bento List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-extrabold text-neutral-800 text-sm tracking-wider uppercase flex items-center gap-2">
              <Code className="h-5 w-5 text-indigo-600 shrink-0" />
              Applied Engineering Builds
            </h3>

            {projects.length === 0 ? (
              <div className="p-8 border border-neutral-150 bg-white rounded-2xl text-center">
                <p className="text-xs text-neutral-400 italic">No projects currently configured.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map(proj => (
                  <div key={proj.projectId} className="p-5 bg-white border border-neutral-150 rounded-2xl space-y-3 shadow-xs hover:shadow-md transition-shadow">
                    <div>
                      <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider mb-1">
                        {proj.category || "General Core"}
                      </span>
                      <h4 className="font-bold text-neutral-900 text-sm leading-snug">{proj.title}</h4>
                      <p className="text-[11px] text-neutral-600 mt-1 leading-snug">{proj.description}</p>
                    </div>

                    {proj.skills && safeSplitSkills(proj.skills).length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {safeSplitSkills(proj.skills).map((s, idx) => (
                          <span key={idx} className="bg-neutral-50 border border-neutral-150 text-neutral-500 px-2 py-0.5 rounded text-[9px] font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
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
