import React, { useState } from "react";
import { Code, Plus, Link, Github, Trash2, Code2, AlertCircle, Calendar } from "lucide-react";
import { Project } from "../types";
import { safeSplitSkills } from "../lib/skills";

interface ProjectsTrackerProps {
  projects: Project[];
  onCreate: (project: Omit<Project, "projectId" | "userId" | "createdAt">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function ProjectsTracker({
  projects,
  onCreate,
  onDelete
}: ProjectsTrackerProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Robotics");
  const [skills, setSkills] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMsg("Please provide at least a title and project description.");
      return;
    }
    setErrorMsg("");
    try {
      await onCreate({
        title,
        description,
        category,
        skills,
        projectUrl,
        githubUrl
      });
      // Reset form
      setTitle("");
      setDescription("");
      setCategory("Robotics");
      setSkills("");
      setProjectUrl("");
      setGithubUrl("");
      setShowForm(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title section */}
      <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4 mb-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
            <Code className="h-6 w-6 text-blue-600" />
            Applied Projects Portfolio
          </h2>
          <p className="text-xs text-neutral-550 font-medium">
            Demonstrate your skills by indexing hands-on software development, robotic prototypes, social enterprises, or research projects.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 shrink-0"
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Form" : "Create New Project"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 bg-white border border-neutral-150 rounded-3xl shadow-sm space-y-4 max-w-2xl animate-fadeIn">
          <h3 className="font-extrabold text-neutral-800 text-sm">Add Project Entry</h3>

          {errorMsg && (
            <div className="p-3 bg-red-50 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 border border-red-100">
              <AlertCircle className="h-4 w-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="text-[10px] font-bold text-neutral-500 block mb-1">PROJECT TITLE *</label>
              <input
                type="text"
                placeholder="e.g. Quadruped Rover Prototype"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-[10px] font-bold text-neutral-500 block mb-1">CATEGORY</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 font-semibold"
              >
                {["Robotics", "Artificial Intelligence", "Programming", "Entrepreneurship", "Science", "Mathematics", "Design", "Leadership", "Community Service", "Sports", "Other"].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-bold text-neutral-500 block mb-1">SUMMARY / DESCRIPTION *</label>
            <textarea
              rows={3}
              placeholder="Provide a detailed overview of what you engineered, the challenges you resolved, and the technologies utilized..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500 leading-relaxed"
            />
          </div>

          {/* Skills */}
          <div>
            <label className="text-[10px] font-bold text-neutral-500 block mb-1">SKILLS COMMITTED (COMMA REVIEWS)</label>
            <input
              type="text"
              placeholder="e.g. Raspberry Pi, Computer Vision, Python, CAD"
              value={skills}
              onChange={e => setSkills(e.target.value)}
              className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Live demo Url */}
            <div>
              <label className="text-[10px] font-bold text-neutral-500 block mb-1">LIVE DEMO / DOCUMENT WEBSITE</label>
              <input
                type="text"
                placeholder="https://myroverdemo.com"
                value={projectUrl}
                onChange={e => setProjectUrl(e.target.value)}
                className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* GitHub URL */}
            <div>
              <label className="text-[10px] font-bold text-neutral-500 block mb-1">GITHUB REPOSITORY URL</label>
              <input
                type="text"
                placeholder="https://github.com/myaccount/rover-ros"
                value={githubUrl}
                onChange={e => setGithubUrl(e.target.value)}
                className="w-full text-xs p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
            >
              Save Project
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 bg-neutral-150 hover:bg-neutral-200 text-neutral-700 font-semibold rounded-xl text-xs transition-all active:scale-95"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Grid of Projects */}
      {projects.length === 0 ? (
        <div className="p-16 border-2 border-dashed border-neutral-150 bg-white rounded-3xl text-center">
          <AlertCircle className="h-8 w-8 text-neutral-300 mx-auto mb-2" />
          <h4 className="font-bold text-neutral-700 text-sm">No Projects Documented Yet</h4>
          <p className="text-xs text-neutral-400 mt-1">Get started by creating your first applied project above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((proj) => (
            <div key={proj.projectId} className="p-6 bg-white border border-neutral-150 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase">
                    {proj.category || "General"}
                  </span>
                  
                  <span className="text-[10px] text-neutral-400 font-semibold flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(proj.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </span>
                </div>

                <h3 className="font-bold text-neutral-900 text-lg leading-snug">
                  {proj.title}
                </h3>

                <p className="text-xs text-neutral-600 leading-relaxed">
                  {proj.description}
                </p>

                {proj.skills && safeSplitSkills(proj.skills).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {safeSplitSkills(proj.skills).map((sk, idx) => (
                      <span key={idx} className="bg-neutral-100 px-2.5 py-0.5 rounded text-[10px] font-bold text-neutral-700">
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between border-t border-neutral-100 pt-4 mt-4">
                <div className="flex gap-2">
                  {proj.projectUrl && (
                    <a
                      href={proj.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-neutral-600 hover:text-blue-700 font-bold bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-200"
                    >
                      <Link className="h-3 w-3" /> Demo
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-neutral-600 hover:text-neutral-950 font-bold bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-200"
                    >
                      <Github className="h-3 w-3" /> Repository
                    </a>
                  )}
                </div>

                <button
                  onClick={() => onDelete(proj.projectId)}
                  className="p-1 text-neutral-400 hover:text-rose-600 flex items-center gap-1 text-[11px] transition-colors"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
