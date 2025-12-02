"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "./lib/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect based on auth state
    if (isAuthenticated()) {
      router.replace("/users");
    } else {
      router.replace("/login");
    }
  }, [router]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  );
}
