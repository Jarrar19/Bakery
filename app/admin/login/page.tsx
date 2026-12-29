"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, Eye, EyeOff, AlertCircle } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const safeRedirect =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push(safeRedirect);
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Sign in failed. Please check your credentials.");
      }
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#FFFDF9] p-8 md:p-10 border border-[#DFD3C3]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#635147] hover:text-[#231712] transition-colors mb-8"
        >
          <ArrowLeft size={14} aria-hidden="true" /> Back to Bakehouse
        </Link>

        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-11 h-11 border border-[#DFD3C3] bg-[#F6F1E8] text-[#9A4A28] flex items-center justify-center">
            <Lock size={18} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#9A4A28] uppercase tracking-[0.26em]">
              SweetSpot Staff Portal
            </p>
            <h1 className="font-heading text-3xl font-medium text-[#231712]">
              Staff Sign In
            </h1>
          </div>
        </div>

        <p className="text-sm text-[#635147] mb-7">
          Sign in to manage kitchen orders, prep lists, and daily menu stock.
        </p>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
              Username
            </label>
            <input
              required
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3.5 pr-11 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#635147] hover:text-[#231712] cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-12 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer disabled:opacity-60 mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
          >
            {isSubmitting ? "Signing in..." : "Sign In to Kitchen Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F1E8] flex items-center justify-center p-6 text-sm text-[#635147]">
          Loading sign in...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
