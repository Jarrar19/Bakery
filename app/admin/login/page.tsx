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
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl border border-gray-100">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-black transition mb-6 bg-gray-50 px-3.5 py-2 rounded-full border border-gray-100"
        >
          <ArrowLeft size={14} /> Back to Storefront
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 rounded-2xl bg-pink-50 text-primary flex items-center justify-center">
            <Lock size={20} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-pink-600 uppercase tracking-widest block">
              SweetSpot Staff Portal
            </span>
            <h1 className="text-2xl font-heading font-black text-gray-900">
              Admin Sign In
            </h1>
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-6">
          Sign in to manage kitchen orders, prep lists, and menu availability.
        </p>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-100 text-red-700 text-xs font-medium flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              Username
            </label>
            <input
              required
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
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
                className="w-full p-3.5 pr-11 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-3.5 rounded-full font-bold text-sm hover:bg-pink-600 transition shadow-lg shadow-pink-200 cursor-pointer disabled:opacity-60 mt-2"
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
        <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 text-sm text-gray-500">
          Loading sign in...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
