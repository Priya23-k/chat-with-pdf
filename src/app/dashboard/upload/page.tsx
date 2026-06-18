"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/documents", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) router.push(`/dashboard/${data.document._id}`);
    else alert(data.error);
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Link href="/dashboard" className="text-sm text-[#2F3020]/50 hover:text-[#2F3020] mb-6 inline-block">← Back</Link>
        <div className="card-executive p-10">
          <h1 className="text-2xl font-bold text-[#2F3020] mb-2">Upload Document</h1>
          <p className="text-[#2F3020]/50 text-sm mb-8">PDF, DOCX, or TXT files supported</p>
          
          <label className="block border-2 border-dashed border-[#CDCBD6] rounded-2xl p-12 text-center cursor-pointer 
                           hover:border-[#D96846] transition-all mb-8 bg-white">
            <input type="file" accept=".pdf,.docx,.txt" className="hidden"
              onChange={e => setFile(e.target.files?.[0] || null)} />
            {file ? (
              <div>
                <div className="w-14 h-14 bg-[#596235]/10 rounded-full flex items-center justify-center mx-auto mb-3">✓</div>
                <p className="font-bold text-[#2F3020]">{file.name}</p>
                <p className="text-sm text-[#2F3020]/40 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div>
                <div className="w-14 h-14 bg-[#F8F8F6] rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-7 h-7 text-[#D96846]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <p className="font-semibold text-[#2F3020]">Drop file or click to browse</p>
                <p className="text-sm text-[#2F3020]/40 mt-1">Max 10MB</p>
              </div>
            )}
          </label>

          <button onClick={handleUpload} disabled={!file || uploading} className="btn-executive w-full text-base py-3.5">
            {uploading ? "Processing..." : "Upload & Analyze"}
          </button>
        </div>
      </div>
    </div>
  );
}