"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../lib/auth";
import Header from "./Header";
import Loading from "./Loading";

interface PageLayoutProps {
  children: ReactNode;
  requireAuth?: boolean;
}

export default function PageLayout({ children, requireAuth = true }: PageLayoutProps) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(!requireAuth);

  useEffect(() => {
    if (requireAuth) {
      if (!isAuthenticated()) {
        router.replace("/login");
      } else {
        setIsReady(true);
      }
    }
  }, [router, requireAuth]);

  if (!isReady) {
    return <Loading fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {children}
      </main>
    </div>
  );
}

