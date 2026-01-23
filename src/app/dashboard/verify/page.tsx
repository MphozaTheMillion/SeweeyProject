import { UserList } from "@/components/dashboard/user-list";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default function VerifyPage() {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">
                    Verify Users
                </h1>
            </div>
            <Suspense fallback={<div className="flex items-center justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
                <UserList />
            </Suspense>
        </div>
    );
}
