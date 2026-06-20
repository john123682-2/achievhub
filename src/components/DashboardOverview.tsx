import React, { useState } from "react";
import { Award, FileCheck, Code, Play, Star, ChevronRight, Activity, Cpu, Sparkles, TrendingUp } from "lucide-react";
import { Certificate, Project, ActivityLog, UserProfile, AIInsights } from "../types";
import SkillMap from "./SkillMap";

interface DashboardOverviewProps {
  profile: UserProfile;
  certificates: Certificate[];
  projects: Project[];
  activities: ActivityLog[];
  aiInsights: AIInsights | null;
  onNavigate: (tab: string) => void;
  onAnalyzeProfile: () => void;
  analyzingProfile: boolean;
}

export default function DashboardOverview({
  profile,
  certificates,
  projects,
  activities,
  aiInsights,
  onNavigate,
  onAnalyzeProfile,
  analyzingProfile
}: DashboardOverviewProps) {
  // Simple stats calculation
  const totalAchievements = certificates.length + projects.length;
  const certificatesCount = certificates.length;
  const competitionsCount = certificates.filter(c => c.category === "Robotics" || c.category === "Artificial Intelligence" || c.category === "Programming" || c.category === "Mathematics").length;
  const projectsCount = projects.length;

  // The premium 3x5 commitment calendar matrix matching user pattern:
  // Row 1: Green Green Gray Green Green
  // Row 2: Green Green Green Gray Green
  // Row 3: Gray Green Green Green Green
  const contributionMatrix = [
    [
      { active: true, title: "Mon: Account Setup Checked", desc: "Successfully registered at AchieveHub Workspace" },
      { active: true, title: "Tue: Profile Audit Complete", desc: "Indexed target career vectors containing AI & autonomous tracks" },
      { active: false, title: "Wed: Rest Day", desc: "No verified checkpoints recorded" },
      { active: true, title: "Thu: CV Model Track Success", desc: "Dynamic OCR document verification engine checked" },
      { active: true, title: "Fri: Achievements Balanced", desc: "Recalculated global competitor ranking and readiness index" }
    ],
    [
      { active: true, title: "Sat: AI Advice Sync", desc: "Acquired career recommendations and strongest skill insights" },
      { active: true, title: "Sun: Interactive Leaderboard", desc: "Compared regional and school ranking nodes" },
      { active: true, title: "Mon: Cloud Persistence Alive", desc: "Cloud Firestore user-profile live sync active" },
      { active: false, title: "Tue: Strategy Rest Day", desc: "Milestone slots ready for upcoming uploads" },
      { active: true, title: "Wed: Resume Generated", desc: "Consulted AI Mentor regarding technical project layout" }
    ],
    [
      { active: false, title: "Thu: Strategy Rest Day", desc: "No active project submission" },
      { active: true, title: "Fri: STEM Federation Verify", desc: "Uploaded National Level academic certificate (+15 pts)" },
      { active: true, title: "Sat: Project Repo Synced", desc: "Added OpenCV Lane Detection repository (+20 pts)" },
      { active: true, title: "Sun: Tailwind Aesthetics Polished", desc: "Optimized typography metrics and spacing" },
      { active: true, title: "Mon: Real-time Merit Matrix", desc: "Matrix fully configured with high-contrast indicator classes" }
    ]
  ];
  
  // Custom score logic
  const computedScore = (certificates.length * 15) + (projects.length * 20);
  const scoreToUse = profile.achievementScore || computedScore || 45;

  // Level badge counts
  const levels = certificates.reduce((acc: any, curr) => {
    if (curr.level) acc[curr.level] = (acc[curr.level] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 via-blue-600 to-sky-500 p-6 md:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-1/3 -mb-16 h-48 w-48 rounded-full bg-sky-300/20 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-amber-300 fill-amber-300 animate-pulse" />
              <span>AI-Powered Achievement Portfolio</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Welcome back, <span className="text-sky-100">{profile.name}</span>!
            </h1>
            <p className="text-blue-100 max-w-xl text-sm md:text-base font-light">
              Your profile is verified and active. Upload your latest certificates to dynamically recalculate your global student ranking & Readiness Quotient.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate("certificates")}
              className="px-5 py-2.5 bg-white text-blue-700 hover:bg-neutral-50 rounded-xl text-sm font-semibold shadow-md transition-all active:scale-95"
            >
              Upload Certificate
            </button>
            <button
              onClick={() => onNavigate("mentor")}
              className="px-5 py-2.5 bg-blue-800/40 text-white hover:bg-blue-800/60 border border-white/20 rounded-xl text-sm font-semibold backdrop-blur-xs transition-all active:scale-95"
            >
              Consult AI Mentor
            </button>
          </div>
        </div>
      </div>

      {/* Grid Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Achievements", val: totalAchievements, desc: "Sum-total recorded", color: "bg-blue-50 border-blue-100 text-blue-700", icon: Award },
          { label: "Certificates Uploaded", val: certificatesCount, desc: "With automated OCR", color: "bg-teal-50 border-teal-100 text-teal-700", icon: FileCheck },
          { label: "Competition Events", val: competitionsCount, desc: "Technical & Science", color: "bg-cyan-50 border-cyan-100 text-cyan-700", icon: Cpu },
          { label: "Projects Completed", val: projectsCount, desc: "Hands-on portfolios", color: "bg-indigo-50 border-indigo-100 text-indigo-700", icon: Code },
          { label: "Achievement Score", val: `${scoreToUse} pts`, desc: "Vibe / Ranking points", color: "bg-amber-50 border-amber-100 text-amber-700", icon: Star },
        ].map((item, i) => (
          <div key={i} className={`p-4 rounded-2xl border ${item.color} bg-white transition-all hover:shadow-md flex flex-col justify-between`}>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs uppercase font-bold tracking-wider text-neutral-500">{item.label}</span>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <span className="text-2xl font-black block tracking-tight text-neutral-900">{item.val}</span>
              <span className="text-[10px] text-neutral-500 font-medium">{item.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Node-Based Skill Map Component */}
      <SkillMap 
        profile={profile}
        certificates={certificates}
        projects={projects}
        aiInsights={aiInsights}
      />

      {/* Main split: Analytics & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Strength & AI insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
                  <TrendingUp className="text-blue-600 h-5 w-5" />
                  College & Career Readiness Quotient
                </h3>
                <p className="text-xs text-neutral-500">Multimodal AI analysis of verified transcripts, awards, and portfolios</p>
              </div>
              <button
                disabled={analyzingProfile}
                onClick={onAnalyzeProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-all active:scale-95 disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3 animate-spin text-blue-600" style={{ animationDuration: analyzingProfile ? '3s' : '0s' }} />
                {analyzingProfile ? "Analyzing..." : "Re-Analyze Profile"}
              </button>
            </div>

            {/* Strength Meter Canvas */}
            <div className="flex flex-col md:flex-row gap-6 items-center bg-radial from-blue-50/40 to-neutral-50/20 p-5 rounded-2xl border border-blue-50">
              <div className="relative flex items-center justify-center w-28 h-28">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="44" stroke="#f3f4f6" strokeWidth="8" fill="transparent" />
                  <circle
                    cx="56"
                    cy="56"
                    r="44"
                    stroke="#2563eb"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={276}
                    strokeDashoffset={276 - (276 * (aiInsights?.collegeReadinessScore || 65)) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-black text-neutral-900">{aiInsights?.collegeReadinessScore || 65}%</span>
                  <span className="text-[9px] block text-neutral-550 font-bold tracking-wider">READINESS</span>
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <h4 className="text-sm font-bold text-neutral-800">
                  Strength Quotient Status: <span className="text-blue-600 font-extrabold">{aiInsights && aiInsights.collegeReadinessScore >= 80 ? "Stellar Portfolio" : "Expanding Specialist"}</span>
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {aiInsights?.participationTrends || "You have laid down a respectable blueprint in science-oriented certification fields. To elevate your readiness metric, introduce community leadership indicators or research papers."}
                </p>
                
                {/* Visual Level distribution */}
                <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                  <span className="bg-neutral-100 text-neutral-700 px-2.5 py-0.5 rounded-full font-medium">International: {levels.International || 0}</span>
                  <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">National: {levels.National || 0}</span>
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium">Regional/School: {(levels.Regional || 0) + (levels.School || 0) + (levels.Local || 0)}</span>
                </div>
              </div>
            </div>

            {/* Skill Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Strong Skills */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">⭐ Strongest Skill Domains</span>
                {aiInsights?.strongestSkills ? (
                  <ul className="space-y-1">
                    {aiInsights.strongestSkills.map((sk, i) => (
                      <li key={i} className="text-xs font-medium text-emerald-950 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span> {sk}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-neutral-500">Complete certificate analysis to chart your prime vectors.</div>
                )}
              </div>

              {/* Weak Skills */}
              <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl space-y-2">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-widest block">🚀 Recommended Fields to Grow</span>
                {aiInsights?.weakestSkills ? (
                  <ul className="space-y-1">
                    {aiInsights.weakestSkills.map((sk, i) => (
                      <li key={i} className="text-xs font-medium text-amber-950 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span> {sk}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-neutral-500">Upload more certificates to map secondary opportunities.</div>
                )}
              </div>
            </div>

            {/* Quick Timeline list */}
            {aiInsights?.timelineInsights && aiInsights.timelineInsights.length > 0 && (
              <div className="space-y-2.5 border-t border-neutral-100 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 block">AI Timelines & Trajectory Markers</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {aiInsights.timelineInsights.slice(0, 4).map((ins, idx) => (
                    <div key={idx} className="p-3 bg-neutral-50/80 rounded-xl border border-neutral-100 flex gap-2">
                      <span className="text-xs font-bold text-blue-600 shrink-0">{ins.period}:</span>
                      <span className="text-xs font-normal text-neutral-700">{ins.note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity feed */}
        <div className="space-y-6">
          <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs space-y-4">
            <h3 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
              <Activity className="text-neutral-700 h-5 w-5" />
              Contribution Feed
            </h3>

            {/* Visual 3x5 Scholar Commit Matrix */}
            <div className="bg-neutral-50 rounded-2xl p-4.5 border border-neutral-150 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-neutral-550 font-black block">Milestone Commit Tracker</span>
                  <p className="text-[10px] text-neutral-450 font-medium">Verify daily check-ins & merit state updates</p>
                </div>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-extrabold uppercase tracking-widest block">
                  ACTIVE STREAK
                </span>
              </div>
              
              {/* Grid representation */}
              <div className="flex flex-col gap-1.5 justify-center">
                {contributionMatrix.map((row, rIdx) => (
                  <div key={rIdx} className="flex gap-1.5 justify-start">
                    {row.map((cell, cIdx) => (
                      <div
                        key={cIdx}
                        className={`group relative h-6 w-6 sm:h-7 sm:w-7 rounded-[4px] cursor-pointer transition-all hover:scale-110 active:scale-95 ${
                          cell.active
                            ? "bg-emerald-500 hover:bg-emerald-400 border border-emerald-600/20 shadow-xs"
                            : "bg-neutral-150 hover:bg-neutral-200 border border-neutral-250/30"
                        }`}
                      >
                        {/* Hover Tooltip Box */}
                        <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 scale-0 group-hover:scale-100 transition-all duration-155 rounded-lg bg-neutral-900 p-2.5 text-[10px] text-white shadow-xl z-50 leading-normal">
                          <p className="font-black text-emerald-400">{cell.title}</p>
                          <p className="font-medium text-neutral-300 mt-1">{cell.desc}</p>
                          <div className="absolute top-full left-1/2 -mt-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-neutral-900"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between items-center text-[9px] text-neutral-450 font-bold pt-1.5 border-t border-neutral-200/50">
                <span>Inactive Day</span>
                <span className="flex gap-1 items-center">
                  <span className="h-2 w-2 rounded-[2px] bg-neutral-150 border border-neutral-250/20"></span>
                  <span className="h-2 w-2 rounded-[2px] bg-emerald-400"></span>
                  <span className="h-2 w-2 rounded-[2px] bg-emerald-500"></span>
                  <span className="ml-1">Active Commit Point</span>
                </span>
              </div>
            </div>

            {activities.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-neutral-400">No activity yet. Upload a certificate or add a project to see your commit calendar populate!</p>
              </div>
            ) : (
              <div className="flow-root">
                <ul className="-mb-8">
                  {activities.map((activity, activityIdx) => (
                    <li key={activity.activityId}>
                      <div className="relative pb-8">
                        {activityIdx !== activities.length - 1 ? (
                          <span
                            className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-100"
                            aria-hidden="true"
                          />
                        ) : null}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                              activity.type === "upload" 
                                ? "bg-teal-50 text-teal-600" 
                                : activity.type === "project_created" 
                                ? "bg-indigo-50 text-indigo-600" 
                                : "bg-blue-50 text-blue-600"
                            }`}>
                              {activity.type === "upload" ? (
                                <FileCheck className="h-4 w-4" />
                              ) : activity.type === "project_created" ? (
                                <Code className="h-4 w-4" />
                              ) : (
                                <Star className="h-4 w-4" />
                              )}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-xs font-bold text-neutral-800">
                                {activity.title}
                              </p>
                              <p className="text-[10px] text-neutral-500 font-medium">
                                {new Date(activity.timestamp).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Quick info box */}
          <div className="p-6 bg-gradient-to-br from-amber-50 to-amber-100/30 border border-amber-200/50 rounded-3xl space-y-3">
            <h4 className="text-xs uppercase font-extrabold text-amber-800 tracking-wider flex items-center gap-1">
              👑 Pro Plan Rewards Active
            </h4>
            <p className="text-xs text-amber-950 font-normal leading-relaxed">
              Unlimited uploads, advanced multimodal OCR document interpretation, and custom deployment domain attributes are enabled on your account.
            </p>
            <div className="pt-1">
              <span className="inline-block bg-amber-200/50 text-amber-950 text-[10px] px-2.5 py-1 rounded-md font-bold">
                Level: Academic Pro Premium
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
