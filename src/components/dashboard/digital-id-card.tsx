"use client";

import Image from "next/image";
import type { User } from "@/lib/auth";
import { UnicardLogo } from "@/components/icons/unicard-logo";

function QRCodePlaceholder() {
    return (
        <svg viewBox="0 0 256 256" className="w-full h-full">
            <rect width="256" height="256" fill="white" />
            <rect width="64" height="64" x="32" y="32" fill="black" />
            <rect width="32" height="32" x="48" y="48" fill="white" />
            <rect width="64" height="64" x="160" y="32" fill="black" />
            <rect width="32" height="32" x="176" y="48" fill="white" />
            <rect width="64" height="64" x="32" y="160" fill="black" />
            <rect width="32" height="32" x="48" y="176" fill="white" />
            <rect width="16" height="16" x="112" y="32" fill="black" />
            <rect width="16" height="16" x="128" y="48" fill="black" />
            <rect width="16" height="16" x="96" y="64" fill="black" />
            <rect width="16" height="16" x="112" y="80" fill="black" />
            <rect width="16" height="16" x="128" y="96" fill="black" />
            <rect width="16" height="16" x="144" y="80" fill="black" />
            <rect width="16" height="16" x="160" y="112" fill="black" />
            <rect width="16" height="16" x="176" y="128" fill="black" />
            <rect width="16" height="16" x="192" y="144" fill="black" />
            <rect width="16" height="16" x="208" y="160" fill="black" />
            <rect width="16" height="16" x="160" y="160" fill="black" />
            <rect width_=\"16\" height="16" x="112" y="128" fill="black" />
            <rect width="16" height="16" x="96" y="144" fill="black" />
            <rect width="16" height="16" x="80" y="112" fill="black" />
        </svg>
    )
}


export function DigitalIdCard({ user }: { user: User }) {
  const isStudent = user.type === "student";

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
          <div className="relative w-32 h-32 shrink-0 rounded-lg overflow-hidden border-4 border-white/50 shadow-lg">
            {user.photoUrl && (
              <Image
                src={user.photoUrl}
                alt="User Photo"
                data-ai-hint="person portrait"
                width={128}
                height={128}
                className="object-cover"
              />
            )}
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-2xl font-bold leading-tight">
              {isStudent ? user.name : user.fullName}
            </p>
            <p className="text-base text-white/80">
              {user.type === 'student' ? user.studentNumber : user.type === 'staff' ? user.courseCode : user.type === 'administrator' || user.type === 'technician' ? user.workId : ''}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-5 gap-4 items-center">
            <div className="col-span-3 space-y-3 text-sm">
                <div className="grid grid-cols-3">
                    <span className="font-semibold text-white/70 col-span-1">Initials</span>
                    <span className="col-span-2">{isStudent ? user.initials : user.fullName.split(' ').map(n=>n[0]).join('.').toUpperCase()}</span>
                </div>
                {user.type === 'student' ? (
                  <div className="grid grid-cols-3">
                      <span className="font-semibold text-white/70 col-span-1">Course</span>
                      <span className="col-span-2">{user.courseCode}</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3">
                      <span className="font-semibold text-white/70 col-span-1">Department</span>
                      <span className="col-span-2">{user.courseCode}</span>
                  </div>
                )}
                 <div className="grid grid-cols-3">
                    <span className="font-semibold text-white/70 col-span-1">Campus</span>
                    <span className="col-span-2">{user.campusName}</span>
                </div>
            </div>
            <div className="col-span-2 p-1 bg-white rounded-md shadow-inner">
                <QRCodePlaceholder />
            </div>
        </div>
      </main>
      <footer className="px-6 pb-2 text-center">
        <div className="w-full h-1 bg-white/20 rounded-full"/>
      </footer>
    </div>
  );
}
