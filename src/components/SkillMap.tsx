import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, 
  Code, 
  Sparkles, 
  ChevronRight, 
  Target, 
  Milestone, 
  BookOpen, 
  TrendingUp, 
  Info,
  Clock,
  Layers,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Certificate, Project, UserProfile, AIInsights } from "../types";

// Types for nodes and edges
interface Node {
  id: string;
  label: string;
  type: "achievement" | "skill" | "career";
  subtext: string;
  status: "completed" | "active" | "target";
  iconName: "award" | "code" | "sparkles" | "target" | "skills" | "layers";
}

interface Edge {
  from: string;
  to: string;
}

interface LearningPathStep {
  title: string;
  duration: string;
  description: string;
  resources: string[];
  skillsToMaster: string[];
}

interface NodeDetails {
  nodeId: string;
  title: string;
  roleDescription: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  estimatedTime: string;
  pathSteps: LearningPathStep[];
  mentorAdvice: string;
}

interface SkillMapProps {
  profile: UserProfile;
  certificates: Certificate[];
  projects: Project[];
  aiInsights: AIInsights | null;
}

export default function SkillMap({ profile, certificates, projects, aiInsights }: SkillMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Interactive States
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<Record<string, { x: number; y: number }>>({});
  const [isGeneratingPath, setIsGeneratingPath] = useState(false);
  const [aiCustomPath, setAiCustomPath] = useState<NodeDetails | null>(null);
  const [pathGenerationError, setPathGenerationError] = useState<string | null>(null);

  // 1. Career recommendation paths list
  const careerInterestsList = useMemo(() => {
    const list: string[] = [];
    if (profile.careerInterests) {
      profile.careerInterests.split(/[,,;]/).forEach(item => {
        const trimmed = item.trim();
        if (trimmed && !list.includes(trimmed)) list.push(trimmed);
      });
    }
    if (aiInsights?.careerRecommendations) {
      aiInsights.careerRecommendations.forEach(item => {
        if (item && !list.includes(item)) list.push(item);
      });
    }
    // Safeguard / fallback career goals
    if (list.length === 0) {
      list.push("Full Stack Software Architect", "AI & Intelligent Systems Engineer", "Competitive Coding Specialist");
    }
    return list.slice(0, 3); // Max 3 career destination nodes to maintain clean presentation
  }, [profile.careerInterests, aiInsights]);

  // 2. Define standard list of map skills to map logical pathways
  const availableCoreSkills = useMemo(() => {
    return [
      { name: "Full-Stack Web Architectatures", desc: "Express, React, server configuration, Cloud run" },
      { name: "AI & Neural Processing Foundations", desc: "TensorFlow, computer vision, Gemini API" },
      { name: "Dynamic Algorithms & Spatial Logic", desc: "Search mechanics, complexity constraints" },
      { name: "UI/UX & Interactive Design System", desc: "Typography scaling, Figma structures, layout metrics" }
    ];
  }, []);

  // 3. Assemble dynamic Node items
  const { nodes, edges, skillToAchievementsMap, skillToCareersMap } = useMemo(() => {
    const listNodes: Node[] = [];
    const listEdges: Edge[] = [];
    
    // Map tracking associations
    const sToA: Record<string, string[]> = {};
    const sToC: Record<string, string[]> = {};

    // Helper to determine skill category matches
    const identifyCoreSkillAndAddAsso = (achId: string, title?: string, category?: string, skillsStr?: string) => {
      const searchSpace = `${title || ""} ${category || ""} ${skillsStr || ""}`.toLowerCase();
      
      let matchedSkill = "";
      if (searchSpace.includes("artificial") || searchSpace.includes("intelligence") || searchSpace.includes("ml") || searchSpace.includes("tensor") || searchSpace.includes("opencv") || searchSpace.includes("vision") || searchSpace.includes("gemini") || searchSpace.includes("robotic")) {
        matchedSkill = "AI & Neural Processing Foundations";
      } else if (searchSpace.includes("design") || searchSpace.includes("ux") || searchSpace.includes("ui") || searchSpace.includes("figma") || searchSpace.includes("tailwind") || searchSpace.includes("typography")) {
        matchedSkill = "UI/UX & Interactive Design System";
      } else if (searchSpace.includes("competitive") || searchSpace.includes("leetcode") || searchSpace.includes("codeforce") || searchSpace.includes("algorithm") || searchSpace.includes("math") || searchSpace.includes("logic")) {
        matchedSkill = "Dynamic Algorithms & Spatial Logic";
      } else {
        matchedSkill = "Full-Stack Web Architectatures";
      }

      if (!sToA[matchedSkill]) sToA[matchedSkill] = [];
      sToA[matchedSkill].push(achId);
      return matchedSkill;
    };

    // A. Add Completed Achievement Nodes (Certs first, then Projects)
    // Limit to prevent cluttering the visual graph
    const filteredCerts = certificates.slice(0, 3);
    const filteredProj = projects.slice(0, 3);

    filteredCerts.forEach(cert => {
      const nodeId = `cert-${cert.certificateId}`;
      listNodes.push({
        id: nodeId,
        label: cert.title,
        type: "achievement",
        subtext: cert.organizer || "Certificate",
        status: "completed",
        iconName: "award"
      });
      identifyCoreSkillAndAddAsso(nodeId, cert.title, cert.category, cert.skills);
    });

    filteredProj.forEach(proj => {
      const nodeId = `proj-${proj.projectId}`;
      listNodes.push({
        id: nodeId,
        label: proj.title,
        type: "achievement",
        subtext: proj.category || "Personal Project",
        status: "completed",
        iconName: "code"
      });
      identifyCoreSkillAndAddAsso(nodeId, proj.title, proj.category, proj.skills);
    });

    // If zero achievements loaded, seed a default welcoming milestone
    if (listNodes.length === 0) {
      const parentNodeId = "seed-starting";
      listNodes.push({
        id: parentNodeId,
        label: "Primary Academic Setup",
        type: "achievement",
        subtext: "Verified Registration Badge",
        status: "completed",
        iconName: "award"
      });
      if (!sToA["Full-Stack Web Architectatures"]) sToA["Full-Stack Web Architectatures"] = [];
      sToA["Full-Stack Web Architectatures"].push(parentNodeId);
    }

    // B. Add Skill Nodes
    availableCoreSkills.forEach(skill => {
      const nodeId = `skill-${skill.name.replace(/\s+/g, "-")}`;
      
      // Determine if active (has at least one completed achievement connected)
      const hasAchievements = sToA[skill.name] && sToA[skill.name].length > 0;
      
      listNodes.push({
        id: nodeId,
        label: skill.name,
        type: "skill",
        subtext: skill.desc,
        status: hasAchievements ? "completed" : "active",
        iconName: "skills"
      });

      // Add actual edge lines from completed achievements to skill nodes
      if (sToA[skill.name]) {
        sToA[skill.name].forEach(achId => {
          listEdges.push({ from: achId, to: nodeId });
        });
      }

      // Associate skill node to career destinations logically
      careerInterestsList.forEach(careerGoal => {
        const goalLower = careerGoal.toLowerCase();
        const skillLower = skill.name.toLowerCase();
        
        let match = false;
        if (skillLower.includes("neural") && (goalLower.includes("machine") || goalLower.includes("ai") || goalLower.includes("intelligent") || goalLower.includes("data"))) {
          match = true;
        } else if (skillLower.includes("ux") && (goalLower.includes("design") || goalLower.includes("user") || goalLower.includes("frontend") || goalLower.includes("interactive"))) {
          match = true;
        } else if (skillLower.includes("algorithms") && (goalLower.includes("competitive") || goalLower.includes("software") || goalLower.includes("game") || goalLower.includes("algorithm"))) {
          match = true;
        } else if (skillLower.includes("web") && (goalLower.includes("architect") || goalLower.includes("web") || goalLower.includes("full") || goalLower.includes("cloud") || goalLower.includes("engineer"))) {
          match = true;
        } else if (goalLower.includes("specialist") || goalLower.includes("architect") || goalLower.includes("scientist")) {
          // General mapping helper for other broad careers
          match = skillLower.includes("web") || skillLower.includes("logic");
        }

        if (match) {
          if (!sToC[skill.name]) sToC[skill.name] = [];
          sToC[skill.name].push(careerGoal);
        }
      });

      // Connect skill node to matching career goals
      if (sToC[skill.name]) {
        sToC[skill.name].forEach(careerGoal => {
          const targetCareerNodeId = `career-${careerGoal.replace(/\s+/g, "-")}`;
          listEdges.push({ from: nodeId, to: targetCareerNodeId });
        });
      }
    });

    // C. Add Career Destination Nodes
    careerInterestsList.forEach(goal => {
      const nodeId = `career-${goal.replace(/\s+/g, "-")}`;
      listNodes.push({
        id: nodeId,
        label: goal,
        type: "career",
        subtext: "Target Destination Vector",
        status: "target",
        iconName: "target"
      });
    });

    return { 
      nodes: listNodes, 
      edges: listEdges,
      skillToAchievementsMap: sToA,
      skillToCareersMap: sToC
    };
  }, [certificates, projects, careerInterestsList, availableCoreSkills]);

  // Coordinates system calculation
  const updateCoordinates = () => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const coords: Record<string, { x: number; y: number }> = {};
    
    // Find all node items
    const nodeElements = containerRef.current.querySelectorAll("[data-node-id]");
    nodeElements.forEach((el) => {
      const nodeId = el.getAttribute("data-node-id");
      if (nodeId) {
        const rect = el.getBoundingClientRect();
        coords[nodeId] = {
          x: (rect.left + rect.width / 2) - containerRect.left,
          y: (rect.top + rect.height / 2) - containerRect.top,
        };
      }
    });
    setCoordinates(coords);
  };

  useEffect(() => {
    updateCoordinates();
    
    // Bind ResizeObserver to survive layout flows
    const observer = new ResizeObserver(() => {
      updateCoordinates();
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    // Fallback trigger
    window.addEventListener("resize", updateCoordinates);
    const id = setTimeout(updateCoordinates, 600);
    
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateCoordinates);
      clearTimeout(id);
    };
  }, [nodes]);

  // Helper to trace highlighted edges/connections
  const highlightedEdges = useMemo(() => {
    if (!selectedNode && !hoveredNode) return [];
    const activeId = hoveredNode || selectedNode;
    
    const highlighted: { from: string; to: string }[] = [];
    
    // Find matching connection lines starting from activeId or ending at activeId
    edges.forEach(edge => {
      if (edge.from === activeId || edge.to === activeId) {
        highlighted.push(edge);
        
        // Also secondary connection trace logic: Cert -> Skill -> Career
        if (edge.from === activeId) {
          const secondary = edges.filter(e => e.from === edge.to);
          highlighted.push(...secondary);
        } else if (edge.to === activeId) {
          const secondary = edges.filter(e => e.to === edge.from);
          highlighted.push(...secondary);
        }
      }
    });

    return highlighted;
  }, [edges, selectedNode, hoveredNode]);

  // Heuristic mock learning paths generator (offline fallback simulation)
  const generateStaticPath = (nodeId: string, title: string, type: string): NodeDetails => {
    let roleDescription = "Focuses on building robust solutions combining academic concepts with professional benchmarks.";
    let difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert" = "Intermediate";
    let estimatedTime = "4 - 6 Weeks";
    let mentorAdvice = "Ensure you map this milestone to recognized student events and store your repositories publicly on GitHub to enrich your portfolio score.";
    let pathSteps: LearningPathStep[] = [];

    if (type === "career") {
      roleDescription = `Mastering the critical competencies, advanced system architectures, and credential benchmarks to qualify as a professional ${title}.`;
      difficulty = "Advanced";
      estimatedTime = "6 - 12 Months";
      mentorAdvice = "Aligning your completed scholastic research with specialized cloud qualifications makes your profile stand out during elite college admissions.";
      pathSteps = [
        {
          title: "Verify Core Educational Foundations",
          duration: "1 - 2 Months",
          description: "Solidify theory, algorithms, and key system properties. Enroll in collegiate pathways or top-tier technical training courses.",
          resources: ["Coursera: Advanced Engineering Systems", "MIT OpenCourseWare: Systems & Design"],
          skillsToMaster: ["System Architecture", "Scalable System Orchestration"]
        },
        {
          title: "Deploy a High-Impact Public Capstone Project",
          duration: "2 - 3 Months",
          description: "Build an active, secure, full-scale repository that displays your capability to execute practical engineering design.",
          resources: ["GitHub Student Developer Pack guide", "Advanced API Integrations"],
          skillsToMaster: ["Full-Stack deployment", "CI/CD automated testing integration"]
        },
        {
          title: "Secure Recognized Credentials & Certifications",
          duration: "1 - 2 Months",
          description: "Take professional level certification exams from leading authorities (like Google, AWS, or competitive federations) to verify your credentials.",
          resources: ["Google Associate Cloud Engineer syllabus", "AWS Solutions Architect training paths"],
          skillsToMaster: ["Production Grade Security", "Global deployment latency handling"]
        }
      ];
    } else if (type === "skill") {
      roleDescription = `Detailed competence blueprint for ${title} to bridge current student activities with target professions.`;
      difficulty = "Intermediate";
      estimatedTime = "3 - 5 Weeks";
      pathSteps = [
        {
          title: "Establish Foundational Knowledge Blocks",
          duration: "2 Weeks",
          description: "Dive deep into core documentations, API libraries, and responsive state frameworks.",
          resources: ["Official Documentation", "MDN Web & Technical Reference Guides"],
          skillsToMaster: ["Execution Mechanics", "Core Framework Setup"]
        },
        {
          title: "Complete 3 Guided Coding Drills",
          duration: "2 Weeks",
          description: "Build focused miniature projects targeted at specific engineering bottlenecks.",
          resources: ["Hackathon sandbox utilities", "Interactive coding libraries"],
          skillsToMaster: ["Asynchronous processes", "Data visualization rendering"]
        }
      ];
    } else {
      // Achievements node roadmap items
      roleDescription = `Expanding your completed milestone "${title}" to create deeper professional opportunities.`;
      difficulty = "Beginner";
      estimatedTime = "2 Weeks";
      pathSteps = [
        {
          title: "Refactor Completed Project Code",
          duration: "1 Week",
          description: "Review structural spacing, optimize computational algorithms, and document all repository methods.",
          resources: ["Clean Code manual", "Google technical standards guide"],
          skillsToMaster: ["Code refinement", "Technical communication standards"]
        },
        {
          title: "Integrate with a Recognized Hackathon Ecosystem",
          duration: "1 Week",
          description: "Submit this milestone as a proof-of-concept entry to a regional student competition/event.",
          resources: ["Devpost opportunities matchers", "Regional science events calendar"],
          skillsToMaster: ["Community positioning", "Pitching technical solutions"]
        }
      ];
    }

    return {
      nodeId,
      title,
      roleDescription,
      difficulty,
      estimatedTime,
      pathSteps,
      mentorAdvice
    };
  };

  const handleNodeClick = async (node: Node) => {
    setSelectedNode(node.id);
    setIsGeneratingPath(true);
    setPathGenerationError(null);
    setAiCustomPath(null);

    // Call server to generate tailored path based on node details and profile metrics
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              text: `Generate a structured, professional, step-by-step student learning roadmap for the milestone node "${node.label}" (Type: ${node.type}, Subtext: ${node.subtext}). The student has ${certificates.length} certificates and ${projects.length} academic projects recorded on their profile, with career goals centered on ${careerInterestsList.join(", ")}. Provide output in clean readable form with difficulty estimate, estimated duration, 2-3 progressive timeline stages containing resources, specific skills to focus, and a valuable mentor tip.`
            }
          ]
        })
      });

      if (response.ok) {
        const body = await response.json();
        const reply = body.reply || "";
        
        // Parse the dynamic mentor chat response, fallback smoothly if parsed string lacks structure
        const steps: LearningPathStep[] = [];
        let difficultyValue: "Beginner" | "Intermediate" | "Advanced" | "Expert" = node.type === "career" ? "Advanced" : "Intermediate";
        let durationValue = node.type === "career" ? "6 - 12 Months" : "4 Weeks";
        let overview = `AI Recommendation for ${node.label}, customized for student ${profile.name}.`;
        let tip = "Ensure your code repository contains documentation and is mapped cleanly into your digital portfolio.";

        // Attempt basic heuristic parsers for lines
        const lines = reply.split("\n");
        let currentStep: Partial<LearningPathStep> | null = null;

        lines.forEach((line: string) => {
          const cleanLine = line.trim();
          if (!cleanLine) return;

          if (cleanLine.toLowerCase().includes("difficulty:")) {
            if (cleanLine.toLowerCase().includes("expert")) difficultyValue = "Expert";
            else if (cleanLine.toLowerCase().includes("advanced")) difficultyValue = "Advanced";
            else if (cleanLine.toLowerCase().includes("beginner")) difficultyValue = "Beginner";
            else difficultyValue = "Intermediate";
          } else if (cleanLine.toLowerCase().includes("duration:") || cleanLine.toLowerCase().includes("estimated time:")) {
            const match = cleanLine.match(/:\s*(.*)/);
            if (match) durationValue = match[1];
          } else if (cleanLine.toLowerCase().includes("mentor tip:") || cleanLine.toLowerCase().includes("tip:") || cleanLine.toLowerCase().includes("advice:")) {
            const match = cleanLine.match(/:\s*(.*)/);
            if (match) tip = match[1];
          } else if (cleanLine.match(/^\d+\.\s+\*\*([^*]+)\*\*/)) {
            // Stage title line match
            if (currentStep) {
              steps.push(currentStep as LearningPathStep);
            }
            const match = cleanLine.match(/^\d+\.\s+\*\*([^*]+)\*\*(.*)/);
            currentStep = {
              title: match ? match[1].trim() : "Next Stage Milestone",
              description: match && match[2] ? match[2].replace(/^[-:\s]+/, "").trim() : "Continue growing core engineering focus",
              duration: "2-3 weeks",
              resources: ["Online documentation & reference platforms"],
              skillsToMaster: []
            };
          } else if (currentStep) {
            if (cleanLine.toLowerCase().includes("resource") || cleanLine.toLowerCase().includes("link")) {
              const cleaned = cleanLine.replace(/^[-\s*]+/g, "").trim();
              currentStep.resources?.push(cleaned);
            } else if (cleanLine.toLowerCase().includes("skills to master") || cleanLine.toLowerCase().includes("skill:")) {
              const cleaned = cleanLine.replace(/^[-\s*]+/g, "").trim();
              currentStep.skillsToMaster?.push(cleaned);
            } else if (cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
              const cleaned = cleanLine.replace(/^[-\s*]+/g, "").trim();
              currentStep.description += " " + cleaned;
            }
          }
        });

        // Add remaining step
        if (currentStep) {
          steps.push(currentStep as LearningPathStep);
        }

        // Fill default steps if parsing didn't create structured lists
        if (steps.length === 0) {
          const staticFallback = generateStaticPath(node.id, node.label, node.type);
          setAiCustomPath({
            ...staticFallback,
            mentorAdvice: reply.slice(0, 400) + (reply.length > 400 ? "..." : "")
          });
        } else {
          setAiCustomPath({
            nodeId: node.id,
            title: node.label,
            roleDescription: overview,
            difficulty: difficultyValue,
            estimatedTime: durationValue,
            pathSteps: steps.slice(0, 3),
            mentorAdvice: tip
          });
        }
      } else {
        throw new Error("Server responded with unsuccessful status");
      }
    } catch (err: any) {
      console.warn("Skill path generation fallback active:", err);
      // Fallback seamlessly to the mock learning path generator
      const staticFallback = generateStaticPath(node.id, node.label, node.type);
      setAiCustomPath(staticFallback);
    } finally {
      setIsGeneratingPath(false);
    }
  };

  const activeNodeDetails = useMemo(() => {
    if (!selectedNode) return null;
    const nodeObj = nodes.find(n => n.id === selectedNode);
    if (!nodeObj) return null;

    if (aiCustomPath && aiCustomPath.nodeId === selectedNode) return aiCustomPath;
    return generateStaticPath(nodeObj.id, nodeObj.label, nodeObj.type);
  }, [selectedNode, nodes, aiCustomPath]);

  return (
    <div className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-xs space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-neutral-100 pb-5">
        <div>
          <h3 className="font-extrabold text-neutral-950 text-xl flex items-center gap-2">
            <Layers className="text-blue-600 h-5.5 w-5.5" />
            Interactive Career Pathway Graph
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Visual network showing dependencies connecting your certifications & projects to technical skills & active career vectors.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-600 animate-pulse"></span>
          <span className="text-xs font-semibold text-blue-800 bg-blue-50 px-3 py-1 rounded-full">AI Core Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph Canvas Block */}
        <div className="lg:col-span-2 flex flex-col justify-between">
          <div className="border border-neutral-200/80 bg-neutral-50/50 rounded-2xl p-5 relative overflow-hidden" ref={containerRef} style={{ minHeight: "450px" }}>
            
            {/* SVG Connecting Lines Canvas Overlay */}
            <svg className="absolute inset-0 pointer-events-none w-full h-full z-0">
              {/* Draw default base paths */}
              {edges.map((edge, idx) => {
                const start = coordinates[edge.from];
                const end = coordinates[edge.to];
                if (!start || !end) return null;

                const isHighlighted = highlightedEdges.some(
                  h => h.from === edge.from && h.to === edge.to
                );

                return (
                  <g key={`edge-${idx}`}>
                    {/* Shadow outline */}
                    <path
                      d={`M ${start.x} ${start.y} C ${(start.x + end.x) / 2} ${start.y}, ${(start.x + end.x) / 2} ${end.y}, ${end.x} ${end.y}`}
                      fill="none"
                      stroke={isHighlighted ? "rgba(37, 99, 235, 0.45)" : "#e5e7eb"}
                      strokeWidth={isHighlighted ? 4 : 1.5}
                      className="transition-all duration-300"
                    />
                    {/* Main path */}
                    <path
                      d={`M ${start.x} ${start.y} C ${(start.x + end.x) / 2} ${start.y}, ${(start.x + end.x) / 2} ${end.y}, ${end.x} ${end.y}`}
                      fill="none"
                      stroke={isHighlighted ? "#2563eb" : "#d1d5db"}
                      strokeWidth={isHighlighted ? 2.5 : 1.2}
                      strokeDasharray={isHighlighted ? "none" : edge.from.startsWith("skill") ? "4 4" : "none"}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Nodes Grid System by Type columns */}
            <div className="grid grid-cols-3 gap-4 relative z-10 w-full h-full">
              
              {/* Column 1: Completed Achievements */}
              <div className="flex flex-col gap-5 justify-center">
                <span className="text-[10px] font-black text-neutral-400 tracking-wider uppercase block text-center mb-2">My Milestones</span>
                {nodes.filter(n => n.type === "achievement").map(node => {
                  const isSelected = selectedNode === node.id;
                  const isHovered = hoveredNode === node.id;
                  const isHighlighted = isSelected || isHovered || highlightedEdges.some(h => h.from === node.id || h.to === node.id);

                  return (
                    <motion.div
                      key={node.id}
                      data-node-id={node.id}
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => handleNodeClick(node)}
                      className={`p-3 rounded-xl border cursor-pointer select-none transition-all duration-250 flex flex-col items-center text-center gap-1.5 shadow-sm hover:translate-y-[-2px] relative ${
                        isSelected 
                          ? "bg-teal-500 text-white border-teal-600 ring-2 ring-teal-500/30" 
                          : isHighlighted
                          ? "bg-teal-50 border-teal-300 text-teal-900" 
                          : "bg-white border-neutral-200/90 hover:border-teal-300 text-neutral-800"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? "bg-white/20 text-white" : "bg-teal-50 text-teal-700"}`}>
                        {node.iconName === "award" ? <Award className="h-4 w-4" /> : <Code className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-tight line-clamp-2 leading-tight">{node.label}</p>
                        <span className={`text-[8px] block mt-0.5 font-medium ${isSelected ? "text-teal-100" : "text-neutral-400"}`}>{node.subtext}</span>
                      </div>
                      
                      <div className="absolute top-1 right-1">
                        <CheckCircle2 className={`h-3 w-3 ${isSelected ? "text-white" : "text-teal-600 fill-teal-50"}`} />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Column 2: Extracted Core Skills */}
              <div className="flex flex-col gap-5 justify-center">
                <span className="text-[10px] font-black text-neutral-400 tracking-wider uppercase block text-center mb-2">Mastery Domain</span>
                {nodes.filter(n => n.type === "skill").map(node => {
                  const isSelected = selectedNode === node.id;
                  const isHovered = hoveredNode === node.id;
                  const isHighlighted = isSelected || isHovered || highlightedEdges.some(h => h.from === node.id || h.to === node.id);

                  return (
                    <motion.div
                      key={node.id}
                      data-node-id={node.id}
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => handleNodeClick(node)}
                      className={`p-3 rounded-xl border cursor-pointer select-none transition-all duration-250 flex flex-col items-center text-center gap-1.5 shadow-sm hover:translate-y-[-2px] relative ${
                        isSelected 
                          ? "bg-blue-600 text-white border-blue-700 ring-2 ring-blue-500/30" 
                          : isHighlighted
                          ? "bg-blue-50 border-blue-300 text-blue-900" 
                          : "bg-white border-neutral-200/95 hover:border-blue-300 text-neutral-800"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? "bg-white/20 text-white" : "bg-blue-50 text-blue-600"}`}>
                        <TrendingUp className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-tight line-clamp-2 leading-tight">{node.label}</p>
                        <span className={`text-[8px] block mt-0.5 font-medium ${isSelected ? "text-blue-100" : "text-neutral-400"}`}>
                          {node.status === "completed" ? "✅ Skills Active" : "⚡ Path Open"}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Column 3: Aspirational Career Target */}
              <div className="flex flex-col gap-5 justify-center">
                <span className="text-[10px] font-black text-neutral-400 tracking-wider uppercase block text-center mb-2">Career Goal</span>
                {nodes.filter(n => n.type === "career").map(node => {
                  const isSelected = selectedNode === node.id;
                  const isHovered = hoveredNode === node.id;
                  const isHighlighted = isSelected || isHovered || highlightedEdges.some(h => h.from === node.id || h.to === node.id);

                  return (
                    <motion.div
                      key={node.id}
                      data-node-id={node.id}
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => handleNodeClick(node)}
                      className={`p-3 rounded-xl border cursor-pointer select-none transition-all duration-250 flex flex-col items-center text-center gap-1.5 shadow-sm hover:translate-y-[-2px] relative ${
                        isSelected 
                          ? "bg-indigo-700 text-white border-indigo-800 ring-2 ring-indigo-500/30" 
                          : isHighlighted
                          ? "bg-indigo-50 border-indigo-300 text-indigo-900" 
                          : "bg-white border-neutral-200/95 hover:border-indigo-300 text-neutral-800"
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-700"}`}>
                        <Target className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-tight line-clamp-2 leading-tight">{node.label}</p>
                        <span className={`text-[8px] block mt-0.5 font-medium ${isSelected ? "text-indigo-100" : "text-neutral-400"}`}>{node.subtext}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

            </div>
          </div>

          <div className="flex justify-between items-center text-[10px] text-neutral-500 font-bold mt-3.5 bg-neutral-50 p-3 rounded-xl border border-neutral-200/60">
            <span className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-neutral-400" /> Click any node to open specific AI recommended timeline guides
            </span>
            <div className="flex gap-3">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-teal-500"></span> Milestones</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-500"></span> Skills</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-indigo-500"></span> Goals</span>
            </div>
          </div>
        </div>

        {/* AI recommended learning paths sidebar info block */}
        <div className="bg-neutral-50 rounded-2xl border border-neutral-150 p-4 relative min-h-[400px] flex flex-col">
          <AnimatePresence mode="wait">
            {!selectedNode ? (
              <motion.div 
                key="unselected"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4"
              >
                <div className="h-12 w-12 bg-white rounded-full border border-neutral-200 shadow-xs flex items-center justify-center text-neutral-400">
                  <Sparkles className="h-6 w-6 text-blue-500 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-extrabold text-neutral-800 text-sm">Select Node to Explore</h4>
                  <p className="text-xs text-neutral-550 mt-1.5 max-w-[200px] leading-relaxed">
                    Choose any milestone, acquired skill core, or target career goal to generate an AI-tailored developmental path.
                  </p>
                </div>
              </motion.div>
            ) : isGeneratingPath ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4"
              >
                <div className="relative">
                  <div className="h-10 w-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <Sparkles className="h-4 w-4 text-amber-500 absolute top-3 left-3 animate-ping" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-800 text-sm">Consulting AI Mentor...</h4>
                  <p className="text-[11px] text-neutral-500 mt-1 max-w-[180px] leading-relaxed">
                    Customizing learning checkpoints based on your certifications, projects list & target career options.
                  </p>
                </div>
              </motion.div>
            ) : activeNodeDetails ? (
              <motion.div 
                key="details"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex-1 flex flex-col justify-between space-y-4"
              >
                {/* Header info */}
                <div className="space-y-2 border-b border-neutral-200/50 pb-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 ${
                      activeNodeDetails.difficulty === "Beginner" 
                        ? "bg-teal-100 text-teal-805" 
                        : activeNodeDetails.difficulty === "Advanced" || activeNodeDetails.difficulty === "Expert"
                        ? "bg-indigo-100 text-indigo-805" 
                        : "bg-blue-100 text-blue-850"
                    }`}>
                      {activeNodeDetails.difficulty} Path
                    </span>
                    <span className="text-[10px] text-neutral-500 font-bold inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-neutral-400" /> {activeNodeDetails.estimatedTime}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-neutral-900 text-base leading-tight">
                    {activeNodeDetails.title}
                  </h4>
                  <p className="text-xs text-neutral-600 leading-normal">
                    {activeNodeDetails.roleDescription}
                  </p>
                </div>

                {/* Steps visual line */}
                <div className="flex-1 space-y-4 overflow-y-auto max-h-[340px] pr-1">
                  <span className="text-[10px] font-black tracking-wider uppercase text-neutral-400 block">AI DEVELOPMENT PATH</span>
                  
                  <div className="space-y-4 relative pl-3.5 before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-100">
                    {activeNodeDetails.pathSteps.map((step, idx) => (
                      <div key={idx} className="relative space-y-1">
                        <div className="absolute -left-[14.5px] top-1.5 h-2 w-2 rounded-full border border-blue-400 bg-white z-10"></div>
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-xs font-extrabold text-neutral-800 leading-tight">
                            {idx + 1}. {step.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-600 leading-normal">{step.description}</p>
                        
                        {/* Selected skills pill */}
                        {step.skillsToMaster && step.skillsToMaster.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {step.skillsToMaster.map((sm, sIdx) => (
                              <span key={sIdx} className="bg-neutral-100 border border-neutral-200 text-neutral-700 text-[8px] px-1.5 py-0.5 rounded font-semibold lowercase">
                                #{sm.replace(/\s+/g, "")}
                              </span>
                            ))}
                          </div>
                        )}
                        
                        {/* Course/Resources links */}
                        {step.resources && step.resources.length > 0 && (
                          <div className="gap-1 flex flex-col pt-1">
                            {step.resources.map((res, rIdx) => (
                              <span key={rIdx} className="text-[9px] text-blue-600 hover:underline font-medium inline-flex items-center gap-0.5 cursor-pointer">
                                <BookOpen className="w-2.5 h-2.5" /> {res}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Micro advisor bubble */}
                <div className="bg-blue-50/50 border border-blue-100/60 rounded-xl p-3 space-y-1">
                  <span className="text-[10px] font-bold text-blue-800 uppercase tracking-widest block">💡 STUDENT ADVISORY TIP</span>
                  <p className="text-[11px] text-blue-950 font-normal leading-relaxed italic">
                    "{activeNodeDetails.mentorAdvice}"
                  </p>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
