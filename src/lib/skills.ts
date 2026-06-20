import { Certificate, Project, AIInsights } from "../types";

/**
 * Safely parses any skills data (which might be stored as comma-separated strings,
 * arrays of strings, undefined, or other formats) into a clean string array.
 */
export function safeSplitSkills(skills: any): string[] {
  if (!skills) return [];

  // If skills is already an array, clean each element and return
  if (Array.isArray(skills)) {
    return skills
      .map(s => (s && typeof s === "string" ? s.trim() : String(s).trim()))
      .filter(Boolean);
  }

  // If skills is a string, split by comma or other standard separators
  if (typeof skills === "string") {
    return skills
      .split(/[,;|]+/) // support commas, semicolons, or pipes
      .map(s => s.trim())
      .filter(Boolean);
  }

  // Otherwise, coerce to string and fallback
  const coerced = String(skills).trim();
  return coerced ? [coerced] : [];
}

/**
 * Generates local, high-quality, fully dynamic AI-like insights based on the user's certificates and projects.
 * Acts as a rock-solid, resilient fallback if backend fetches or AI model queries hit any transient network errors.
 */
export function getLocalAIInsights(
  certificates: Certificate[],
  projects: Project[],
  careerInterests: string
): AIInsights {
  const certSkills = certificates.flatMap(c => safeSplitSkills(c.skills));
  const projSkills = projects.flatMap(p => safeSplitSkills(p.skills));
  const uniqueSkills = Array.from(new Set([...certSkills, ...projSkills]));

  // 1. Compute a smart Readiness Quotient
  let score = 55; // base score representing baseline scholar entry
  if (certificates.length > 0) score += Math.min(25, certificates.length * 8);
  if (projects.length > 0) score += Math.min(15, projects.length * 5);

  // Add tier weights for International/National awards
  certificates.forEach(c => {
    if (c.level === "International") score += 5;
    else if (c.level === "National") score += 3;
    else if (c.level === "Regional") score += 1;
  });
  score = Math.min(100, score);

  // 2. Map Strongest and Weakest areas
  let strongest = ["Technical Logic", "Applied Engineering"];
  let weakest = ["Community Leadership", "Public Advocacy"];

  if (uniqueSkills.length > 0) {
    strongest = uniqueSkills.slice(0, 3);
    if (strongest.length < 3) {
      const extra = ["Technical Systems", "Information Analytics"].filter(s => !strongest.includes(s));
      strongest = [...strongest, ...extra].slice(0, 3);
    }
  }

  // 3. Trajectory trends summary text
  let participationTrends = "Steady growth in highly specialized academic tracks. Great physical or digital prototype foundation.";
  if (certificates.length === 0 && projects.length === 0) {
    participationTrends = "Dynamic portfolio is clean. Get started by uploading academic certificates or projects to index skill points.";
  } else if (certificates.length > 0 && projects.length === 0) {
    participationTrends = "Stellar certification record! Pair these validated credentials with active software or electrical projects to demonstrate practical mastery.";
  } else if (projects.length > 0 && certificates.length === 0) {
    participationTrends = "Excellent tactile execution on active builds! Back these projects up with verified national/school academic certifications to balance credentials.";
  }

  // 4. Match customized career titles based on user career interest input
  let careerRecommendations = ["Systems Engineer", "Full-Stack Developer", "Technical Specialist"];
  const interestLower = (careerInterests || "").toLowerCase();
  if (interestLower.includes("robot") || interestLower.includes("autonomous") || interestLower.includes("embed")) {
    careerRecommendations = ["Embedded Systems Engineer", "Robotics Controls Architect", "Navigation Specialist"];
  } else if (interestLower.includes("ai") || interestLower.includes("machine") || interestLower.includes("intelligent") || interestLower.includes("generative")) {
    careerRecommendations = ["Machine Learning Engineer", "AI Prompt Specialist", "Data Ops Coordinator"];
  } else if (interestLower.includes("programming") || interestLower.includes("software") || interestLower.includes("code")) {
    careerRecommendations = ["Software Development Lead", "DevOps Cloud Architect", "Interface Engineer"];
  } else if (interestLower.includes("business") || interestLower.includes("entrepreneur") || interestLower.includes("found")) {
    careerRecommendations = ["Tech Product Manager", "Ventures Program Manager", "Startup Operations Director"];
  } else if (interestLower.includes("design") || interestLower.includes("creative") || interestLower.includes("art") || interestLower.includes("ui")) {
    careerRecommendations = ["Interaction UI/UX Designer", "Digital Creative Director", "Frontend Experience Lead"];
  }

  // 5. Timeline milestones extraction
  const timelineInsights = [
    { period: "Initial Phase", note: "Planted foundational analytical and project interests." }
  ];
  if (certificates.length > 0) {
    const mainCert = certificates[0];
    timelineInsights.push({ 
      period: "Milestone", 
      note: `Earned verified certificate for "${mainCert.title}" issued by ${mainCert.organizer}.` 
    });
  }
  if (projects.length > 0) {
    const mainProj = projects[0];
    timelineInsights.push({ 
      period: "Product Launch", 
      note: `Successfully established applied project codebase for "${mainProj.title}" indexing specialized skills.` 
    });
  }

  return {
    strongestSkills: strongest,
    weakestSkills: weakest,
    participationTrends,
    collegeReadinessScore: Math.round(score),
    timelineInsights: timelineInsights.slice(-2),
    careerRecommendations
  };
}
