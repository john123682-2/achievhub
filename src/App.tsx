import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut, User, GoogleAuthProvider } from "firebase/auth";
import { collection, doc, query, where, getDocs, getDoc, setDoc, deleteDoc, addDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, firebaseConfig } from "./lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Award, FileCheck, Code, Play, Star, BookOpen, Clock, 
  Menu, X, LogIn, LogOut, LayoutDashboard, Globe, Compass, 
  Bot, Award as Trophy, FileText, ChevronRight, CheckCircle, Smartphone, Loader2, Grid
} from "lucide-react";

import { UserProfile, Certificate, Project, ActivityLog, AIInsights } from "./types";
import DashboardOverview from "./components/DashboardOverview";
import CertificateUpload from "./components/CertificateUpload";
import ProjectsTracker from "./components/ProjectsTracker";
import RecommendationEngine from "./components/RecommendationEngine";
import AIMentor from "./components/AIMentor";
import Leaderboard from "./components/Leaderboard";
import ResumeBuilder from "./components/ResumeBuilder";
import PortfolioViewer from "./components/PortfolioViewer";
import { getLocalAIInsights } from "./lib/skills";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // App core states
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null);

  // UI state variables
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authError, setAuthError] = useState("");
  const [showTroubleshoot, setShowTroubleshoot] = useState(false);
  
  // Analyzing profile and credentials flags
  const [analyzingProfile, setAnalyzingProfile] = useState(false);

  // Google Workspace States
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isLoadingToken, setIsLoadingToken] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem("achievehub_spreadsheet_id") || "";
  });

  const handleSpreadsheetIdChange = (id: string) => {
    let cleanId = id.trim();
    if (cleanId.includes("docs.google.com/spreadsheets")) {
      const match = cleanId.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (match && match[1]) {
        cleanId = match[1];
      }
    }
    setSpreadsheetId(cleanId);
    localStorage.setItem("achievehub_spreadsheet_id", cleanId);
  };

  // Local state synchronization to localStorage
  useEffect(() => {
    if (profile) {
      localStorage.setItem("achievehub_local_profile", JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("achievehub_local_certs", JSON.stringify(certificates));
  }, [certificates]);

  useEffect(() => {
    localStorage.setItem("achievehub_local_projects", JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("achievehub_local_activities", JSON.stringify(activities));
  }, [activities]);

  // 1. Bypass real Firebase authentication state changes entirely for local offline sandbox setup
  useEffect(() => {
    setCurrentUser(null);
    setGoogleToken(null);
    loadMockPlaygroundData();
    setAuthLoading(false);
  }, []);

  // 2. Fetch specific user records once profile is loaded & verified
  useEffect(() => {
    if (!currentUser) return;

    // Profile real-time listener
    const profileRef = doc(db, "users", currentUser.uid);
    const unsubProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      }
    }, (error) => {
      console.warn("User profile live-sync failed, utilizing read cached profiles.", error);
    });

    // Certificates real-time listener
    const certQuery = query(collection(db, "certificates"), where("userId", "==", currentUser.uid));
    const unsubCerts = onSnapshot(certQuery, (snapshot) => {
      const list: Certificate[] = [];
      snapshot.forEach((doc) => {
        list.push({ certificateId: doc.id, ...doc.data() } as Certificate);
      });
      setCertificates(list);
    }, (error) => {
      console.warn("Certificates onSnapshot failed, using offline fallback.", error);
    });

    // Projects real-time listener
    const projQuery = query(collection(db, "projects"), where("userId", "==", currentUser.uid));
    const unsubProjects = onSnapshot(projQuery, (snapshot) => {
      const list: Project[] = [];
      snapshot.forEach((doc) => {
        list.push({ projectId: doc.id, ...doc.data() } as Project);
      });
      setProjects(list);
    }, (error) => {
      console.warn("Projects onSnapshot failed, using offline fallback.", error);
    });

    // Activities real-time listener
    const actQuery = query(collection(db, "activities"), where("userId", "==", currentUser.uid));
    const unsubAct = onSnapshot(actQuery, (snapshot) => {
      const list: ActivityLog[] = [];
      snapshot.forEach((doc) => {
        list.push({ activityId: doc.id, ...doc.data() } as ActivityLog);
      });
      // Sort activities descending by date
      setActivities(list.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
    }, (error) => {
      console.warn("Activities onSnapshot failed, using offline fallback.", error);
    });

    return () => {
      unsubProfile();
      unsubCerts();
      unsubProjects();
      unsubAct();
    };
  }, [currentUser]);

  // Trigger high quality profile analytics from AI server endpoint
  const handleAnalyzeProfile = async () => {
    setAnalyzingProfile(true);
    let finalData: AIInsights | null = null;

    try {
      const response = await fetch("/api/analyze-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificates,
          projects,
          careerInterests: profile?.careerInterests || "Artificial Intelligence & Software Engineering"
        })
      });
      if (response.ok) {
        const resData = await response.json();
        if (resData.success && resData.data) {
          finalData = resData.data;
        }
      }
    } catch (e) {
      console.warn("AI Server analysis endpoint failed or timed out. Handled gracefully with fallback.", e);
    }

    // Dynamic, resilient fallback if fetch fails or succeeds with empty data
    if (!finalData) {
      finalData = getLocalAIInsights(
        certificates,
        projects,
        profile?.careerInterests || "Artificial Intelligence & Software Engineering"
      );
    }

    if (finalData) {
      setAiInsights(finalData);
      
      // Update user profile achievement score dynamically in Firestore
      const nextScore = finalData.collegeReadinessScore * 5 + (certificates.length * 15) + (projects.length * 20);
      const nextCount = certificates.length + projects.length;
      if (currentUser && profile) {
        const userRef = doc(db, "users", currentUser.uid);
        await setDoc(userRef, { achievementScore: nextScore, badgesCertsCount: nextCount }, { merge: true });
        setProfile(prev => prev ? { ...prev, achievementScore: nextScore, badgesCertsCount: nextCount } : null);
      } else if (profile) {
        // Sync state for demo user
        setProfile(prev => prev ? { ...prev, achievementScore: nextScore, badgesCertsCount: nextCount } : null);
      }
    }

    setAnalyzingProfile(false);
  };

  // Run AI analysis automatically if credentials populate
  useEffect(() => {
    if (certificates.length > 0 || projects.length > 0) {
      const timer = setTimeout(() => {
        handleAnalyzeProfile();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [certificates.length, projects.length]);

  const syncUserProfile = async (firebaseUser: User) => {
    const userRef = doc(db, "users", firebaseUser.uid);
    try {
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setProfile(userSnap.data() as UserProfile);
      } else {
        const initialProfile: UserProfile = {
          userId: firebaseUser.uid,
          name: firebaseUser.displayName || "Elite Scholar",
          email: firebaseUser.email || "student@achievehub.com",
          careerInterests: "Artificial Intelligence, Robotics, Tech Policy & Leadership",
          achievementScore: 80,
          school: "Global Academy High",
          region: "Americas",
          badgesCertsCount: 0
        };
        await setDoc(userRef, initialProfile);
        setProfile(initialProfile);

        // Seed an initial welcome activity
        const actId = `init_${Date.now()}`;
        await setDoc(doc(db, "activities", actId), {
          activityId: actId,
          userId: firebaseUser.uid,
          title: "Setup AchieveHub account.",
          type: "milestone",
          timestamp: new Date().toISOString()
        });
      }
    } catch (e) {
      console.warn("User profile setup in Firestore failed. Using state-driven mock configuration.", e);
      setProfile({
        userId: firebaseUser.uid,
        name: firebaseUser.displayName || "Elite Scholar",
        email: firebaseUser.email || "student@achievehub.com",
        careerInterests: "Robotics and AI Integration Development",
        achievementScore: 80,
        school: "Global Academy High",
        region: "Americas",
        badgesCertsCount: 0
      });
    }
  };

  const loadMockPlaygroundData = () => {
    const savedProfile = localStorage.getItem("achievehub_local_profile");
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      
      const savedCerts = localStorage.getItem("achievehub_local_certs");
      if (savedCerts) setCertificates(JSON.parse(savedCerts));
      
      const savedProjs = localStorage.getItem("achievehub_local_projects");
      if (savedProjs) setProjects(JSON.parse(savedProjs));
      
      const savedActs = localStorage.getItem("achievehub_local_activities");
      if (savedActs) setActivities(JSON.parse(savedActs));
      
      return;
    }

    setProfile({
      userId: "guest",
      name: "Guest Scholar",
      email: "guest@achievehub.com",
      careerInterests: "Artificial Intelligence, Software Engineering & Robotics",
      photoURL: "",
      achievementScore: 0,
      school: "Global Academy High",
      region: "Americas",
      badgesCertsCount: 0
    });

    setCertificates([]);
    setProjects([]);
    setActivities([]);
    setAiInsights(null);
  };

  const seedExampleScholarData = () => {
    const demoProfile: UserProfile = {
      userId: "guest",
      name: "Alex Rivera",
      email: "alex@achievehub.com",
      careerInterests: "Artificial Intelligence, Space Systems & Robotics Engineering",
      photoURL: "",
      achievementScore: 320,
      school: "Thomas Jefferson High School for Science and Technology",
      region: "Americas",
      badgesCertsCount: 3
    };
    
    const demoCerts: Certificate[] = [
      {
        certificateId: "cert_demo_1",
        userId: "guest",
        title: "Introduction to Generative AI",
        category: "Artificial Intelligence",
        organizer: "Google Cloud Skills Boost",
        level: "International",
        date: "2026-02-15",
        skills: "Machine Learning, Deep Learning, GenAI",
        summary: "Introduction to generative AI concepts, large language models, and cloud machine learning framework deployment methodologies.",
        createdAt: new Date().toISOString()
      },
      {
        certificateId: "cert_demo_2",
        userId: "guest",
        title: "Robot Kinematics and Control",
        category: "Robotics",
        organizer: "University of Pennsylvania (Coursera)",
        level: "Regional",
        date: "2026-04-10",
        skills: "MATLAB, System Dynamics, Motion Planning",
        summary: "Rigorous mathematical modeling of mechanical arms, trajectory planning, spatial transforms, and feedback controllers.",
        createdAt: new Date().toISOString()
      }
    ];

    const demoProjects: Project[] = [
      {
        projectId: "proj_demo_1",
        userId: "guest",
        title: "Autonomous Obstacle Avoidance Rover",
        category: "Robotics",
        description: "Designed a physical rover using Arduino and Lidar sensors, programmed real-time collision avoiding behaviors in C++, and integrated simple OpenCV object tracking. Successfully navigated complex mazes and won 2nd place in the Regional Science Congress.",
        skills: "C++, Arduino, Computer Vision, Lidar",
        createdAt: new Date().toISOString()
      }
    ];

    const demoActivities: ActivityLog[] = [
      {
        activityId: "act_demo_1",
        userId: "guest",
        title: "Completed Autonomous Obstacle Avoidance Rover build.",
        type: "project_created",
        timestamp: new Date().toISOString()
      },
      {
        activityId: "act_demo_2",
        userId: "guest",
        title: "Added credential: Introduction to Generative AI",
        type: "upload",
        timestamp: new Date().toISOString()
      }
    ];

    setProfile(demoProfile);
    setCertificates(demoCerts);
    setProjects(demoProjects);
    setActivities(demoActivities);
  };

  // Auth Operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setShowAuthModal(false);
    } catch (err: any) {
      setAuthError(err.message || "Failed to complete authentication standard.");
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleToken(credential.accessToken);
      }
      setShowAuthModal(false);
    } catch (err: any) {
      const isCancellation = 
        err?.code === "auth/popup-closed-by-user" || 
        err?.code === "auth/cancelled-popup-request" ||
        err?.message?.includes("popup-closed-by-user") ||
        err?.message?.includes("cancelled-popup-request");
      
      if (!isCancellation) {
        setAuthError(err.message || "Google popup authentication blocked or aborted.");
      } else {
        console.log("⚡ Suppressed user-cancelled popup authentication exception.");
      }
    }
  };

  const handleConnectGoogle = async () => {
    setIsLoadingToken(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleToken(credential.accessToken);
      } else {
        alert("Authorization completed, but no access token was returned.");
      }
    } catch (err: any) {
      console.error(err);
      const isCancellation = 
        err?.code === "auth/popup-closed-by-user" || 
        err?.code === "auth/cancelled-popup-request" ||
        err?.message?.includes("popup-closed-by-user") ||
        err?.message?.includes("cancelled-popup-request");
      
      if (!isCancellation) {
        alert(err.message || "Google Workspace popups were blocked or canceled.");
      } else {
        console.log("⚡ Suppressed user-cancelled popup authentication alert.");
      }
    } finally {
      setIsLoadingToken(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Signout fail", e);
    }
  };

  // Database additions - Certificates
  const handleUploadCertificate = async (
    cert: Omit<Certificate, "certificateId" | "userId" | "createdAt">
  ) => {
    const id = `cert_${Date.now()}`;
    const userUID = currentUser ? currentUser.uid : "guest";

    const newRecord: Certificate = {
      certificateId: id,
      userId: userUID,
      ...cert,
      createdAt: new Date().toISOString()
    };

    if (currentUser) {
      // Save directly to firestore
      await setDoc(doc(db, "certificates", id), newRecord);
      
      // Seed activity listing
      const logId = `act_${Date.now()}`;
      await setDoc(doc(db, "activities", logId), {
        activityId: logId,
        userId: userUID,
        title: `Added credential: ${cert.title}`,
        type: "upload",
        timestamp: new Date().toISOString()
      });
    } else {
      // State sync for guest
      setCertificates(prev => [...prev, newRecord]);
      const logRecord: ActivityLog = {
        activityId: `act_${Date.now()}`,
        userId: "guest",
        title: `Uploaded credential: ${cert.title}`,
        type: "upload",
        timestamp: new Date().toISOString()
      };
      setActivities(prev => [logRecord, ...prev]);
    }
  };

  const handleImportCertificates = async (
    certs: Omit<Certificate, "certificateId" | "userId" | "createdAt">[]
  ) => {
    const userUID = currentUser ? currentUser.uid : "guest";
    
    // Save each cert
    for (let i = 0; i < certs.length; i++) {
      const cert = certs[i];
      const id = `cert_sync_${Date.now()}_${i}`;
      const newRecord: Certificate = {
        certificateId: id,
        userId: userUID,
        ...cert,
        createdAt: new Date().toISOString()
      };

      if (currentUser) {
        await setDoc(doc(db, "certificates", id), newRecord);
      } else {
        setCertificates(prev => [...prev, newRecord]);
      }
    }

    // Add unified activity log
    const logId = `act_sync_${Date.now()}`;
    const logTitle = `Synchronized ${certs.length} certificates from Google Sheets spreadsheet connection.`;
    
    if (currentUser) {
      await setDoc(doc(db, "activities", logId), {
        activityId: logId,
        userId: userUID,
        title: logTitle,
        type: "upload",
        timestamp: new Date().toISOString()
      });
    } else {
      const logRecord: ActivityLog = {
        activityId: logId,
        userId: "guest",
        title: logTitle,
        type: "upload",
        timestamp: new Date().toISOString()
      };
      setActivities(prev => [logRecord, ...prev]);
    }
  };

  const handleDeleteCertificate = async (id: string) => {
    if (currentUser) {
      await deleteDoc(doc(db, "certificates", id));
    } else {
      setCertificates(prev => prev.filter(c => c.certificateId !== id));
    }
  };

  // Projects Addition
  const handleCreateProject = async (
    project: Omit<Project, "projectId" | "userId" | "createdAt">
  ) => {
    const id = `proj_${Date.now()}`;
    const userUID = currentUser ? currentUser.uid : "guest";

    const newPrj: Project = {
      projectId: id,
      userId: userUID,
      ...project,
      createdAt: new Date().toISOString()
    };

    if (currentUser) {
      await setDoc(doc(db, "projects", id), newPrj);
      const logId = `act_${Date.now()}`;
      await setDoc(doc(db, "activities", logId), {
        activityId: logId,
        userId: userUID,
        title: `Created applied project: ${project.title}`,
        type: "project_created",
        timestamp: new Date().toISOString()
      });
    } else {
      setProjects(prev => [...prev, newPrj]);
      const logRecord: ActivityLog = {
        activityId: `act_${Date.now()}`,
        userId: "guest",
        title: `Completed applied build: ${project.title}`,
        type: "project_created",
        timestamp: new Date().toISOString()
      };
      setActivities(prev => [logRecord, ...prev]);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (currentUser) {
      await deleteDoc(doc(db, "projects", id));
    } else {
      setProjects(prev => prev.filter(p => p.projectId !== id));
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center font-sans">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 text-blue-600 animate-spin mx-auto" />
          <h1 className="text-lg font-black text-neutral-800 tracking-tight">Accessing Secure Gateway...</h1>
          <p className="text-xs text-neutral-400">Verifying credentials and compiling workspace boards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-neutral-900 font-sans selection:bg-blue-500 selection:text-white flex flex-col justify-between">
      
      {/* 1. Global Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-100 flex items-center justify-between px-6 py-4.5 print:hidden">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-linear-to-tr from-blue-700 to-sky-400 text-white flex items-center justify-center shadow-md">
            <Award className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="font-black text-sm tracking-tight text-neutral-950 block">AchieveHub</span>
            <span className="text-[10px] text-blue-600 font-extrabold tracking-widest uppercase">Student Prestige Engine</span>
          </div>
        </div>

        {/* Desktop tab links */}
        <nav className="hidden xl:flex items-center gap-1.5 text-xs text-neutral-600 font-bold">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "certificates", label: "Credentials Gallery", icon: FileCheck },
            { id: "projects", label: "Project Forge", icon: Code },
            { id: "advisor", label: "Opportunities Advisor", icon: Compass },
            { id: "mentor", label: "AI Mentor", icon: Bot },
            { id: "leaderboard", label: "Global Leaders", icon: Trophy },
            { id: "resume", label: "Resume Forge", icon: FileText },
            { id: "portfolio", label: "My Portfolio", icon: Globe },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                activeTab === tab.id ? "bg-blue-50 text-blue-700 font-extrabold" : "hover:bg-neutral-50 hover:text-neutral-950"
              }`}
            >
              <tab.icon className="h-4 w-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Auth settings */}
        <div className="hidden xl:flex items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs font-black block text-neutral-800">{profile?.name || "Local Scholar"}</span>
              <span className="text-[9px] font-semibold text-neutral-400 block">Personal Sandbox Session</span>
            </div>
          </div>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center xl:hidden gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 px-2 border border-neutral-200 text-neutral-750 rounded-lg"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="xl:hidden bg-white border-b border-neutral-150 p-4 space-y-4 sticky top-[68px] z-30 print:hidden"
          >
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                { id: "certificates", label: "Credentials", icon: FileCheck },
                { id: "projects", label: "Projects", icon: Code },
                { id: "advisor", label: "Opportunities", icon: Compass },
                { id: "mentor", label: "AI Mentor", icon: Bot },
                { id: "leaderboard", label: "Leaderboard", icon: Trophy },
                { id: "resume", label: "Resumes", icon: FileText },
                { id: "portfolio", label: "Portfolio", icon: Globe },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${
                    activeTab === tab.id ? "bg-blue-50 text-blue-700" : "hover:bg-neutral-50"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-neutral-100 flex flex-col gap-2">
              <div className="text-sm">
                <span className="font-extrabold text-neutral-800 block">{profile?.name || "Local Scholar"}</span>
                <span className="text-xs text-neutral-400 block">Offline Sandbox</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main Page Sections & Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-8 min-h-[82vh]">
        
        {/* LANDING PAGE HERO IF USER FIRST TIME OR WANT TO LEARN MORE */}
        {activeTab === "dashboard" && certificates.length === 0 && projects.length === 0 && (
          <div className="bg-white border border-neutral-150 p-6 md:p-12 rounded-3xl shadow-sm text-center space-y-6 max-w-4xl mx-auto print:hidden">
            <div className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest leading-loose">
              <Sparkles className="h-3 w-3 text-blue-600 animate-pulse fill-blue-600" />
              Introducing AchieveHub
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-neutral-900 leading-tight tracking-tight max-w-2xl mx-auto">
              Your Achievements Deserve More Than a <span className="text-blue-700">Folder</span>.
            </h1>
            
            <p className="text-neutral-550 max-w-2xl mx-auto text-sm md:text-base font-medium leading-relaxed">
              Upload certificates, track progress, discover prestigious academic opportunities, and build a world-class student profile and portfolio with AI.
            </p>

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setActiveTab("certificates")}
                className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white font-black rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Upload First Certificate
              </button>
              <button
                onClick={() => {
                  seedExampleScholarData();
                }}
                className="px-5 py-3 bg-neutral-105 hover:bg-neutral-200 text-neutral-750 font-bold rounded-xl text-xs transition-colors cursor-pointer border border-neutral-200 shadow-xs"
              >
                Seed Example Achievements
              </button>
            </div>
          </div>
        )}

        {/* Active view layout routing */}
        <div className="min-h-[50vh]">
          {activeTab === "dashboard" && profile && (
            <DashboardOverview
              profile={profile}
              certificates={certificates}
              projects={projects}
              activities={activities}
              aiInsights={aiInsights}
              onNavigate={(tab) => setActiveTab(tab)}
              onAnalyzeProfile={handleAnalyzeProfile}
              analyzingProfile={analyzingProfile}
            />
          )}

          {activeTab === "certificates" && (
            <CertificateUpload
              certificates={certificates}
              onUpload={handleUploadCertificate}
              onDelete={handleDeleteCertificate}
              loading={analyzingProfile}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsTracker
              projects={projects}
              onCreate={handleCreateProject}
              onDelete={handleDeleteProject}
            />
          )}

          {activeTab === "advisor" && (
            <RecommendationEngine
              careerInterests={profile?.careerInterests || "Applied Software Engineer"}
            />
          )}


          {activeTab === "mentor" && profile && (
            <AIMentor
              profile={profile}
              certificates={certificates}
              projects={projects}
            />
          )}

          {activeTab === "leaderboard" && profile && (
            <Leaderboard 
              currentProfile={profile} 
              onUpdateProfile={async (updates) => {
                if (currentUser) {
                  try {
                    const userRef = doc(db, "users", currentUser.uid);
                    await setDoc(userRef, updates, { merge: true });
                  } catch (e) {
                    console.error("Firestore user update failed.", e);
                  }
                } else {
                  setProfile(prev => prev ? { ...prev, ...updates } : null);
                }
              }}
            />
          )}

          {activeTab === "resume" && profile && (
            <ResumeBuilder
              profile={profile}
              certificates={certificates}
              projects={projects}
            />
          )}

          {activeTab === "portfolio" && profile && (
            <PortfolioViewer
              profile={profile}
              certificates={certificates}
              projects={projects}
            />
          )}
        </div>

      </main>

      {/* 3. Global Footer copyright and badge */}
      <footer className="bg-white border-t border-neutral-100 py-6 text-center text-[11px] text-neutral-450 font-medium print:hidden">
        <p>&copy; 2026 AchieveHub. Built by students, fueled by Gemini. All rights reserved.</p>
        <p className="mt-1 text-[10px] text-blue-500 font-bold">Secure Cloud Enclave Active &middot; Enterprise Grade Sandbox</p>
      </footer>

    </div>
  );
}
