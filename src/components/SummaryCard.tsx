"use client";
import { motion } from "framer-motion";

export default function SummaryCard({ document }: { document: any }) {
  // Extract key info from chunks
  const text = document.chunks?.[0]?.content || "";
  
  const extractInfo = (pattern: RegExp): string => {
    const match = text.match(pattern);
    return match ? match[1]?.trim() : "";
  };

  const name = extractInfo(/([A-Z][A-Z\s]+)[\s\n]/);
  const cgpa = extractInfo(/CGPA[:\s]*([\d.]+)/i);
  const email = extractInfo(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const skills = extractInfo(/Skills?[:\s]*(.+)/i);

  if (!name && !cgpa && !skills) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border p-5 mb-4 mx-4 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">✨</span>
        <h3 className="font-bold text-gray-800">Document Insights</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {name && (
          <div className="bg-blue-50 rounded-xl p-3">
            <p className="text-xs text-blue-500 font-medium mb-1">Name</p>
            <p className="text-sm font-semibold text-gray-900">{name}</p>
          </div>
        )}
        {cgpa && (
          <div className="bg-green-50 rounded-xl p-3">
            <p className="text-xs text-green-500 font-medium mb-1">CGPA</p>
            <p className="text-sm font-semibold text-gray-900">{cgpa}</p>
          </div>
        )}
        {email && (
          <div className="bg-purple-50 rounded-xl p-3 col-span-2">
            <p className="text-xs text-purple-500 font-medium mb-1">Email</p>
            <p className="text-sm font-semibold text-gray-900">{email}</p>
          </div>
        )}
        {skills && (
          <div className="bg-amber-50 rounded-xl p-3 col-span-2">
            <p className="text-xs text-amber-500 font-medium mb-1">Skills</p>
            <p className="text-sm font-semibold text-gray-900 line-clamp-2">{skills}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}