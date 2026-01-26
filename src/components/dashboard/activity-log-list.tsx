"use client";

import { useEffect, useState } from "react";
import type { ActivityLog, Student } from "@/lib/auth";
import { getActivitiesByAdminId, getStudentById } from "@/lib/auth";
import { useAuth } from "@/context/auth-context";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle, CheckCircle, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DigitalIdCard } from "./digital-id-card";

const activityIcons: { [key in ActivityLog['type']]: JSX.Element } = {
    LOGIN_SUCCESS: <LogIn className="w-4 h-4 text-green-500" />,
    LOGIN_FAILURE: <AlertCircle className="w-4 h-4 text-red-500" />,
    VIEW_CARD_SUCCESS: <Eye className="w-4 h-4 text-blue-500" />,
    VIEW_CARD_FAILURE: <EyeOff className="w-4 h-4 text-yellow-500" />,
    CARD_CREATION_SUCCESS: <UserPlus className="w-4 h-4 text-purple-500" />,
    CARD_CREATION_FAILURE: <AlertCircle className="w-4 h-4 text-red-500" />,
}

const activityText: { [key in ActivityLog['type']]: string } = {
    LOGIN_SUCCESS: "Successful Login",
    LOGIN_FAILURE: "Failed Login Attempt",
    VIEW_CARD_SUCCESS: "Card Viewed",
    VIEW_CARD_FAILURE: "Card View Failed",
    CARD_CREATION_SUCCESS: "Card Created",
    CARD_CREATION_FAILURE: "Card Creation Failed",
}

const activityBadgeVariant: { [key in ActivityLog['type']]: 'default' | 'destructive' | 'secondary' | 'outline' } = {
    LOGIN_SUCCESS: 'default',
    LOGIN_FAILURE: 'destructive',
    VIEW_CARD_SUCCESS: 'secondary',
    VIEW_CARD_FAILURE: 'outline',
    CARD_CREATION_SUCCESS: 'secondary',
    CARD_CREATION_FAILURE: 'destructive',
}

const statusBadgeVariant: { [key in Student['status']]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
    Active: 'default',
    Pending: 'secondary',
    Suspended: 'destructive',
    Revoked: 'destructive'
}


export function ActivityLogList() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalLoading, setIsModalLoading] = useState(false);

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

    const handleRowClick = async (studentId: string) => {
        setIsModalLoading(true);
        setIsModalOpen(true);
        try {
            const student = await getStudentById(studentId);
            if (student) {
                setSelectedStudent(student);
            } else {
                toast({ variant: 'destructive', title: 'Error', description: 'Could not find student details.' });
                setIsModalOpen(false);
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to fetch student details.' });
            setIsModalOpen(false);
        } finally {
            setIsModalLoading(false);
        }
    }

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
                            <TableRow key={log.id} onClick={() => handleRowClick(log.studentId)} className="cursor-pointer">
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
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Student Details</DialogTitle>
                </DialogHeader>
                {isModalLoading ? (
                    <div className="flex items-center justify-center h-96">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : selectedStudent ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg text-primary">Student Information</h3>
                            <div className="space-y-2 text-sm text-foreground">
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Name:</span> <span>{selectedStudent.name}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Student #:</span> <span>{selectedStudent.studentNumber}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Email:</span> <span>{selectedStudent.email}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Course:</span> <span className="text-right">{selectedStudent.courseName}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Course Code:</span> <span>{selectedStudent.courseCode}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Year:</span> <span>{selectedStudent.yearOfStudy}</span></div>
                                <div className="flex justify-between border-b pb-2"><span className="font-medium text-muted-foreground">Campus:</span> <span>{selectedStudent.campusName}</span></div>
                                <div className="flex justify-between items-center"><span className="font-medium text-muted-foreground">Status:</span> <Badge variant={statusBadgeVariant[selectedStudent.status]}>{selectedStudent.status}</Badge></div>
                            </div>
                        </div>
                        <div className="flex flex-col items-center">
                            <h3 className="font-semibold text-lg text-primary mb-4">Digital ID Card</h3>
                            {selectedStudent.photoUrl ? (
                                <DigitalIdCard user={selectedStudent} />
                            ) : (
                                <div className="flex items-center justify-center w-full max-w-sm h-[400px] bg-muted rounded-2xl">
                                    <p className="text-muted-foreground">No digital card created yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-48">
                        <p className="text-muted-foreground">Could not load student information.</p>
                    </div>
                )}
                </DialogContent>
            </Dialog>
        </TooltipProvider>
    );
}
