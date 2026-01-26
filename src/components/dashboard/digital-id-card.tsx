"use client";

import Image from "next/image";
import type { Student } from "@/lib/auth";
import { UnicardLogo } from "@/components/icons/unicard-logo";
import { User as UserIcon } from "lucide-react";

export function DigitalIdCard({ user }: { user: Student }) {

  return (
    <div className="w-full max-w-sm rounded-2xl bg-gradient-to-br from-primary via-blue-800 to-indigo-900 text-primary-foreground shadow-2xl overflow-hidden font-sans">
      <header className="flex items-center justify-between p-4 bg-black/20">
        <div className="flex items-center gap-2">
            <UnicardLogo className="h-8 w-8 text-white"/>
            <span className="font-bold text-lg tracking-wider">UNICARD</span>
        </div>
        <span className="text-xs font-semibold uppercase bg-accent/80 text-accent-foreground px-2 py-1 rounded-md">
          {user.type}
        </span>
      </header>

      <main className="p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-32 h-40 shrink-0 rounded-lg overflow-hidden border-4 border-white/50 shadow-lg flex items-center justify-center bg-black/20">
            {user.photoUrl ? (
              <Image
                src={user.photoUrl}
                alt="User Photo"
                data-ai-hint="person portrait"
                fill
                className="object-cover"
              />
            ) : (
                <UserIcon className="w-20 h-20 text-white/50" />
            )}
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-2xl font-bold leading-tight">
              {user.name}
            </p>
            <p className="text-base text-white/80">
              {user.studentNumber}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3 text-sm">
            <div className="grid grid-cols-3">
                <span className="font-semibold text-white/70 col-span-1">Course</span>
                <span className="col-span-2">{user.courseName} ({user.courseCode})</span>
            </div>
            <div className="grid grid-cols-3">
                <span className="font-semibold text-white/70 col-span-1">Year</span>
                <span className="col-span-2">{user.yearOfStudy}</span>
            </div>
            <div className="grid grid-cols-3">
                <span className="font-semibold text-white/70 col-span-1">Campus</span>
                <span className="col-span-2">{user.campusName}</span>
            </div>
        </div>
      </main>
      <footer className="px-6 pb-2 text-center">
        <div className="w-full h-1 bg-white/20 rounded-full"/>
      </footer>
    </div>
  );
}
