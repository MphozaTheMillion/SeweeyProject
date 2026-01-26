"use client";

import { useAuth } from "@/context/auth-context";
import { type User, type Student, type Administrator } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function ProfileView() {
    const { user } = useAuth();
    if (!user) return null;

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    
    const statusVariant: { [key in Student['status']]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
        Active: 'default',
        Pending: 'secondary',
        Suspended: 'destructive',
        Revoked: 'destructive'
    }

    return (
        <div className="flex flex-col items-center gap-6 py-4">
            <Avatar className="w-24 h-24 text-4xl">
                {user.photoUrl && <AvatarImage src={user.photoUrl} alt={user.type === 'student' ? user.name : user.fullName} />}
                <AvatarFallback>{getInitials(user.type === 'student' ? user.name : user.fullName)}</AvatarFallback>
            </Avatar>

            <div className="text-center">
                <h2 className="text-2xl font-bold">{user.type === 'student' ? user.name : user.fullName}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                <Badge className="mt-2 capitalize">{user.type}</Badge>
            </div>

            <div className="w-full space-y-2 text-sm text-foreground pt-4 border-t">
                {user.type === 'student' ? (
                    <StudentProfileDetails user={user} statusVariant={statusVariant} />
                ) : (
                    <AdminProfileDetails user={user} />
                )}
            </div>
        </div>
    );
}

function StudentProfileDetails({ user, statusVariant }: { user: Student, statusVariant: any }) {
    return (
        <>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Student #:</span> <span>{user.studentNumber}</span></div>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Course:</span> <span className="text-right">{user.courseName} ({user.courseCode})</span></div>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Year:</span> <span>{user.yearOfStudy}</span></div>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Campus:</span> <span>{user.campusName}</span></div>
            <div className="flex justify-between items-center"><span className="font-medium text-muted-foreground">Status:</span> <Badge variant={statusVariant[user.status]}>{user.status}</Badge></div>
        </>
    );
}

function AdminProfileDetails({ user }: { user: Administrator }) {
    return (
        <>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Work ID:</span> <span>{user.workId}</span></div>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Department:</span> <span>{user.department}</span></div>
            <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Campus:</span> <span>{user.campusName}</span></div>
        </>
    );
}
