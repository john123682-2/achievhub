import React, { useState, useEffect } from "react";
import { Award, Star, Search, TrendingUp, Cpu, Globe, GraduationCap, MapPin, Edit3, Save, Sparkles, Trophy, Check } from "lucide-react";
import { UserProfile } from "../types";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

interface LeaderboardProps {
  currentProfile: UserProfile;
  onUpdateProfile?: (updates: Partial<UserProfile>) => Promise<void> | void;
}

interface RankedStudent {
  userId: string;
  rank: number;
  name: string;
  school: string;
  points: number;
  badgesCerts: number;
  region: string;
  isSelf?: boolean;
}

// Prestigious base seed data representing elite international students
const SEED_SCHOLARS = [
  { userId: "seed_1", name: "Alexander Wright", school: "Stanford Pre-Collegiate", region: "Americas", achievementScore: 840, badgesCertsCount: 12 },
  { userId: "seed_2", name: "Yuki Tanaka", school: "Tokyo Tech Academy", region: "Asia-Pacific", achievementScore: 790, badgesCertsCount: 10 },
  { userId: "seed_3", name: "Clara Dubois", school: "Lycée Louis-le-Grand", region: "Europe", achievementScore: 710, badgesCertsCount: 9 },
  { userId: "seed_4", name: "Rohan Khanna", school: "Delhi Public School", region: "Asia-Pacific", achievementScore: 650, badgesCertsCount: 8 },
  { userId: "seed_5", name: "Zoe Jenkins", school: "Bronx HS of Science", region: "Americas", achievementScore: 490, badgesCertsCount: 6 },
  { userId: "seed_6", name: "Matthew Vance", school: "Exeter Academy", region: "Americas", achievementScore: 380, badgesCertsCount: 5 }
];

