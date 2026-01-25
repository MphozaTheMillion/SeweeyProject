"use client";

import { useEffect, useState } from "react";
import type { ActivityLog } from "@/lib/auth";
import { getActivitiesByAdminId } from "@/lib/auth";
import { useAuth } from "@/context/auth-context";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const activityIcons = {
    LOGIN_SUCCESS: <LogIn className="w-4 h-4 text-green-500" />,
    LOGIN_FAILURE: <AlertCircle className="w-4 h-4 text-red-500" />,
    VIEW_CARD_SUCCESS: <Eye className="w-4 h-4 text-blue-500" />,
    VIEW_CARD_FAILURE: <EyeOff className="w-4 h-4 text-yellow-500" />,
}

const activityText = {
    LOGIN_SUCCESS: "Successful Login",
    LOGIN_FAILURE: "Failed Login Attempt",
    VIEW_CARD_SUCCESS: "Card Viewed",
    VIEW_CARD_FAILURE: "Card View Failed",
}

const activityBadgeVariant: { [key in ActivityLog['type']]: 'default' | 'destructive' | 'secondary' | 'outline' } = {
    LOGIN_SUCCESS: 'default',
    LOGIN_FAILURE: 'destructive',
    VIEW_CARD_SUCCESS: 'secondary',
    VIEW_CARD_FAILURE: 'outline',
}

export function ActivityLogList() {
    const { user } = useAuth();
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const fetchActivities = async () => {
            if (!user || user.type !== 'administrator') {
                setActivities([]);
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            try {
                const logs = await getActivitiesByAdminId(user.id);
                setActivities(logs);
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error fetching activities",
                    description: "Could not load activity logs. Please try again later."
                });
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            fetchActivities();
        }
    }, [user, toast]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    if (activities.length === 0) {
        return (
             <div className="border rounded-lg bg-card shadow-sm">
                <div className="flex flex-col items-center justify-center h-60 text-center">
                    <p className="text-muted-foreground">No student activity has been recorded yet.</p>
                </div>
            </div>
        )
    }

    return (
        <TooltipProvider>
            <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="w-[180px]">Timestamp</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead className="w-[200px]">Activity</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {activities.map((log) => (
                            <TableRow key={log.id}>
                                <TableCell className="font-medium">
                                    {format(new Date(log.timestamp), "PP, p")}
                                </TableCell>
                                <TableCell>{log.studentName} ({log.studentId})</TableCell>
                                <TableCell>
                                    <Badge variant={activityBadgeVariant[log.type]} className="flex items-center gap-2">
                                        {activityIcons[log.type]}
                                        <span>{activityText[log.type]}</span>
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <p className="truncate max-w-xs">{log.message}</p>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{log.message}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </TooltipProvider>
    );
}
