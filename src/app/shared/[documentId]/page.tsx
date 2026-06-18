"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function SharedDocumentPage() {
  const params = useParams();
  const documentId = params.documentId as string;
  const [document, setDocument] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/documents/${documentId}`)
      .then(r => r.json())
      .then(data => {
        setDocument(data.document);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [documentId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-plum border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">📄</p>
          <h1 className="text-xl font-bold text-ink mb-2">Document Not Found</h1>
          <p className="text-muted text-sm">This document may have been removed or is private.</p>
          <Link href="/" className="inline-block mt-4 bg-plum text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-plum-dark transition">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-plum-dark text-white py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center">
              <span className="text-plum-dark font-bold text-sm">CP</span>
            </div>
            <span className="font-bold text-gold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>ChatPDF</span>
          </div>
          <Link href="/signup" className="bg-gold text-plum-dark px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gold-dark transition">
            Try ChatPDF
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <h1 className="text-2xl font-bold text-plum-dark mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {document.name}
          </h1>
          <p className="text-sm text-muted mb-6">
            {document.fileType?.toUpperCase()} · {document.pageCount} pages · Shared document
          </p>
          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-ink leading-relaxed" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {document.fullText || document.chunks?.map((c: any) => c.content).join('\n\n') || "No content available"}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}