import React, { useState } from "react";
import { Sparkles, Calendar, BookOpen, ExternalLink, Award, Search, Filter } from "lucide-react";
import { Opportunity } from "../types";

export const PRESET_OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp_1",
    title: "Congressional App Challenge",
    type: "Competition",
    organizer: "US Congress Members",
    deadline: "2026-11-01",
    eligibility: "Middle & High school students",
    link: "https://www.congressionalappchallenge.us/",
    award: "Recognition by US Representative"
  },
  {
    id: "opp_2",
    title: "NASA Space Apps Challenge 2026",
    type: "Hackathon",
    organizer: "NASA & Global Space Partners",
    deadline: "2026-10-05",
    eligibility: "Open to all students globally",
    link: "https://www.spaceappschallenge.org/",
    award: "Global NASA invite & project showcase"
  },
  {
    id: "opp_3",
    title: "International Science and Engineering Fair (ISEF)",
    type: "Olympiad",
    organizer: "Society for Science",
    deadline: "2026-05-10",
    eligibility: "High school winners of affiliated regional fairs",
    link: "https://www.societyforscience.org/isef/",
    award: "Over $8 Million in cash awards & scholarships"
  },
  {
    id: "opp_4",
    title: "Google Summer of Code (GSoC) student cohort",
    type: "Tech Fest",
    organizer: "Google Open Source",
    deadline: "2026-04-15",
    eligibility: "Students 18+ interested in software code development",
    link: "https://summerofcode.withgoogle.com/",
    award: "Stipend, Google mentor network & credentials"
  },
  {
    id: "opp_5",
    title: "Microsoft Imagine Cup Junior",
    type: "Competition",
    organizer: "Microsoft Education",
    deadline: "2026-05-25",
    eligibility: "Students aged 13-18 representing schools",
    link: "https://imaginecup.microsoft.com/junior",
    award: "Access to Azure credits, devices & mentoring"
  },
  {
    id: "opp_6",
    title: "The Davidson Fellowship Scholarship",
    type: "Scholarship",
    organizer: "Davidson Institute",
    deadline: "2027-02-10",
    eligibility: "Exceptional students under 18 in STEM/Humanities",
    link: "https://www.davidsongifted.org/gifted-programs/fellows-scholarship/",
    award: "Up to $50,000 collegiate tuition support"
  }
];

interface RecommendationEngineProps {
  careerInterests: string;
}

export default function RecommendationEngine({ careerInterests }: RecommendationEngineProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");

  const filtered = PRESET_OPPORTUNITIES.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.organizer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.eligibility.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "All" || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-blue-600 animate-pulse" />
          Prestige Opportunity Advisor
        </h2>
        <p className="text-xs text-neutral-550 font-medium">
          Dynamically selected competitions, tech festivals, scholarships, and hackathons aligning with your profile.
        </p>
      </div>

      {/* Recommended for student Box */}
      <div className="p-6 bg-gradient-to-r from-blue-50/70 to-sky-50 border border-blue-100 rounded-3xl space-y-3">
        <h3 className="text-xs font-black uppercase text-blue-800 tracking-widest flex items-center gap-1">
          🎯 Current Profile Target: <span className="text-blue-950 font-semibold">{careerInterests || "General Academic Vector"}</span>
        </h3>
        <p className="text-xs text-neutral-700 leading-relaxed max-w-2xl">
          Based on your career indicators, we recommend focusing on **Regional & National Level Hackathons** and **Olympiads** to establish a high validation factor for your forthcoming application cycles.
        </p>
      </div>

      {/* Filter row */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search opportunities (e.g. NASA, Microsoft)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 font-medium"
          />
        </div>

        <select
          value={selectedType}
          onChange={e => setSelectedType(e.target.value)}
          className="px-4 py-2 bg-white border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 font-bold"
        >
          <option value="All">All Tiers</option>
          <option value="Competition">Competition</option>
          <option value="Hackathon">Hackathon</option>
          <option value="Olympiad">Olympiad</option>
          <option value="Tech Fest">Tech Fest</option>
          <option value="Scholarship">Scholarship</option>
        </select>
      </div>

      {/* Opportunities Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(opp => (
          <div key={opp.id} className="p-6 bg-white border border-neutral-150 rounded-2xl shadow-xs transition-all hover:shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  opp.type === "Hackathon" ? "bg-teal-50 text-teal-700" :
                  opp.type === "Olympiad" ? "bg-purple-50 text-purple-700" :
                  opp.type === "Scholarship" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"
                }`}>
                  {opp.type}
                </span>
                
                <span className="text-[10px] bg-neutral-100 px-2 py-0.5 rounded font-extrabold text-neutral-550 flex items-center gap-1 shrink-0">
                  <Calendar className="h-3 w-3" />
                  {opp.deadline}
                </span>
              </div>

              <div>
                <h4 className="font-extrabold text-neutral-900 text-sm leading-snug hover:text-blue-700">
                  {opp.title}
                </h4>
                <p className="text-[11px] text-neutral-450 font-semibold mt-1">
                  Organizer: <span className="text-neutral-700">{opp.organizer}</span>
                </p>
              </div>

              <div className="space-y-2 block border-t border-dotted border-neutral-150 pt-3">
                <div className="text-[11px] leading-relaxed">
                  <span className="font-black text-neutral-500 uppercase block text-[8px] tracking-wider">Award / Settle Incentives</span>
                  <p className="font-semibold text-neutral-800">{opp.award}</p>
                </div>
                
                <div className="text-[11px] leading-relaxed">
                  <span className="font-black text-neutral-500 uppercase block text-[8px] tracking-wider">Eligibility Requirements</span>
                  <p className="font-medium text-neutral-600">{opp.eligibility}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 mt-4">
              <a
                href={opp.link}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-105 text-blue-700 text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95"
              >
                Access Platform Directory
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
