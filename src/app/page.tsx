"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

export default function Home() {
  const [typedTagline] = useState("Your Documents, Amplified.");

  return (
    <div className="min-h-screen bg-[#FFFAF5]">
      {/* Floating Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#F8D299] opacity-20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#804A8A] opacity-10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-[#F59E51] opacity-15 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 bg-white/80 backdrop-blur-xl border-b border-[#E8D5E8] sticky top-0">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-[#3A0353] to-[#804A8A] rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition">
              <span className="text-[#F8D299] font-bold text-sm">DM</span>
            </div>
            <span className="text-xl font-bold text-[#3A0353]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              DocMind
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-[#6B5B6E] hover:text-[#3A0353] font-medium transition">
              Sign in
            </Link>
            <Link href="/signup" className="bg-[#3A0353] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#804A8A] transition shadow-md">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <motion.div {...fadeUp} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-white border border-[#E8D5E8] px-5 py-2.5 rounded-full text-sm text-[#6B5B6E] mb-8 shadow-sm">
            <span className="w-2 h-2 bg-[#F59E51] rounded-full animate-pulse" />
            AI-Powered Document Intelligence
          </motion.div>

          {/* Main Heading */}
          <motion.h1 {...fadeUp} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold text-[#3A0353] mb-4 leading-[1.1]" 
            style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Chat with Your
            <br />
            <span className="bg-gradient-to-r from-[#804A8A] to-[#F59E51] bg-clip-text text-transparent">
              Documents
            </span>
          </motion.h1>

          {/* Tagline */}
          <motion.div {...fadeUp} transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-6">
            <p className="text-2xl md:text-3xl text-[#804A8A] font-medium italic" 
              style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              "{typedTagline}"
            </p>
          </motion.div>

          {/* Description */}
          <motion.p {...fadeUp} transition={{ delay: 0.3, duration: 0.5 }}
            className="text-lg text-[#6B5B6E] mb-10 max-w-xl mx-auto leading-relaxed">
            Upload PDFs, DOCX, or text files. Ask questions, get instant answers, 
            career insights, and AI-powered growth — all from your documents.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div {...fadeUp} transition={{ delay: 0.4, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/signup" 
              className="bg-[#3A0353] text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-[#804A8A] transition shadow-xl hover:shadow-2xl">
              🚀 Start Free
            </Link>
            <Link href="/login" 
              className="border-2 border-[#E8D5E8] text-[#3A0353] px-8 py-4 rounded-2xl font-bold text-lg hover:border-[#804A8A] hover:bg-[#F8D299]/10 transition">
              View Demo
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div {...fadeUp} transition={{ delay: 0.5, duration: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: "📄", number: "PDF/DOCX", label: "Formats" },
              { icon: "🧠", number: "AI", label: "Powered" },
              { icon: "🚀", number: "CareerOS", label: "Included" },
              { icon: "🔒", number: "100%", label: "Private" },
            ].map((stat, i) => (
              <div key={i} 
                className="bg-white rounded-2xl p-5 border border-[#E8D5E8] shadow-sm hover:shadow-md hover:border-[#804A8A]/30 transition cursor-pointer">
                <p className="text-2xl mb-2">{stat.icon}</p>
                <p className="text-xl font-bold text-[#3A0353]">{stat.number}</p>
                <p className="text-xs text-[#6B5B6E]">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            className="text-3xl md:text-4xl font-bold text-center text-[#3A0353] mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Everything You Need
          </motion.h2>
          <p className="text-center text-[#6B5B6E] mb-12">One platform for all your document needs</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: "💬", title: "Smart Chat", desc: "Ask questions and get instant, cited answers from your documents" },
              { icon: "🚀", title: "CareerOS", desc: "Turn your resume into a career growth engine with AI coaching" },
              { icon: "🧠", title: "Knowledge Brain", desc: "All your documents connected — compare, analyze, grow" },
              { icon: "📊", title: "Auto Insights", desc: "AI extracts key info, skills, gaps, and opportunities" },
              { icon: "🎯", title: "Job Match", desc: "See your readiness score for different roles and companies" },
              { icon: "🔮", title: "Future Me", desc: "Visualize your career trajectory 6, 12, and 24 months ahead" },
            ].map((feature, i) => (
              <motion.div key={i} 
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-[#FFFAF5] rounded-2xl p-6 border border-[#E8D5E8] hover:border-[#804A8A]/40 hover:shadow-lg transition-all group">
                <div className="w-12 h-12 bg-[#F8D299]/30 rounded-xl flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition">
                  {feature.icon}
                </div>
                <h3 className="font-bold text-[#3A0353] text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-[#6B5B6E] leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
          className="max-w-3xl mx-auto bg-gradient-to-br from-[#3A0353] via-[#804A8A] to-[#3A0353] rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-[#F8D299] mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Your Documents, Amplified.
          </h2>
          <p className="text-[#F8D299]/70 mb-8 max-w-md mx-auto">
            Join thousands of students and professionals using DocMind to learn, grow, and advance their careers.
          </p>
          <Link href="/signup" 
            className="inline-block bg-[#F59E51] text-[#3A0353] px-10 py-4 rounded-2xl font-bold text-lg hover:bg-[#F8D299] transition shadow-xl">
            Get Started Free →
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E8D5E8] py-8 text-center">
        <p className="text-[#3A0353] font-bold text-lg mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>DocMind AI</p>
        <p className="text-[#6B5B6E] text-sm italic">"Your Documents, Amplified."</p>
        <p className="text-[#6B5B6E] text-xs mt-4">© 2026 DocMind AI. Built with ❤️</p>
      </footer>
    </div>
  );
}