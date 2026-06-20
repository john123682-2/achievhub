import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, HelpCircle, Loader2 } from "lucide-react";
import { ChatMessage, Certificate, Project, UserProfile } from "../types";

interface AIMentorProps {
  profile: UserProfile;
  certificates: Certificate[];
  projects: Project[];
}

export default function AIMentor({
  profile,
  certificates,
  projects
}: AIMentorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      sender: "mentor",
      text: `Hello ${profile.name}! I am your AchieveHub AI Mentor. I have full access to your achievements and projects. Let's analyze. You can ask me: \n- "What's my profile readiness count?"\n- "Which certificate should I chase next?"\n- "Suggest competitions matching my Robotics interest!"`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/mentor-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          studentProfile: profile,
          certificates,
          projects
        })
      });

      const data = await response.json();
      if (data.success && data.reply) {
        setMessages(prev => [...prev, {
          id: `mentor_${Date.now()}`,
          sender: "mentor",
          text: data.reply,
          timestamp: new Date().toISOString()
        }]);
      } else {
        throw new Error("Chat api result status failed");
      }
    } catch (e) {
      console.error(e);
      // Fallback response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: `mentor_err_${Date.now()}`,
          sender: "mentor",
          text: `[Error Connection Offline] I am having trouble reaching my LLM center right now. But looking closely, you have ${certificates.length} certificates and ${projects.length} projects. You should consider participating in regional hackathons listed in our opportunities finder to grow further!`,
          timestamp: new Date().toISOString()
        }]);
      }, 800);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggest = (topic: string) => {
    setInput(topic);
    handleSend(topic);
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
          <Bot className="h-6 w-6 text-blue-600 animate-pulse" />
          AI Mentor Advisory
        </h2>
        <p className="text-xs text-neutral-550 font-medium">
          Ask your personalized counselor anything. Receive direct analysis about your colleges application parameters, weak sectors, and upcoming contests.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Help indicators Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-5 bg-white border border-neutral-150 rounded-3xl space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500 block flex items-center gap-1">
              <HelpCircle className="h-4 w-4 text-blue-600" /> Consult Prompts
            </span>
            <div className="space-y-2">
              {[
                { title: "Assess Application Strength", query: "Can you rate my university application readiness?" },
                { title: "Suggest Next Competing", query: "What robot or code competition matches my current skills?" },
                { title: "Review Skills Weakness", query: "Which certificates can help fix my weakest skill categories?" },
                { title: "Resume Polish", query: "What's missing on my current ATS student resume?" }
              ].map((rec, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggest(rec.query)}
                  className="w-full text-left p-3 rounded-xl border border-neutral-100 hover:border-blue-200 bg-neutral-50 text-xs font-semibold text-neutral-700 transition-all hover:bg-white"
                >
                  {rec.title}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50 to-amber-100/35 border border-amber-200/55 rounded-2xl">
            <p className="text-[10px] text-amber-950 font-medium leading-relaxed">
              ⭐ **Context-Aware AI**: The AI Mentor automatically scans your folders, certificates summaries, projects description, and score rankings in real-time. No copy-pasting is required.
            </p>
          </div>
        </div>

        {/* Action Chats Panel */}
        <div className="lg:col-span-3 flex flex-col bg-white border border-neutral-150 rounded-3xl h-[65vh] shadow-xs overflow-hidden">
          
          {/* Active status header */}
          <div className="p-4 bg-neutral-50 border-b border-neutral-150 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-extrabold text-neutral-700">AchieveHub Advisor Unit-35</span>
            </div>
            <span className="text-[10px] bg-blue-55 text-blue-700 font-extrabold px-2 py-0.5 rounded-md uppercase">
              Pro Access Active
            </span>
          </div>

          {/* Messages Board */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  m.sender === "user" ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                {/* Icon */}
                <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center ${
                  m.sender === "user" ? "bg-blue-600 text-white" : "bg-neutral-100 text-blue-600 border border-neutral-150"
                }`}>
                  {m.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Msg text */}
                <div className={`p-4.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.sender === "user"
                    ? "bg-blue-600 text-white rounded-tr-none font-medium"
                    : "bg-neutral-50 text-neutral-850 rounded-tl-none border border-neutral-100"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex gap-3 max-w-[85%]">
                <div className="h-8 w-8 rounded-full shrink-0 flex items-center justify-center bg-neutral-100 text-blue-600 border border-neutral-150">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="p-4 bg-neutral-50 text-neutral-450 border border-neutral-100 rounded-2xl rounded-tl-none flex items-center gap-2 text-xs font-semibold">
                  <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                  Mentor is reflecting and analyzing...
                </div>
              </div>
            )}

            <div ref={scrollRef} />
          </div>

          {/* Form write input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-4 bg-neutral-50/50 border-t border-neutral-150 flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask your AI mentor a question about your portfolio milestones..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-white border border-neutral-200 rounded-xl px-4 text-xs focus:outline-none focus:border-blue-500 font-medium"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 bg-blue-700 hover:bg-blue-800 disabled:bg-neutral-200 disabled:text-neutral-400 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center active:scale-95 shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
