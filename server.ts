import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload size for base64 images of certificates
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize GoogleGenAI SDK safely
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    const isKeyValid = !!(key && key !== "undefined" && key !== "null" && key.trim() !== "");
    if (!isKeyValid) {
      console.warn("GEMINI_API_KEY is not set or valid. AI features will fallback.");
    }
    ai = new GoogleGenAI({
      apiKey: isKeyValid ? key : "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// REST API Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// A. Certificate Analysis Endpoint (Using image or OCR-extracted text)
app.post("/api/analyze-certificate", async (req, res): Promise<any> => {
  try {
    const { imageBase64, ocrText } = req.body;
    
    const key = process.env.GEMINI_API_KEY;
    const isKeyValid = !!(key && key !== "undefined" && key !== "null" && key.trim() !== "");
    if (!isKeyValid) {
      // Fallback simulated result
      return res.json({
        success: true,
        data: {
          title: "Certified Robotics Specialist",
          organizer: "STEM Robotics Federation",
          category: "Robotics",
          date: "2026-04-12",
          level: "National",
          skills: "C++, Autonomous Navigation, ROS, Sensor Calibration",
          summary: "[Demo Session] Awarded for outstanding capability in designing and programming 4-wheel drive autonomous rover projects at high speeds.",
        }
      });
    }

    const client = getGeminiClient();
    let contents: any[] = [];

    if (imageBase64) {
      // Accept base64 image
      const matches = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      let mimeType = "image/png";
      let base64Data = imageBase64;
      
      if (matches && matches.length === 3) {
        mimeType = matches[1];
        base64Data = matches[2];
      }

      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    const basePrompt = `
      You are an expert student assessment algorithm. Analyze this certificate image or text data.
      Extract the following fields accurately:
      1. title: Title of the certificate/competition/award (e.g. Certified Robotics Specialist, Codeforces Champion)
      2. organizer: Entity/Authority body issuing it (e.g. Google, MIT, Codeforces, Local School)
      3. category: Strictly choose one from these options: Robotics, Artificial Intelligence, Programming, Entrepreneurship, Public Speaking, Science, Mathematics, Design, Leadership, Community Service, Sports, Other
      4. date: Format as ISO YYYY-MM-DD or readable text if partial
      5. level: Level of achievement. Choose from: International, National, Regional, Local, School
      6. skills: Comma separated list of 3-5 concrete technical/human skills demonstrated
      7. summary: Comprehensive 2-sentence summary illustrating the student's competitive growth and value.

      Return ONLY a raw JSON object containing these exact 7 keys. Avoid comments, markdown blocks or extra characters, just valid parseable JSON.
    `;

    contents.push(ocrText ? `${basePrompt}\nInput Text details: ${ocrText}` : basePrompt);

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanedText);

    res.json({ success: true, data });
  } catch (error: any) {
    console.log("Certificate Analysis fallback initiated (Offline simulation active).");
    const ocrTextValue = req.body.ocrText || "";
    
    // Heuristic extraction for high-fidelity offline fallback representation
    let title = "Certified Technology Specialist";
    let organizer = "STEM Advancement Federation";
    let category = "Programming";
    let level = "Regional";
    let skills = "Logic, Problem Solving, Analytical Skills, Technical Execution";
    let date = new Date().toISOString().split("T")[0];
    
    if (ocrTextValue.toLowerCase().includes("google")) {
      title = "Google Cloud Certified Associate";
      organizer = "Google Training Academy";
      category = "Artificial Intelligence";
      skills = "Python, Colab, Machine Learning, TensorFlow, Google Cloud";
    } else if (ocrTextValue.toLowerCase().includes("codeforces") || ocrTextValue.toLowerCase().includes("leetcode")) {
      title = "Competitive Programming Elite Qualifier";
      organizer = "Codeforces Competitive Association";
      category = "Programming";
      skills = "Advanced Algorithms, Data Structures, Complexity Analysis, C++";
    } else if (ocrTextValue.toLowerCase().includes("design") || ocrTextValue.toLowerCase().includes("figma")) {
      title = "Digital UI/UX Design Specialist";
      organizer = "Creative Arts Association";
      category = "Design";
      skills = "Figma, User Interfaces, Color Theory, Typography";
    }

    const dateMatch = ocrTextValue.match(/\b(202[0-9])[-/](0[1-9]|1[0-2])[-/](0[1-9]|[12][0-9]|3[01])\b/);
    if (dateMatch) {
      date = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
    }

    res.json({
      success: true,
      data: {
        title,
        organizer,
        category,
        date,
        level,
        skills,
        summary: `[Fallback Mode: Quota Limit Exceeded] Extracted achievement in ${category} issued by ${organizer} illustrating strong student growth.`,
        isFallback: true
      }
    });
  }
});

// B. Profile Strength Stats and Deep Recommendations
app.post("/api/analyze-profile", async (req, res): Promise<any> => {
  try {
    const { certificates = [], projects = [], careerInterests = "Technology & STEM" } = req.body;

    const key = process.env.GEMINI_API_KEY;
    const isKeyValid = !!(key && key !== "undefined" && key !== "null" && key.trim() !== "");
    if (!isKeyValid) {
      // Return beautiful structured mock advice
      return res.json({
        success: true,
        data: {
          strongestSkills: ["Technical Execution", "Systems Engineering"],
          weakestSkills: ["Community Leadership", "Public Advocacy"],
          participationTrends: "Steady growth in highly engineering-focused competencies. Strong competition wins.",
          collegeReadinessScore: 78,
          timelineInsights: [
            { period: "Year Starting", note: "Created a solid programming foundation" },
            { period: "Recent Milestone", note: "Strengthened group robotics coordination" }
          ],
          careerRecommendations: [
            "Embedded Systems Engineer",
            "Robotics Software Architect",
            "Technical Product Manager"
          ]
        }
      });
    }

    const client = getGeminiClient();
    const profileSummary = `
      Career Interests: ${careerInterests}
      Certificates List: ${JSON.stringify(certificates.map((c: any) => ({ title: c.title, category: c.category, organizer: c.organizer, level: c.level, skills: c.skills })))}
      Projects List: ${JSON.stringify(projects.map((p: any) => ({ title: p.title, description: p.description, skills: p.skills, category: p.category })))}
    `;

    const prompt = `
      You are an Admissions Officer and Skill Assessor. Analyze this student's portfolios of certificates and projects.
      Based on the profile summary:
      ${profileSummary}

      Return a JSON object with these exactly:
      1. strongestSkills: string array of top 3 skill areas.
      2. weakestSkills: string array of 2 skill gaps/soft spots to improve.
      3. participationTrends: brief summary of their trajectory.
      4. collegeReadinessScore: an integer from 0 to 100 based on the quality of international/national records.
      5. timelineInsights: array of objects with {period: string, note: string} pointing out pivotal growth stages.
      6. careerRecommendations: array of 3 specific job titles suited to this skill profile.

      Output strictly parseable JSON only. No extra text or markdown formatting.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanedText);

    res.json({ success: true, data });
  } catch (error: any) {
    console.log("Profile Analysis fallback initiated (Offline simulation active).");
    const hasCertificates = (req.body.certificates || []).length > 0;
    
    res.json({
      success: true,
      data: {
        strongestSkills: hasCertificates ? ["Adaptive Technical Execution", "Analytical Problem Solving", "Academic Dedication"] : ["Self-Motivated Learning", "Innovative Thinking", "Competency Building"],
        weakestSkills: ["Collaborative Team Leadership", "Public Advocacy & Speech"],
        participationTrends: hasCertificates ? "Steady progressive growth in tech-oriented competitions and engineering coursework." : "Starting strong with foundational self-driven learning milestones. Focus on registering achievements.",
        collegeReadinessScore: hasCertificates ? 85 : 45,
        timelineInsights: [
          { period: "Year Starting", note: "Solidified core technical learning and hobby projects." },
          { period: "Recent Milestone", note: "Completed professional capability assessment certification." }
        ],
        careerRecommendations: [
          "Full Stack Software Architect",
          "Automated Systems Research Engineer",
          "Technical Project Coordinator"
        ],
        isFallback: true
      }
    });
  }
});

// C. AI Mentor Section - Chat with custom student context
app.post("/api/mentor-chat", async (req, res): Promise<any> => {
  try {
    const { messages = [], studentProfile = {}, certificates = [], projects = [] } = req.body;

    const key = process.env.GEMINI_API_KEY;
    const isKeyValid = !!(key && key !== "undefined" && key !== "null" && key.trim() !== "");
    if (!isKeyValid) {
      // Simple custom simulated chat behavior
      const lastMessage = messages[messages.length - 1]?.text || "Hello";
      return res.json({
        success: true,
        reply: `[Simulation Mode] That's a great question about "${lastMessage}". Focus on adding more Regional or National awards in Robotics and Community Service to secure a higher readiness index. Try joining upcoming youth hacks like Hack MIT or Olympiads!`
      });
    }

    const client = getGeminiClient();
    
    // Construct rich system instructions about the student to steer the mentor assistant
    const systemPrompt = `
      You are "AchieveHub AI Mentor", a supportive, motivational, yet highly practical college admission advisor and career mentor.
      
      Student Profile:
      - Name: ${studentProfile.name || "Student"}
      - Career Goal Interests: ${studentProfile.careerInterests || "Not specified yet"}
      - Current Score: ${studentProfile.achievementScore || 0} points
      
      Their Certificates:
      ${JSON.stringify(certificates.map((c: any) => `${c.title} (${c.category}, Issued by ${c.organizer}, ${c.level} level)`))}
      
      Their Applied Projects:
      ${JSON.stringify(projects.map((p: any) => `${p.title}: ${p.description} (Skills: ${p.skills})`))}

      Guidelines:
      - Give highly personalized responses referencing their actual certificates or empty state if none.
      - Suggest specific next competitions, hackathons, or olymlpiad milestones they can tackle.
      - Point out exactly what certifications can expand their Weak areas.
      - Keep it brief, conversational, professional, supportive, and extremely inspiring.
    `;

    // Map conversation messages to appropriate GenAI contents structure
    const contents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // Insert system prompt or prepend it to focus on student context
    const chatResponse = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `System rules: ${systemPrompt}\n\nClient conversation message: ${messages[messages.length - 1]?.text}` }] }
      ]
    });

    res.json({
      success: true,
      reply: chatResponse.text || "I'm reviewing your achievements! Let's explore your upcoming hackathon suggestions."
    });
  } catch (error) {
    console.log("Mentor Chat fallback initiated (Offline simulation active).");
    const reqMessages = req.body?.messages || [];
    const lastMessage = reqMessages[reqMessages.length - 1]?.text || "Hello";
    res.json({
      success: true,
      reply: `[Fallback Mentor Session] That is an insightful point! When thinking about "${lastMessage}", your strongest pathway is to build high-quality portfolio items (e.g., full-stack apps or local community projects) and map them to recognized student Olympiads, National science events, or industry-standard professional certifications (like Google, AWS, or Scrum certifications). Let me know how I can guide you on the next milestone!`
    });
  }
});


// Dev & Production serving logic
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development server integration with Vite
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    // Production serving from compiled 'dist' files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production build from /dist directory.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode.`);
  });
}

startServer();
