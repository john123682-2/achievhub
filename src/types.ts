export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  photoURL?: string;
  careerInterests?: string;
  achievementScore: number;
  school?: string;
  badgesCertsCount?: number;
  region?: string;
}

export interface Certificate {
  certificateId: string;
  userId: string;
  title: string;
  organizer: string;
  category: string;
  date?: string;
  level?: "International" | "National" | "Regional" | "Local" | "School";
  skills?: string;
  summary?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface Project {
  projectId: string;
  userId: string;
  title: string;
  description: string;
  category?: string;
  skills?: string;
  projectUrl?: string;
  githubUrl?: string;
  createdAt: string;
}

export interface ActivityLog {
  activityId: string;
  userId: string;
  title: string;
  type: "upload" | "project_created" | "milestone" | "custom";
  timestamp: string;
}

export interface Opportunity {
  id: string;
  title: string;
  type: "Hackathon" | "Olympiad" | "Tech Fest" | "Scholarship" | "Competition";
  organizer: string;
  deadline: string;
  eligibility: string;
  link: string;
  award: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "mentor";
  text: string;
  timestamp: string;
}

export interface AIInsights {
  strongestSkills: string[];
  weakestSkills: string[];
  participationTrends: string;
  collegeReadinessScore: number;
  timelineInsights: { period: string; note: string }[];
  careerRecommendations: string[];
}
