"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { DigitalIdCard } from "@/components/dashboard/digital-id-card";
import { useAuth } from "@/context/auth-context";
import { Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Student } from "@/lib/auth";
import html2canvas from "html2canvas";

export default function ViewCardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && user && user.type === 'student' && !user.photoUrl) {
      router.replace("/dashboard/create");
    }
  }, [user, isLoading, router]);
  
  const handleDownload = () => {
    if (cardRef.current) {
      html2canvas(cardRef.current, { useCORS: true, allowTaint: true }).then((canvas) => {
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `digital-id-${user?.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }
  };

  if (isLoading || !user || user.type !== 'student') {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user.photoUrl) {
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
    <div className="flex flex-col items-center justify-start gap-6 py-8">
      <div ref={cardRef}>
        <DigitalIdCard user={user as Student} />
      </div>
      <Button onClick={handleDownload}>
        <Download className="mr-2 h-4 w-4" />
        Download ID
      </Button>
    </div>
  );
}
