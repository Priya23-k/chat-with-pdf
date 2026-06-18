"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function CareerCoachPage() {
  const params = useParams();
  const documentId = params.documentId as string;
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/documents/${documentId}`)
      .then(r => r.json())
      .then(data => {
        // Extract career insights
        const text = data.document?.fullText || "";
        setInsights({
          skills: extractSkills(text),
          gaps: findSkillGaps(text),
          projects: suggestProjects(text),
          interviewQuestions: generateInterviewQs(text),
        });
        setLoading(false);
      });
  }, [documentId]);

  if (loading) return <div className="p-8 text-center text-muted">Analyzing your resume...</div>;

  return (
    <div className="min-h-screen bg-cream p-6">
      <div className="max-w-4xl mx-auto">
        <Link href={`/dashboard/${documentId}`} className="text-sm text-plum hover:underline mb-4 inline-block">← Back to Document</Link>
        <h1 className="text-3xl font-bold text-plum-dark mb-8" style={{ fontFamily: "'Cormorant Garamond', serif" }}>🎯 Career Coach</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="font-bold text-plum mb-3">✅ Skills Detected</h3>
            <div className="flex flex-wrap gap-2">
              {insights?.skills?.map((s: string, i: number) => (
                <span key={i} className="bg-plum/10 text-plum-dark px-3 py-1 rounded-full text-xs font-medium">{s}</span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="font-bold text-gold-dark mb-3">⚠️ Skill Gaps</h3>
            <ul className="space-y-2 text-sm text-ink">
              {insights?.gaps?.map((g: string, i: number) => (
                <li key={i} className="flex items-start gap-2">• {g}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="font-bold text-plum mb-3">💡 Project Ideas</h3>
            <ul className="space-y-2 text-sm text-ink">
              {insights?.projects?.map((p: string, i: number) => (
                <li key={i} className="flex items-start gap-2">🚀 {p}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="font-bold text-plum-dark mb-3">🎤 Mock Interview</h3>
            <ul className="space-y-2 text-sm text-ink">
              {insights?.interviewQuestions?.map((q: string, i: number) => (
                <li key={i} className="flex items-start gap-2">❓ {q}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function extractSkills(text: string): string[] {
  const skillKeywords = ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB", "Express", "Python", "Java", "SQL", "Git", "AWS", "Docker", "TypeScript"];
  return skillKeywords.filter(skill => text.toLowerCase().includes(skill.toLowerCase()));
}

function findSkillGaps(text: string): string[] {
  const hotSkills = ["TypeScript", "Next.js", "AWS", "Docker", "Kubernetes", "GraphQL", "System Design", "CI/CD"];
  const existing = extractSkills(text);
  return hotSkills.filter(s => !existing.includes(s));
}

function suggestProjects(text: string): string[] {
  return [
    "Build a full-stack SaaS application with Next.js and MongoDB",
    "Create a real-time chat application with WebSockets",
    "Develop a portfolio website with AI chatbot integration",
    "Build a REST API with authentication and rate limiting",
  ];
}

function generateInterviewQs(text: string): string[] {
  return [
    "Tell me about your most challenging project",
    "How do you handle tight deadlines?",
    "Explain the MERN stack architecture",
    "What's your approach to debugging?",
  ];
}