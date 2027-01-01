"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  User,
  LayoutDashboard,
  LogIn,
  LogOut,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { mainNavItems } from "@/constants/navigation";
import { useUIStore } from "@/lib/store";
import { useAuthStore } from "@/lib/store/use-auth-store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleSidebar } = useUIStore();
  const { role, user, profile, initializeAuth, isInitialized, signOutStore } =
    useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initializeAuth();
    }
  }, [initializeAuth, isInitialized]);

  const getDashboardPath = () => {
    if (role === "recruiter") return "/recruiter";
    if (role === "admin") return "/admin";
    return "/dashboard";
  };

  const [logoutError, setLogoutError] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const handleLogout = async () => {
    setLogoutError(false);
    setLoggingOut(true);
    try {
      await signOutStore();
      router.replace("/login");
    } catch {
      setLogoutError(true);
    } finally {
      setLoggingOut(false);
    }
  };

  if (pathname === "/login" || pathname.startsWith("/signup")) {
    return (
      <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-[#080B12]/90 backdrop-blur-md">
        <div className="container flex h-14 items-center justify-between px-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold tracking-wider text-foreground"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-black text-primary-foreground">
              NH
            </div>
            <span className="text-sm font-bold tracking-tight">NEXT HIRE</span>
          </Link>
          <Link
            href="/"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Back to site
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-[#080B12]/90 backdrop-blur-md">
      <div className="container flex h-14 items-center justify-between px-4 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-bold tracking-wider text-foreground"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-black text-primary-foreground">
            NH
          </div>
          <span className="text-sm font-bold tracking-tight">NEXT HIRE</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {mainNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.title}
                {isActive && (
                  <span className="absolute inset-x-1 -bottom-px h-[2px] bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href={getDashboardPath()} aria-label="Open workspace" className={buttonVariants({variant:"ghost",size:"sm",className:"gap-1.5 text-xs"})}>
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Workspace</span>
                </Link>
              <Link
                href={getDashboardPath()}
                aria-label="Your account"
                className="flex items-center gap-2 pl-1"
              >
                <Avatar
                  fallback={(profile?.full_name || user?.email || "U").slice(
                    0,
                    2
                  )}
                  size="sm"
                  className="h-7 w-7 border border-border/60"
                />
                <span className="hidden text-xs font-medium text-foreground sm:inline">
                  {(
                    profile?.full_name ||
                    user?.user_metadata?.full_name ||
                    ""
                  ).split(" ")[0] || "Account"}
                </span>
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                aria-label="Log out"
                isLoading={loggingOut}
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/recruiter" className={cn(buttonVariants({variant:"ghost",size:"sm",className:"gap-1.5 text-xs"}),"hidden md:inline-flex")}>
                  <User className="h-3.5 w-3.5" />
                  <span>For Recruiters</span>
                </Link>
              <Link href="/login" className={buttonVariants({variant:"outline",size:"sm",className:"gap-1.5 text-xs"})}>
                  <LogIn className="h-3.5 w-3.5" />
                  Login
                </Link>
              <Link href="/signup" className={buttonVariants({size:"sm",className:"gap-1.5 text-xs font-semibold"})}>
                  Get Started <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="rounded-md lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
      {logoutError && <p role="alert" className="container px-4 pb-2 text-sm text-muted-foreground">Unable to sign out. Please try again.</p>}
    </header>
  );
}
