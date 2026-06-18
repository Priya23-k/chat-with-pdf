"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => setUser(d.user));
    fetch("/api/documents").then(r => r.json()).then(d => setDocuments(d.documents || []));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || doc.fileType === filter || doc.status === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: documents.length,
    ready: documents.filter(d => d.status === "ready").length,
    words: documents.reduce((acc, d) => acc + (d.chunks?.[0]?.content?.split(/\s+/).length || 0), 0),
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="h-16 bg-warm-white border-b border-sand/50 flex items-center sticky top-0 z-50">
        <div className="max-w-6xl mx-auto w-full px-6 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-terracotta to-gold rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-lg font-bold text-charcoal" style={{ fontFamily: "'Playfair Display', serif" }}>ChatPDF</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <Link href="/dashboard/upload" className="bg-gradient-to-br from-terracotta to-gold text-white px-4 py-2 rounded-xl text-sm font-semibold hover:shadow-md transition">
              Upload
            </Link>
            <button onClick={handleLogout} className="text-sm text-slate/60 hover:text-charcoal transition">Sign out</button>
          </div>
        </div>
      </header>
        
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Documents", value: stats.total, icon: "📄" },
            { label: "Processed", value: stats.ready, icon: "✓" },
            { label: "Total Words", value: stats.words.toLocaleString(), icon: "📝" },
          ].map((s, i) => (
            <div key={i} className="bg-warm-white rounded-2xl p-5 border border-sand/30 text-center"
              style={{ boxShadow: '0 2px 8px rgba(45,43,38,0.04)' }}>
              <span className="text-2xl">{s.icon}</span>
              <p className="text-2xl font-bold text-charcoal mt-2">{s.value}</p>
              <p className="text-xs text-slate/60 uppercase tracking-wider mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search documents..." 
              className="w-full bg-warm-white border border-sand/50 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-terracotta/30 transition" />
          </div>
          <select value={filter} onChange={e => setFilter(e.target.value)}
            className="bg-warm-white border border-sand/50 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta/30">
            <option value="all">All Documents</option>
            <option value="pdf">PDF Files</option>
            <option value="docx">DOCX Files</option>
            <option value="txt">TXT Files</option>
            <option value="ready">Ready</option>
            <option value="processing">Processing</option>
          </select>
        </div>

        {/* Document Grid */}
        {filteredDocs.length === 0 ? (
          <div className="bg-warm-white rounded-2xl p-16 text-center border border-sand/30">
            <div className="w-16 h-16 bg-mist rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-sand-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-charcoal mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>No documents found</h2>
            <p className="text-slate/60 text-sm mb-6">{search ? "Try a different search term" : "Upload your first document"}</p>
            <Link href="/dashboard/upload" className="bg-gradient-to-br from-terracotta to-gold text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:shadow-md transition inline-block">
              Upload Document
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredDocs.map((doc: any) => (
              <Link key={doc._id} href={`/dashboard/${doc._id}`}
                className="bg-warm-white rounded-2xl p-5 border border-sand/30 hover:shadow-lg hover:border-terracotta/20 transition-all group"
                style={{ boxShadow: '0 2px 8px rgba(45,43,38,0.04)' }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 bg-mist rounded-xl flex items-center justify-center text-xl">
                    {doc.fileType === "pdf" ? "📕" : doc.fileType === "docx" ? "📘" : "📄"}
                  </div>
                  <div>
                    {doc.status === "ready" && <span className="text-[10px] bg-olive/10 text-olive px-2 py-1 rounded-full font-semibold">Ready</span>}
                    {doc.status === "processing" && <span className="text-[10px] bg-gold/10 text-gold px-2 py-1 rounded-full font-semibold">Processing</span>}
                  </div>
                </div>
                <h3 className="font-semibold text-charcoal text-sm truncate group-hover:text-terracotta transition-colors">{doc.name}</h3>
                <p className="text-xs text-slate/50 mt-1.5">{doc.fileType?.toUpperCase()} · {doc.pageCount} pages</p>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-sand/30">
                  <span className="text-[10px] text-slate/40">{new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}