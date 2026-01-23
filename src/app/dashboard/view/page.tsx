"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DigitalIdCard } from "@/components/dashboard/digital-id-card";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ViewCardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && !user.photoUrl) {
      // If the card hasn't been created, redirect to the creation page.
      router.replace("/dashboard/create");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user.photoUrl) {
    // This state is temporary until redirection happens.
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-muted-foreground">You haven't created your ID card yet.</p>
            <Button asChild>
                <Link href="/dashboard/create">Create One Now</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-start py-8">
      <DigitalIdCard user={user} />
    </div>
  );
}
