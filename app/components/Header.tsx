"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { logout, getAuthState } from "../lib/auth";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = getAuthState();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const navItems = [
    { href: "/", label: "Dashboard", exact: true },
    { href: "/users", label: "Users" },
    { href: "/products", label: "Products" },
    { href: "/orders", label: "Orders" },
  ];

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center justify-center">
            <img src="/odak-logo.png" alt="Odak Logo" width={50} height={50} />
            <h1 className="text-lg font-semibold text-gray-900">Odak Case Study</h1>
          </Link>
          <nav className="flex gap-4">
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {user?.fullName || user?.email}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

