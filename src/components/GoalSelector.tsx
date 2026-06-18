"use client";
import { useState } from "react";

const GOALS = [
  { id: "exam", icon: "📝", title: "Exam Preparation", desc: "Create study plans & quizzes" },
  { id: "interview", icon: "💼", title: "Job Interview", desc: "Mock interviews & skill gaps" },
  { id: "research", icon: "🔬", title: "Research", desc: "Deep analysis & contradictions" },
  { id: "general", icon: "💡", title: "General Understanding", desc: "Summaries & key points" },
  { id: "career", icon: "🚀", title: "Career Growth", desc: "Roadmap & opportunities" },
];

export default function GoalSelector({ onSelect, onClose }: { onSelect: (goal: string) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl">
        <h2 className="text-xl font-bold text-plum-dark mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          What's your goal?
        </h2>
        <p className="text-sm text-muted mb-4">I'll tailor the experience to help you achieve it</p>
        
        <div className="space-y-2">
          {GOALS.map(goal => (
            <button key={goal.id} onClick={() => onSelect(goal.id)}
              className="w-full text-left p-4 rounded-xl border border-border hover:border-plum hover:bg-plum/5 transition group">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{goal.icon}</span>
                <div>
                  <p className="font-semibold text-ink group-hover:text-plum-dark">{goal.title}</p>
                  <p className="text-xs text-muted">{goal.desc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
        
        <button onClick={onClose} className="w-full mt-3 text-sm text-muted hover:text-ink">Skip for now</button>
      </div>
    </div>
  );
}