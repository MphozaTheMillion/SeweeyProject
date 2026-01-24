import { UserList } from "@/components/dashboard/user-list";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default function VerifyPage() {
    return (
        <div className="flex flex-col gap-4">
             <div>
                <h1 className="text-3xl font-bold font-headline">
                    Student Roster
                </h1>
                <p className="text-muted-foreground">Add, view, and manage all student accounts.</p>
            </div>
            <Suspense fallback={<div className="flex items-center justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
                <UserList />
            </Suspense>
        </div>
    );
}
