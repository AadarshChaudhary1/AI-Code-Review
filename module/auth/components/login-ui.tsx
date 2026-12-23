"use client"

import { useState } from "react"
import { Github } from "lucide-react"
import {signIn,signOut,useSession,signUp} from "@/lib/auth-client"

export default function LoginUI() {
  const [isLoading, setIsLoading] = useState(false)

  const handleGithubLogin = async () => {
    try {
      setIsLoading(true)

      // 🔥 THIS LINE WAS MISSING
      await signIn.social({
        provider:"github"
      })

      // After this, browser redirects → do NOT set loading false
    } catch (error) {
      console.error("GitHub login failed:", error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-black via-black to-zinc-900 text-white flex">
      {/* LEFT */}
      <div className="flex-1 flex flex-col justify-center px-12 py-16">
        <div className="max-w-lg">
          <div className="mb-16">
            <div className="inline-flex items-center gap-2 text-2xl font-bold">
              <div className="w-8 h-8 bg-orange-500 rounded-full" />
              <span>CodeReview</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Cut Code Review Time & Bugs in Half.
            <span className="block">Instantly.</span>
          </h1>

          <p className="text-lg text-gray-400">
            Supercharge your team to ship faster with the most advanced AI code
            reviews.
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex-1 flex flex-col justify-center items-center px-12 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
            <p className="text-gray-400">
              Login using one of the following providers:
            </p>
          </div>

          <button
            onClick={handleGithubLogin}
            disabled={isLoading}
            className="w-full py-3 px-4 bg-white text-black rounded-lg font-semibold
              hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors flex items-center justify-center gap-3 mb-8"
          >
            <Github size={20} />
            {isLoading ? "Signing in..." : "GitHub"}
          </button>

          <div className="space-y-4 text-center text-sm text-gray-400">
            <div>
              New to CodeReview?{" "}
              <a className="text-orange-500 font-semibold">Sign Up</a>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-700 flex justify-center gap-4 text-xs">
              <a>Terms of Use</a>
              <span>and</span>
              <a>Privacy Policy</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