export default function Leaderboard({ currentProfile, onUpdateProfile }: LeaderboardProps) {
  const [activeTier, setActiveTier] = useState<"global" | "regional" | "school">("global");
  const [search, setSearch] = useState("");
  const [dbUsers, setDbUsers] = useState<UserProfile[]>([]);
  
  // Inline editing state for the active student bio
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentProfile.name || "");
  const [editSchool, setEditSchool] = useState(currentProfile.school || "Global Academy High");
  const [editRegion, setEditRegion] = useState(currentProfile.region || "Americas");
  
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync edit state if currentProfile updates
  useEffect(() => {
    if (!isEditing) {
      setEditName(currentProfile.name || "");
      setEditSchool(currentProfile.school || "Global Academy High");
      setEditRegion(currentProfile.region || "Americas");
    }
  }, [currentProfile, isEditing]);

  // Real-time listener for other active users in the Cloud Sandbox
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const usersList: UserProfile[] = [];
        snapshot.forEach((doc) => {
          usersList.push({ userId: doc.id, ...doc.data() } as UserProfile);
        });
        setDbUsers(usersList);
      },
      (error) => {
        console.warn("Leaderboard cloud fetch fallback to memory sandbox state.", error);
      }
    );
    return () => unsub();
  }, []);

  // Save changes to cloud DB or state
  const handleSaveBio = async () => {
    const trimmedName = editName.trim() || currentProfile.name || "Anonymous Scholar";
    const trimmedSchool = editSchool.trim() || "Global Academy High";
    
    if (onUpdateProfile) {
      await onUpdateProfile({
        name: trimmedName,
        school: trimmedSchool,
        region: editRegion
      });
    }
    
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Merge seed players with real Firestore registered profiles
  const mergedScholarsMap = new Map<string, UserProfile>();

  // 1. Load seed scholars
  SEED_SCHOLARS.forEach((sc) => {
    mergedScholarsMap.set(sc.userId, {
      userId: sc.userId,
      name: sc.name,
      email: `${sc.userId}@achievehub.com`,
      school: sc.school,
      region: sc.region,
      achievementScore: sc.achievementScore,
      badgesCertsCount: sc.badgesCertsCount,
      careerInterests: "Elite Academic Vector"
    });
  });

  // 2. Load and overlay real database players
  dbUsers.forEach((user) => {
    mergedScholarsMap.set(user.userId, {
      ...mergedScholarsMap.get(user.userId),
      ...user
    });
  });

  // 3. Inject current profile if missing from database user maps
  const currentUserId = currentProfile.userId || "guest";
  if (!mergedScholarsMap.has(currentUserId)) {
    mergedScholarsMap.set(currentUserId, currentProfile);
  } else {
    // Merge latest current state changes directly
    mergedScholarsMap.set(currentUserId, {
      ...mergedScholarsMap.get(currentUserId)!,
      ...currentProfile
    });
  }

  // Convert map to ranked list
  const rawScholarsList = Array.from(mergedScholarsMap.values());

  // Sort descending by achievementScore (fallback to name if score is identical)
  rawScholarsList.sort((a, b) => {
    if (b.achievementScore !== a.achievementScore) {
      return b.achievementScore - a.achievementScore;
    }
    return a.name.localeCompare(b.name);
  });

  // Map into final display list with global rank pre-computed
  const globalRankedScholars: RankedStudent[] = rawScholarsList.map((st, index) => ({
    userId: st.userId,
    rank: index + 1,
    name: st.name || "Elite Scholar",
    school: st.school || "Global Academy High",
    points: st.achievementScore || 0,
    badgesCerts: st.badgesCertsCount || 0,
    region: st.region || "Americas",
    isSelf: st.userId === currentUserId
  }));

  // Find user's own global indices
  const myGlobalRankItem = globalRankedScholars.find((s) => s.isSelf);
  const myGlobalRank = myGlobalRankItem ? myGlobalRankItem.rank : 1;

  // Filter list depending on current active leaderboard tier
  let finalDisplayList: RankedStudent[] = [];

  if (activeTier === "global") {
    // View entire Board
    finalDisplayList = [...globalRankedScholars];
  } else if (activeTier === "regional") {
    // Match matching regional geography
    const myRegion = currentProfile.region || "Americas";
    const regionalScholars = globalRankedScholars.filter(
      (st) => st.region.toLowerCase() === myRegion.toLowerCase()
    );
    // Re-calculate local ranks for current region listing
    finalDisplayList = regionalScholars.map((st, idx) => ({
      ...st,
      rank: idx + 1
    }));
  } else if (activeTier === "school") {
    // Match exact school matching
    const mySchool = (currentProfile.school || "Global Academy High").toLowerCase().trim();
    const schoolScholars = globalRankedScholars.filter(
      (st) => st.school.toLowerCase().trim() === mySchool
    );
    // Re-calculate local ranks for school
    finalDisplayList = schoolScholars.map((st, idx) => ({
      ...st,
      rank: idx + 1
    }));
  }

  // Filter with active search
  const filteredList = finalDisplayList.filter(
    (st) =>
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.school.toLowerCase().includes(search.toLowerCase()) ||
      st.region.toLowerCase().includes(search.toLowerCase())
  );

  // Calculate user regional rank
  const myRegionStr = currentProfile.region || "Americas";
  const regionalScholars = globalRankedScholars.filter(
    (st) => st.region.toLowerCase() === myRegionStr.toLowerCase()
  );
  const myRegionalRankIndex = regionalScholars.findIndex((s) => s.isSelf);
  const myRegionalRank = myRegionalRankIndex !== -1 ? myRegionalRankIndex + 1 : 1;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500 animate-pulse" />
            Prestige Global Leaderboard
          </h2>
          <p className="text-xs text-neutral-550 font-medium">
            Real-time verified student merit matrix. Compare credentials, certifications, and active project scores with scholars worldwide.
          </p>
        </div>
        
        {saveSuccess && (
          <div className="bg-emerald-50 text-emerald-800 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 border border-emerald-100 animate-fade-in font-bold shrink-0">
            <Check className="h-4 w-4" /> Competitor Bio Synced to Cloud!
          </div>
        )}
      </div>

      {/* Dynamic Profile Competitor Setup Panel */}
      <div className="bg-neutral-900 text-white rounded-3xl p-6 relative overflow-hidden shadow-xl border border-neutral-800">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 h-44 w-44 rounded-full bg-blue-600/20 blur-2xl"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 h-28 w-28 rounded-full bg-cyan-500/10 blur-2xl"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-linear-to-tr from-blue-700 to-sky-400 text-white font-black text-xl flex items-center justify-center shadow-lg shrink-0">
              {currentProfile.name ? currentProfile.name.slice(0, 2).toUpperCase() : "ES"}
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-black text-blue-400 tracking-widest block">Logged Competitor Portfolio</span>
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-neutral-800 border border-neutral-700 text-white text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-blue-500 font-bold"
                    placeholder="Your Name"
                  />
                  <input
                    type="text"
                    value={editSchool}
                    onChange={(e) => setEditSchool(e.target.value)}
                    className="bg-neutral-800 border border-neutral-700 text-white text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-blue-500 font-semibold"
                    placeholder="Institution"
                  />
                  <select
                    value={editRegion}
                    onChange={(e) => setEditRegion(e.target.value)}
                    className="bg-neutral-800 border border-neutral-700 text-white text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-blue-500 font-medium"
                  >
                    <option value="Americas">Americas</option>
                    <option value="Asia-Pacific">Asia-Pacific</option>
                    <option value="Europe">Europe</option>
                    <option value="Africa">Africa</option>
                    <option value="Middle East">Middle East</option>
                  </select>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-black tracking-tight">{currentProfile.name || "Anonymous Scholar"}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-350 font-medium">
                    <span className="flex items-center gap-1">
                      <GraduationCap className="h-4 w-4 text-neutral-400" />
                      {currentProfile.school || "Global Academy High"}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                      {currentProfile.region || "Americas"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* User Rankings metrics blocks */}
          <div className="flex items-center gap-4.5">
            <div className="bg-neutral-800/80 border border-neutral-700/50 p-3 rounded-2xl text-center shrink-0 min-w-24">
              <span className="text-[9px] uppercase tracking-wider text-neutral-400 block font-bold">Global Rank</span>
              <span className="text-lg font-black text-yellow-400 tracking-tight">#{myGlobalRank}</span>
            </div>
            
            <div className="bg-neutral-800/80 border border-neutral-700/50 p-3 rounded-2xl text-center shrink-0 min-w-24">
              <span className="text-[9px] uppercase tracking-wider text-neutral-400 block font-bold">Regional Rank</span>
              <span className="text-lg font-black text-sky-400 tracking-tight">#{myRegionalRank}</span>
            </div>

            <div className="bg-neutral-800/80 border border-neutral-700/50 p-3 rounded-2xl text-center shrink-0 min-w-24">
              <span className="text-[9px] uppercase tracking-wider text-neutral-400 block font-bold">Merit Index</span>
              <span className="text-lg font-black text-white tracking-tight flex items-center justify-center gap-0.5">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400 shrink-0" />
                {currentProfile.achievementScore || 0}
              </span>
            </div>

            <div className="shrink-0 pl-1">
              {isEditing ? (
                <button
                  onClick={handleSaveBio}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" /> Save Bio
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl transition-all shadow-md active:scale-95 cursor-pointer border border-neutral-750"
                  title="Configure competitor listing bio"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              )}
            </div>

          </div>

        </div>
      </div>

      {/* Main Boards Section */}
      <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs space-y-5">
        
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Rank table selector tabs */}
          <div className="p-1 bg-neutral-100 rounded-xl flex gap-1 w-full md:w-auto overflow-x-auto shrink-0">
            {[
              { id: "global", label: "Prestige Global Board", icon: Globe },
              { id: "regional", label: `Regional (${myRegionStr})`, icon: TrendingUp },
              { id: "school", label: "My School Board", icon: GraduationCap }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTier(tab.id as any)}
                className={`px-4.5 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shrink-0 select-none ${
                  activeTier === tab.id ? "bg-white text-blue-700 shadow-xs font-extrabold" : "text-neutral-600 hover:text-neutral-950"
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search competitors or institutes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 font-semibold"
            />
          </div>
        </div>

        {/* Current Filter Region Announcement Block */}
        {activeTier === "regional" && (
          <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 flex items-center justify-between text-xs text-blue-900 font-medium">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-600 font-semibold shrink-0" />
              Filtering student profiles residing in geography region: <strong className="font-bold underline">{myRegionStr}</strong>
            </span>
            <span className="text-[10px] text-blue-600 font-bold">Dynamic Filter</span>
          </div>
        )}

        {/* School board informative state */}
        {activeTier === "school" && (
          <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 flex flex-col sm:flex-row gap-2 sm:items-center justify-between text-xs text-indigo-950 font-medium">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
              Matching institution: <strong className="font-extrabold underline">{currentProfile.school || "Global Academy High"}</strong>
            </span>
            <span className="text-[10px] text-indigo-600 font-bold block">
              {filteredList.length <= 1 ? "Classmates Offline - Share portfolio link to compete!" : "Real-time Class Ranking active"}
            </span>
          </div>
        )}

        {/* Competitor Listings Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[650px]">
            <thead>
              <tr className="border-b border-neutral-150 text-neutral-500 font-bold uppercase tracking-wider">
                <th className="py-3 px-4 w-20">Rank</th>
                <th className="py-3 px-4">Competitor</th>
                <th className="py-3 px-4">Institute</th>
                <th className="py-3 px-4">Region</th>
                <th className="py-3 px-4 text-center">Achievements Index</th>
                <th className="py-3 px-4 text-right">Merit Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-400 text-xs">
                    No competitors match the active queries. Adjust your competitor bio parameters or search keys.
                  </td>
                </tr>
              ) : (
                filteredList.map((st) => (
                  <tr
                    key={st.userId}
                    className={`transition-colors ${
                      st.isSelf ? "bg-blue-50/50 hover:bg-blue-50" : "hover:bg-neutral-50/50"
                    }`}
                  >
                    {/* Rank design indicators */}
                    <td className="py-4 px-4 font-black">
                      {st.rank === 1 ? (
                        <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 text-[10px] px-2 py-0.5 rounded-md font-extrabold shadow-sm">🥇 1st</span>
                      ) : st.rank === 2 ? (
                        <span className="inline-flex items-center gap-1 bg-neutral-200 text-neutral-800 text-[10px] px-2 py-0.5 rounded-md font-extrabold shadow-sm">🥈 2nd</span>
                      ) : st.rank === 3 ? (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-md font-extrabold shadow-sm">🥉 3rd</span>
                      ) : (
                        <span className="text-neutral-500 pl-3.5 font-bold">{st.rank}</span>
                      )}
                    </td>

                    {/* Competitor Profile Details */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`h-8 w-8 rounded-full text-xs font-black text-white flex items-center justify-center shadow-xs shrink-0 ${
                          st.isSelf ? "bg-blue-600 border border-blue-400" : "bg-neutral-350"
                        }`}>
                          {st.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                            {st.name}
                            {st.isSelf && (
                              <span className="text-[8px] bg-blue-100 text-blue-700 tracking-wider uppercase font-black px-1.5 py-0.5 rounded-sm shrink-0">
                                You
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-neutral-450 font-semibold block uppercase">Student ID: {st.userId.slice(0, 8)}</span>
                        </div>
                      </div>
                    </td>

                    {/* School/College */}
                    <td className="py-4 px-4 text-neutral-600 font-bold flex items-center gap-1.5 pt-6.5">
                      <GraduationCap className="h-4 w-4 text-neutral-400 shrink-0" />
                      {st.school}
                    </td>

                    {/* Region */}
                    <td className="py-4 px-4 text-neutral-500 font-semibold">
                      <span className="inline-flex items-center gap-1 bg-neutral-100 text-neutral-700 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold">
                        <MapPin className="h-3 w-3 text-neutral-400" />
                        {st.region}
                      </span>
                    </td>

                    {/* Number of Badges / Certificates */}
                    <td className="py-4 px-4 text-center text-neutral-800 font-extrabold text-sm">
                      {st.badgesCerts} units
                    </td>

                    {/* Merit Points */}
                    <td className="py-4 px-4 text-right font-black text-neutral-900">
                      <span className="inline-flex items-center gap-1 text-base text-blue-700">
                        <Star className="h-5 w-5 text-amber-500 fill-amber-500 animate-pulse shrink-0" />
                        {st.points}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
