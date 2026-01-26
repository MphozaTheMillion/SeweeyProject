"use client";

import Link from "next/link";
import {
  Card,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { ArrowRight, Lock, View, Users, History } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (user?.type === 'administrator') {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">
                    Administrator Dashboard
                </h1>
                <p className="text-lg text-muted-foreground">
                    Welcome, {user.fullName}. Manage students and monitor activity from here.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link href="/dashboard/verify" className="block group">
                    <Card className="p-6 h-full hover:border-primary transition-colors bg-card">
                        <div className="flex justify-between items-start">
                            <div className="mb-4 w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10">
                                <Users className="w-6 h-6 text-primary" />
                            </div>
                            <ArrowRight className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
                        </div>
                        <h2 className="text-xl font-semibold mb-1">View All Users</h2>
                        <p className="text-muted-foreground">
                            Add, manage, and view all student accounts on campus.
                        </p>
                    </Card>
                </Link>
                <Link href="/dashboard/activity" className="block group">
                  <Card className="p-6 h-full hover:border-primary transition-colors bg-card">
                      <div className="flex justify-between items-start">
                          <div className="mb-4 w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10">
                              <History className="w-6 h-6 text-primary" />
                          </div>
                          <ArrowRight className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h2 className="text-xl font-semibold mb-1">Activity Logs</h2>
                      <p className="text-muted-foreground">
                          Review recent student logins and card view activities.
                      </p>
                  </Card>
                </Link>
            </div>
        </div>
    );
  }

  // Student Dashboard
  const hasCard = !!user?.photoUrl;
  const nextCreationDate = new Date("2026-11-23T00:00:00Z");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
          Welcome, {user?.type === "student" ? user.name : user?.fullName}!
        </h1>
        <p className="text-lg text-muted-foreground">
          Manage your digital ID card from here.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          className={`p-6 flex flex-col justify-between ${
            hasCard ? "bg-card" : "bg-card"
          }`}
        >
          <div>
            <div className={`mb-4 w-12 h-12 flex items-center justify-center rounded-lg ${hasCard ? "bg-muted" : "bg-primary/10"}`}>
              <Lock className={`w-6 h-6 ${hasCard ? "text-muted-foreground" : "text-primary"}`} />
            </div>
            <h2 className="text-xl font-semibold mb-1">Create Digital Card</h2>
            {hasCard ? (
              <>
                <p className="text-sm font-medium text-muted-foreground">Unavailable</p>
                <p className="text-sm text-muted-foreground mt-4">
                  You can create a new card on{" "}
                  {nextCreationDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                  .
                </p>
              </>
            ) : (
                <>
                    <p className="text-muted-foreground mb-4">Complete your profile by creating your digital ID.</p>
                     <Button asChild className="w-full sm:w-auto mt-auto">
                        <Link href="/dashboard/create">
                            Create ID <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </>
            )}
          </div>
          {!hasCard && <div className="mt-auto"/> /* to push button to bottom */}
        </Card>
        
        <Link href={hasCard ? "/dashboard/verify-identity" : "#"} className={`block ${!hasCard ? 'opacity-50 cursor-not-allowed' : ''}`}>
          <Card className="p-6 h-full group hover:border-primary transition-colors bg-card">
            <div className="flex justify-between items-start">
              <div className="mb-4 w-12 h-12 flex items-center justify-center rounded-lg bg-primary/10">
                <View className="w-6 h-6 text-primary" />
              </div>
              <ArrowRight className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
            <h2 className="text-xl font-semibold mb-1">View Digital Card</h2>
            <p className="text-muted-foreground mb-4">Display your current ID.</p>
            <p className="text-sm text-muted-foreground">
              Display your existing digital ID card. You can show this card for
              verification on campus.
            </p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
