"use client";

import { useState } from "react";
import axios from "axios";
import {
  Upload,
  FileText,
  Sparkles,
  Users,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Briefcase,
  Download,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Result = {
  rank: number;
  candidate_name: string;
  extracted_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  skill_score: number;
  similarity_score: number;
  final_score: number;
  decision: string;
  explanation: string;
};

export default function Home() {
  const [jobDescription, setJobDescription] = useState(
    "We are hiring a Python Developer Intern with knowledge of Python, SQL, FastAPI, Machine Learning, Pandas, NumPy, Scikit-learn, Git, REST API, and data analysis."
  );

  const [requiredSkills, setRequiredSkills] = useState(
    "Python, SQL, FastAPI, Machine Learning, Pandas, NumPy, Scikit-learn, Git, REST API"
  );

  const [files, setFiles] = useState<FileList | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!files || files.length === 0) {
      alert("Please upload at least one resume.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("job_description", jobDescription);
    formData.append("required_skills", requiredSkills);

    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/screen-resumes",
        formData
      );

      setResults(response.data.results);
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Make sure FastAPI backend is running.");
    }

    setLoading(false);
  };

  const downloadCSV = () => {
    if (results.length === 0) {
      alert("No results available to download.");
      return;
    }

    const headers = [
      "Rank",
      "Candidate Name",
      "Final Score",
      "Decision",
      "Skill Score",
      "Similarity Score",
      "Matched Skills",
      "Missing Skills",
      "Explanation",
    ];

    const rows = results.map((r) => [
      r.rank,
      r.candidate_name,
      r.final_score,
      r.decision,
      r.skill_score,
      r.similarity_score,
      r.matched_skills.join(" | "),
      r.missing_skills.join(" | "),
      r.explanation,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((value) => `"${value}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "screening_results.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const shortlisted = results.filter((r) => r.decision === "Shortlisted").length;
  const review = results.filter((r) => r.decision === "Review").length;
  const rejected = results.filter((r) => r.decision === "Not Suitable").length;

  const chartData = results.map((r) => ({
    name: r.candidate_name,
    score: r.final_score,
  }));

  const getDecisionIcon = (decision: string) => {
    if (decision === "Shortlisted")
      return <CheckCircle className="text-emerald-400" />;
    if (decision === "Review")
      return <AlertTriangle className="text-yellow-400" />;
    return <XCircle className="text-red-400" />;
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden px-6 py-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#2563eb55,transparent_35%),radial-gradient(circle_at_bottom_right,#14b8a655,transparent_35%)]" />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 rounded-3xl border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
                  <Sparkles size={18} />
                  AI-driven HR Tech Screening Platform
                </div>

                <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
                  Automated Resume Screening Tool
                </h1>

                <p className="mt-4 max-w-3xl text-slate-300">
                  Upload resumes, add a job description, define required skills,
                  and get ranked candidates with match scores, missing skills,
                  and recruiter-friendly explanations.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <Briefcase className="mb-3 text-cyan-300" />
                <p className="text-sm text-slate-400">Project Category</p>
                <p className="text-xl font-semibold">
                  ML + NLP + FastAPI + Next.js
                </p>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl lg:col-span-1">
              <h2 className="mb-5 flex items-center gap-2 text-2xl font-semibold">
                <FileText className="text-cyan-300" />
                Screening Input
              </h2>

              <label className="mb-2 block text-sm text-slate-300">
                Job Description
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="mb-5 h-40 w-full rounded-2xl border border-white/10 bg-slate-900/80 p-4 text-sm outline-none ring-cyan-400 focus:ring-2"
              />

              <label className="mb-2 block text-sm text-slate-300">
                Required Skills
              </label>
              <textarea
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
                className="mb-5 h-24 w-full rounded-2xl border border-white/10 bg-slate-900/80 p-4 text-sm outline-none ring-cyan-400 focus:ring-2"
              />

              <label className="mb-2 block text-sm text-slate-300">
                Upload Resumes
              </label>

              <div className="mb-5 rounded-2xl border border-dashed border-cyan-400/50 bg-slate-900/70 p-5">
                <Upload className="mb-3 text-cyan-300" />
                <input
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => setFiles(e.target.files)}
                  className="text-sm text-slate-300"
                />

                <p className="mt-3 text-sm text-cyan-300">
                  {files
                    ? `${files.length} resumes selected`
                    : "No resumes selected"}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Supports PDF, DOCX, and TXT resumes.
                </p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full rounded-2xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 disabled:opacity-60"
              >
                {loading ? "Screening Resumes..." : "Analyze & Rank Candidates"}
              </button>

              {loading && (
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-cyan-400" />
                </div>
              )}

              <button
                onClick={downloadCSV}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-cyan-400/40 px-5 py-3 font-semibold text-cyan-300 transition hover:bg-cyan-400/10"
              >
                <Download size={18} />
                Download CSV Report
              </button>
            </div>

            <div className="space-y-6 lg:col-span-2">
              <div className="grid gap-4 md:grid-cols-4">
                <MetricCard title="Total" value={results.length} icon={<Users />} />
                <MetricCard
                  title="Shortlisted"
                  value={shortlisted}
                  icon={<CheckCircle />}
                />
                <MetricCard title="Review" value={review} icon={<AlertTriangle />} />
                <MetricCard title="Rejected" value={rejected} icon={<XCircle />} />
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
                <h2 className="mb-5 text-2xl font-semibold">
                  Candidate Score Analytics
                </h2>

                {results.length === 0 ? (
                  <p className="text-slate-400">
                    Scores will appear here after resume screening.
                  </p>
                ) : (
                  <div className="h-72 min-h-[288px] min-w-0 w-full">
                    <ResponsiveContainer width="100%" height={288}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip />
                        <Bar
                          dataKey="score"
                          radius={[10, 10, 0, 0]}
                          fill="#22d3ee"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
                <h2 className="mb-5 text-2xl font-semibold">
                  Ranked Candidates
                </h2>

                {results.length === 0 ? (
                  <p className="text-slate-400">
                    Upload resumes and click analyze to see ranking results.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {results.map((candidate) => (
                      <motion.div
                        key={candidate.rank}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-white/10 bg-slate-900/80 p-5"
                      >
                        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="text-sm text-cyan-300">
                              Rank #{candidate.rank}
                            </p>
                            <h3 className="text-2xl font-bold">
                              {candidate.candidate_name}
                            </h3>
                          </div>

                          <div className="flex items-center gap-3">
                            {getDecisionIcon(candidate.decision)}
                            <div>
                              <p className="text-sm text-slate-400">Decision</p>
                              <p className="font-semibold">
                                {candidate.decision}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="mb-2 flex justify-between text-sm">
                            <span>Final Score</span>
                            <span>{candidate.final_score}%</span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-cyan-400"
                              style={{ width: `${candidate.final_score}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <SkillBox
                            title="Matched Skills"
                            skills={candidate.matched_skills}
                          />
                          <SkillBox
                            title="Missing Skills"
                            skills={candidate.missing_skills}
                            danger
                          />
                        </div>

                        <p className="mt-4 rounded-xl bg-slate-800/70 p-3 text-sm text-slate-300">
                          {candidate.explanation}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function MetricCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur-xl">
      <div className="mb-4 text-cyan-300">{icon}</div>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

function SkillBox({
  title,
  skills,
  danger = false,
}: {
  title: string;
  skills: string[];
  danger?: boolean;
}) {
  return (
    <div className="rounded-xl bg-slate-800/70 p-4">
      <p className="mb-3 text-sm font-semibold text-slate-300">{title}</p>

      <div className="flex flex-wrap gap-2">
        {skills.length === 0 ? (
          <span className="text-sm text-slate-500">None</span>
        ) : (
          skills.map((skill) => (
            <span
              key={skill}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                danger
                  ? "bg-red-500/20 text-red-300"
                  : "bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {skill}
            </span>
          ))
        )}
      </div>
    </div>
  );
}