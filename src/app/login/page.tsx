"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setError(data.error);
    else router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="card-executive p-8">
          <div className="text-center mb-8">
            <Link href="/" className="text-sm text-[#2F3020]/40 hover:text-[#2F3020] mb-6 inline-block">← Back</Link>
            <h1 className="text-2xl font-bold text-[#2F3020] mb-1">Welcome back</h1>
            <p className="text-sm text-[#2F3020]/50">Sign in to your account</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" className="input-executive" placeholder="Email" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
            <input type="password" className="input-executive" placeholder="Password" value={form.password}
              onChange={e => setForm({...form, password: e.target.value})} required />
            {error && <p className="text-sm text-[#B83C3C] bg-[#B83C3C]/5 p-3 rounded-xl">{error}</p>}
            <button type="submit" disabled={loading} className="btn-executive w-full">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="text-center text-sm text-[#2F3020]/50 mt-6">
            No account? <Link href="/signup" className="text-[#D96846] font-semibold hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}