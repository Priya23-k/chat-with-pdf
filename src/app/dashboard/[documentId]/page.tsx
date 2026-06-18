"use client";
import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

const SUGGESTED_QUESTIONS = [
  { icon: "📋", text: "Summarize this document" },
  { icon: "🔑", text: "What are the key points?" },
  { icon: "💡", text: "Extract skills mentioned" },
  { icon: "🎓", text: "Show education details" },
  { icon: "💼", text: "What is the experience?" },
  { icon: "📊", text: "What is the CGPA?" },
];

const DOWNLOAD_FORMATS = [
  { format: "txt", label: "Plain Text (.txt)", icon: "📄", mime: "text/plain" },
  { format: "md", label: "Markdown (.md)", icon: "📝", mime: "text/markdown" },
  { format: "html", label: "Web Page (.html)", icon: "🌐", mime: "text/html" },
  { format: "rtf", label: "Rich Text (.rtf)", icon: "📋", mime: "text/rtf" },
];

export default function DocumentChatPage() {
  const params = useParams();
  const documentId = params.documentId as string;
  const [document, setDocument] = useState<any>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"preview" | "chat">("preview");

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const [showShare, setShowShare] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save permanently to database
  const handleSaveEdit = async () => {
    setSaveMessage("Saving...");
    try {
      const res = await fetch(`/api/documents/${documentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullText: editedText }),
      });
      const data = await res.json();
      console.log("SAVE RESPONSE:", data); // ← ADD THIS DEBUG LINE
      
      if (res.ok && data.success) {
        setDocument((prev: any) => ({ ...prev, fullText: editedText }));
        setSaveMessage("✓ Saved!");
        setIsEditing(false);
        setTimeout(() => setSaveMessage(""), 2000);
      } else {
        setSaveMessage("✗ Failed: " + (data.error || "Unknown"));
      }
    } catch (e: any) {
      setSaveMessage("✗ Error: " + e.message);
    }
  };

  useEffect(() => {
    const fetchDoc = () => {
      fetch(`/api/documents/${documentId}`).then(r => r.json()).then(data => {
        setDocument(data.document);
        // Load saved/full text from database (permanent)
        setEditedText(data.document?.fullText || "");
        if (data.document?.status !== "processing") {
          setLoading(false);
          clearInterval(interval);
        }
      });
    };
    fetchDoc();
    const interval = setInterval(fetchDoc, 2000);

    const loadOrCreateChat = async () => {
      const existingChats = await fetch(`/api/chat?documentId=${documentId}`)
        .then(r => r.json())
        .catch(() => ({ chats: [] }));

      if (existingChats.chats?.length > 0) {
        const latestChat = existingChats.chats[0];
        setChatId(latestChat._id);
        setMessages(latestChat.messages || []);
      } else {
        const newChat = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ documentId }),
        }).then(r => r.json());
        setChatId(newChat.chat?._id);
      }
    };

    loadOrCreateChat();
    return () => clearInterval(interval);
  }, [documentId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || !chatId || sending) return;

    const userMsg = { role: "user", content: messageText, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch(`/api/chat/${chatId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageText }),
      });
      const data = await res.json();
      if (data.message) {
        setMessages(prev => [...prev, {
          ...data.message,
          createdAt: data.message.createdAt || new Date().toISOString()
        }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Error", createdAt: new Date().toISOString() }]);
    }
    setSending(false);
  };

  // Multi-format download
  const handleDownload = async (format: string) => {
    setShowDownloadMenu(false);
    const text = editedText || "";
    const name = document?.name || "document";

    switch (format) {
      case "txt":
        downloadFile(text, `${name}.txt`, "text/plain");
        break;
      case "md":
        downloadFile(text, `${name}.md`, "text/markdown");
        break;
      case "html":
        const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>${name}</title>
<style>body{max-width:800px;margin:40px auto;font-family:Georgia,serif;line-height:1.8;color:#333;padding:0 20px}pre{white-space:pre-wrap;font-family:Georgia,serif}</style>
</head><body><pre>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre></body></html>`;
        downloadFile(htmlContent, `${name}.html`, "text/html");
        break;
      case "rtf":
        const rtfContent = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Georgia;}}\\f0\\fs24 ${text.replace(/\n/g, "\\par ")}`;
        downloadFile(rtfContent, `${name}.rtf`, "text/rtf");
        break;
    }
  };

    const downloadFile = (content: string, filename: string, mime: string) => {
    if (typeof window === "undefined") return;
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = filename;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/view/${documentId}?ref=shared`;
    setShareLink(link);
    setShowShare(true);
  };

  const wordCount = editedText?.split(/\s+/).filter(Boolean).length || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFAF5] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-4 border-[#F8D299] rounded-full"></div>
            <div className="absolute inset-0 border-4 border-[#804A8A] rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="text-[#3A0353] font-bold text-lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Preparing Document</p>
          <p className="text-[#6B5B6E] text-sm">Loading your content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#FFFAF5] overflow-hidden">
      {/* HEADER */}
      <header className="h-14 bg-[#3A0353] flex items-center px-4 gap-3 flex-shrink-0 z-30 shadow-lg">
        <Link href="/dashboard" className="p-1.5 hover:bg-white/10 rounded-lg transition">
          <svg className="w-4 h-4 text-[#F8D299]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-[#F8D299] text-sm truncate" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {document?.name || "Untitled"}
          </h1>
          <p className="text-[10px] text-[#F8D299]/60">{document?.fileType?.toUpperCase()} · {document?.pageCount || 0} pages · {wordCount} words</p>
        </div>

        {saveMessage && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${saveMessage.includes("✓") ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
            {saveMessage}
          </span>
        )}

        <div className="flex items-center gap-1.5">
          {/* Edit button - shows for all documents */}
          <button onClick={() => isEditing ? handleSaveEdit() : setIsEditing(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${isEditing ? "bg-green-500 text-white" : "bg-white/10 text-[#F8D299] hover:bg-white/20"}`}>
            {isEditing ? "💾 Save" : "✏️ Edit"}
          </button>
          
          {/* Multi-format Download */}
          <div className="relative">
            <button onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-[#F8D299] hover:bg-white/20 transition">
              📥 Download
            </button>
            {showDownloadMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-[#E8D5E8] py-2 z-50 min-w-[200px]">
                <p className="px-3 py-1 text-[10px] text-[#6B5B6E] uppercase font-bold">Download as</p>
                {DOWNLOAD_FORMATS.map((f) => (
                  <button key={f.format} onClick={() => handleDownload(f.format)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#FFFAF5] transition flex items-center gap-2 text-[#3A0353]">
                    <span>{f.icon}</span> {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={handleShare}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-[#F8D299] hover:bg-white/20 transition">
            🔗 Share
          </button>

          <div className="lg:hidden flex bg-white/10 rounded-lg p-0.5 gap-0.5 ml-2">
            <button onClick={() => setMobilePanel("preview")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mobilePanel === "preview" ? "bg-[#F8D299] text-[#3A0353]" : "text-[#F8D299]"}`}>📄</button>
            <button onClick={() => setMobilePanel("chat")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mobilePanel === "chat" ? "bg-[#F8D299] text-[#3A0353]" : "text-[#F8D299]"}`}>💬</button>
          </div>
        </div>
      </header>

      {/* 3-PANEL BODY */}
      <div className="flex-1 flex overflow-hidden">

        {/* PANEL 1: SIDEBAR */}
        <div className="hidden lg:flex flex-col flex-shrink-0 border-r border-[#E8D5E8] overflow-y-auto w-[280px]"
          style={{ background: 'linear-gradient(180deg, #F8F0FA 0%, #FDF8FD 100%)' }}>
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-[#E8D5E8] shadow-sm">
              <h3 className="text-xs font-bold text-[#804A8A] uppercase tracking-wider mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>📄 Document Info</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Pages", value: document?.pageCount || 0 },
                  { label: "Words", value: wordCount.toLocaleString() },
                  { label: "Format", value: document?.fileType?.toUpperCase() },
                  { label: "Status", value: "Ready ✓" },
                ].map((s, i) => (
                  <div key={i} className="bg-[#FFFAF5] rounded-xl p-2.5 text-center">
                    <p className="text-lg font-bold text-[#804A8A]">{s.value}</p>
                    <p className="text-[10px] text-[#6B5B6E] uppercase tracking-wider">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#E8D5E8] shadow-sm">
              <h3 className="text-xs font-bold text-[#804A8A] uppercase tracking-wider mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>📋 History</h3>
              <div className="space-y-2">
                {["Document Uploaded", "AI Analysis Complete", "Ready for Chat"].map((h, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs">
                    <div className="w-1.5 h-1.5 bg-[#804A8A] rounded-full"></div>
                    <span className="text-[#3A0353]">{h}</span>
                    <span className="text-[#6B5B6E] ml-auto text-[10px]">{new Date().toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PANEL 2: DOCUMENT PREVIEW */}
        <div className={`${mobilePanel === "preview" ? "flex" : "hidden"} lg:flex flex-1 flex-col bg-white overflow-hidden min-w-0`}>
          {document?.fileType === "pdf" && document?.fileUrl && !isEditing ? (
            <iframe
              src={`${document.fileUrl}#toolbar=0&navpanes=0`}
              className="flex-1 w-full border-none"
              title={document.name}
            />
          ) : isEditing ? (
            <>
              <div className="bg-[#FFFAF5] border-b border-[#E8D5E8] px-4 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#3A0353]">📄 Editing</span>
                  <span className="text-[#F59E51] animate-pulse">Unsaved changes</span>
                </div>
                <button onClick={handleSaveEdit}
                  className="bg-green-500 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-green-600 transition">
                  💾 Save
                </button>
              </div>
              <div className="overflow-auto p-6 flex-1">
                <textarea value={editedText} onChange={e => setEditedText(e.target.value)}
                  className="w-full h-full min-h-[400px] text-sm text-[#3A0353] leading-relaxed resize-none focus:outline-none bg-white rounded-2xl p-8 border border-[#E8D5E8]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", lineHeight: '1.9' }} />
              </div>
            </>
          ) : (
            <>
              <div className="bg-[#FFFAF5] border-b border-[#E8D5E8] px-4 py-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#3A0353]">📄 Document Preview</span>
                <div className="flex items-center gap-3 text-[#6B5B6E]">
                  <span>{wordCount.toLocaleString()} words</span>
                  <span>·</span>
                  <span>{editedText?.length?.toLocaleString()} chars</span>
                </div>
              </div>
              <div className="overflow-auto p-6 flex-1 flex items-start justify-center">
                <div className="bg-white rounded-2xl p-10 max-w-3xl w-full min-h-[400px] border border-[#E8D5E8] shadow-sm">
                  <h2 className="text-xl font-bold text-[#3A0353] mb-6 pb-4 border-b-2 border-[#804A8A]/20"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}>{document?.name}</h2>
                  <div className="text-sm text-[#3A0353] leading-[1.9] whitespace-pre-wrap"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    {editedText || "No content to display"}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* PANEL 3: AI CHAT */}
        <div className={`${mobilePanel === "chat" ? "flex" : "hidden"} lg:flex flex-col flex-shrink-0 border-l border-[#E8D5E8] overflow-hidden w-[400px]`}
          style={{ background: 'linear-gradient(180deg, #FFFDF5 0%, #FFF8EB 100%)' }}>
          <div className="p-4 border-b border-[#E8D5E8] bg-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-[#804A8A] to-[#3A0353] rounded-full flex items-center justify-center shadow-md">
                <svg className="w-4 h-4 text-[#F8D299]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-[#3A0353] text-sm" style={{ fontFamily: "'Cormorant Garamond', serif" }}>AI Assistant</h3>
                <p className="text-[10px] text-[#6B5B6E]">Ask anything about this document</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 bg-[#F8D299]/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-7 h-7 text-[#804A8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-[#3A0353]">Start a conversation</p>
                <p className="text-xs text-[#6B5B6E] mt-1">AI will answer based on the document</p>
                <div className="mt-4 space-y-1.5">
                  <p className="text-[10px] font-bold text-[#6B5B6E] uppercase tracking-wider mb-2">💡 Suggested</p>
                  {SUGGESTED_QUESTIONS.map((q, i) => (
                    <button key={i} onClick={() => handleSend(q.text)}
                      className="w-full flex items-center gap-2.5 text-left bg-white hover:bg-[#804A8A]/5 border border-[#E8D5E8] rounded-xl px-3.5 py-2.5 text-xs text-[#3A0353] hover:text-[#804A8A] transition-all group">
                      <span className="text-sm group-hover:scale-110 transition-transform">{q.icon}</span>
                      <span className="font-medium">{q.text}</span>
                      <svg className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 text-[#804A8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === "user"
                      ? "bg-gradient-to-br from-[#804A8A] to-[#3A0353] text-white rounded-br-md shadow-md"
                      : "bg-white text-[#3A0353] rounded-bl-md border border-[#E8D5E8] shadow-sm"}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-[9px] opacity-40 mt-1.5">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-bl-md px-5 py-4 border border-[#E8D5E8] shadow-sm">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 bg-[#804A8A]/40 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#E8D5E8] p-3 bg-white">
            <div className="flex items-end gap-2 bg-[#FFFAF5] rounded-2xl p-2 border border-[#E8D5E8] focus-within:border-[#804A8A]/40 transition">
              <textarea value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Ask about this document..." rows={1}
                className="flex-1 bg-transparent resize-none text-sm text-[#3A0353] placeholder:text-[#6B5B6E] py-2 px-2 focus:outline-none"
                disabled={sending} />
              <button onClick={() => handleSend()} disabled={sending || !input.trim()}
                className="bg-gradient-to-br from-[#804A8A] to-[#3A0353] text-[#F8D299] p-2.5 rounded-xl hover:shadow-lg transition disabled:opacity-40 flex-shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SHARE MODAL */}
      {showShare && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowShare(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-[#E8D5E8]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#3A0353]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>📤 Share Document</h2>
              <button onClick={() => setShowShare(false)} className="text-[#6B5B6E] hover:text-[#3A0353] transition">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="bg-[#FFFAF5] rounded-2xl p-6 mb-4 flex flex-col items-center justify-center">
              {shareLink ? (
                <>
                  <QRCodeSVG value={shareLink} size={180} fgColor="#3A0353" bgColor="#FFFAF5" level="M" includeMargin={true} />
                  <p className="text-[10px] text-[#6B5B6E] mt-3 text-center">Scan to open document</p>
                </>
              ) : (
                <div className="w-[180px] h-[180px] flex items-center justify-center">
                  <p className="text-[#6B5B6E] text-sm">Generating QR...</p>
                </div>
              )}
            </div>
            <div className="space-y-2 mb-4">
              <p className="text-xs font-semibold text-[#3A0353]">Share Link</p>
              <div className="flex items-center gap-2 bg-[#FFFAF5] rounded-xl p-3 border border-[#E8D5E8]">
                <input value={shareLink} readOnly className="flex-1 bg-transparent text-xs text-[#3A0353] focus:outline-none truncate" />
                <button onClick={() => { navigator.clipboard.writeText(shareLink); alert("Link copied!"); }}
                  className="bg-[#804A8A] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#3A0353] transition flex-shrink-0">Copy</button>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareLink)}`, '_blank')}
                className="flex-1 bg-green-500 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-green-600 transition">WhatsApp</button>
              <button onClick={() => window.open(`mailto:?subject=Shared Document&body=${encodeURIComponent(shareLink)}`, '_blank')}
                className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-blue-600 transition">Email</button>
            </div>
            <button onClick={() => setShowShare(false)}
              className="w-full bg-[#F8D299] text-[#3A0353] py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F59E51] transition mt-3">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}