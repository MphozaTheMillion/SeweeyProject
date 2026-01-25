import { ActivityLogList } from "@/components/dashboard/activity-log-list";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default function ActivityLogPage() {
    return (
        <div className="flex flex-col gap-4">
             <div>
                <h1 className="text-3xl font-bold font-headline">
                    Activity Logs
                </h1>
                <p className="text-muted-foreground">Review recent student logins and card view activities.</p>
            </div>
            <Suspense fallback={<div className="flex items-center justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
                <ActivityLogList />
            </Suspense>
        </div>
    );
}
