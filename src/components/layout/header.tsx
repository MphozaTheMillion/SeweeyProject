"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User as UserIcon, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth-context";
import { UnicardLogo } from "@/components/icons/unicard-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProfileView } from "./profile-view";

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };
  
  const getInitials = () => {
    if(!user) return "U";
    if (user.type === 'student') return user.name.split(' ').map(n => n[0]).join('').toUpperCase();
    if (user.type === 'administrator') {
      return user.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return "U";
  }

  const isAdmin = user?.type === 'administrator';

  return (
    <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 z-50">
      <Link href="/dashboard" className="flex items-center gap-2 font-bold">
        <UnicardLogo className="h-6 w-6 text-primary" />
        <span className="font-headline text-lg">Unicard {isAdmin && <span className="text-muted-foreground font-normal text-base">Admin Portal</span>}</span>
      </Link>
       <nav className="hidden md:flex items-center gap-6 text-sm font-medium ml-6">
        <Link href="/dashboard" className="text-foreground/80 hover:text-foreground transition-colors">Dashboard</Link>
        {isAdmin ? (
            <Link href="/dashboard/verify" className="text-foreground font-medium flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Student Management
            </Link>
        ) : (
            <>
                <Link href="/dashboard/create" className="text-foreground/60 hover:text-foreground transition-colors">Create Card</Link>
                <Link href="/dashboard/verify-identity" className="text-foreground/60 hover:text-foreground transition-colors">View Card</Link>
            </>
        )}
      </nav>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar>
                 {user?.photoUrl && (
                    <AvatarImage src={user.photoUrl} alt={user.type === 'student' ? user.name : user.fullName} />
                )}
                <AvatarFallback>{getInitials()}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
             <Dialog>
              <DialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>My Profile</DialogTitle>
                </DialogHeader>
                <ProfileView />
              </DialogContent>
            </Dialog>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive focus:bg-destructive/10">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
