"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Bot,
  Code2,
  Briefcase,
  Sparkles,
  Target,
  Clock,
  CheckCircle2,
  Zap,
  Flame,
} from "lucide-react";
import {
  Card,
  CardHeader,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/store/use-auth-store";
import { fetchStudentDashboardData } from "@/services/student-dashboard-service";

export default function StudentDashboardPage() {
  const { user, profile } = useAuthStore();
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchStudentDashboardData>>>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Reset derived load state during render when the user changes
  // (React "adjusting state when a prop changes" pattern); the effect
  // below only fetches, its setters run after the await settles.
  const [prevUserId, setPrevUserId] = useState(user?.id);
  if (user?.id !== prevUserId) {
    setPrevUserId(user?.id);
    setData(null);
    setLoadError(false);
    setIsLoading(Boolean(user?.id));
  }

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    fetchStudentDashboardData(user.id)
      .then((result) => {
        if (active) {
          setData(result);
          setLoadError(!result);
        }
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [user?.id]);

  const studentName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    (user?.email || "").split("@")[0] ||
    "Student";
  const metrics = data?.metrics;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start justify-between gap-6 rounded-xl border border-border/60 bg-card p-6 shadow-elevation-1 md:flex-row md:items-center md:p-8"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="default">Student Workspace</Badge>
            <Badge variant="success">
              <Sparkles className="mr-1 h-3 w-3" /> ATS Score:{" "}
              {data?.studentProfile?.ats_score != null ? `${data.studentProfile.ats_score}/100` : "Not assessed"}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {studentName}
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Build your profile, explore opportunities, and prepare for your next interview.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/profile" className={buttonVariants({ variant: "outline", size: "sm" })}>Edit Profile</Link>
          <Link href="/dashboard/ai-interview" className={buttonVariants({ size: "sm", className: "gap-1.5" })}><Bot className="h-4 w-4" aria-hidden="true" /> Start AI Interview</Link>
        </div>
      </motion.div>

      {isLoading && <p role="status" className="text-sm text-muted-foreground">Loading your career metrics…</p>}
      {loadError && <p role="alert" className="text-sm text-muted-foreground">Your dashboard data is unavailable right now.</p>}
      {!user && <p className="text-sm text-muted-foreground">You are exploring as a guest. <Link href="/login" className="text-primary underline">Sign in</Link> to see personal metrics.</p>}
      {/* Metrics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Card>
          <CardHeader className="p-4">
            <span className="text-[11px] font-medium uppercase text-muted-foreground">
              Profile Completion
            </span>
            <div className="mt-1.5 text-2xl font-bold text-primary">
              {metrics ? `${metrics.profileCompletion}%` : "—"}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${metrics?.profileCompletion ?? 0}%` }}
              />
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <span className="text-[11px] font-medium uppercase text-muted-foreground">
              ATS Score
            </span>
            <div className="mt-1.5 text-2xl font-bold text-primary">
              {data?.studentProfile?.ats_score != null ? `${data.studentProfile.ats_score}/100` : "—"}
            </div>
            <p className="mt-1 text-[10px] font-medium text-emerald-500">
              Resume assessment
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <span className="text-[11px] font-medium uppercase text-muted-foreground">
              Applications
            </span>
            <div className="mt-1.5 text-2xl font-bold">
              {metrics?.totalApplications ?? "—"}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Active Pipeline
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <span className="text-[11px] font-medium uppercase text-muted-foreground">
              Interviews
            </span>
            <div className="mt-1.5 text-2xl font-bold text-emerald-500">
              {metrics?.interviewInvitations ?? "—"}
            </div>
            <p className="mt-1 text-[10px] font-medium text-emerald-500">
              Invitations Active
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="p-4">
            <span className="flex items-center gap-1 text-[11px] font-medium uppercase text-muted-foreground">
              <Flame className="h-3 w-3 text-amber-500" /> Streak
            </span>
            <div className="mt-1.5 text-2xl font-bold text-amber-500">
              Not tracked
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">
              Practice regularly
            </p>
          </CardHeader>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Zap className="h-4 w-4 text-primary" /> Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            {
              href: "/dashboard/resume",
              icon: FileText,
              label: "Build Resume",
            },
            {
              href: "/dashboard/ai-interview",
              icon: Bot,
              label: "AI Interview",
            },
            { href: "/dashboard/coding", icon: Code2, label: "Practice Code" },
            {
              href: "/dashboard/jobs",
              icon: Briefcase,
              label: "Apply to Jobs",
            },
            {
              href: "/dashboard/applications",
              icon: CheckCircle2,
              label: "Applications",
            },
          ].map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="cursor-pointer p-4 text-center transition-colors hover:bg-muted/50">
                <action.icon className="mx-auto h-5 w-5 text-primary" />
                <p className="mt-2 text-xs font-medium">{action.label}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Career Progress & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="space-y-5 p-6 lg:col-span-1">
          <div className="border-b border-border/40 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Target className="h-4 w-4 text-primary" /> Placement Readiness
            </h2>
            <p className="text-xs text-muted-foreground">
              AI Career Track Indicators
            </p>
          </div>

          <div className="space-y-4">
            {[
              { label: "Profile Details", value: metrics ? `${metrics.profileCompletion}%` : "Not available", width: `${metrics?.profileCompletion ?? 0}%` },
            ].map((item, i) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span>{item.label}</span>
                  <span className="text-primary">{item.value}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: item.width }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-5 p-6 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4 text-primary" /> Recent Activity
            </h2>
            <Link
              href="/dashboard/notifications"
              className="text-xs text-primary hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="space-y-3.5">
            <p className="text-sm text-muted-foreground">Activity history is not available yet. View your notifications for updates.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
