"use client";

import { useEffect, useState } from "react";
import type { Student } from "@/lib/auth";
import { getAllStudents, suspendStudent, revokeStudent, reactivateStudent } from "@/lib/auth";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, Check, Ban, UserX, UserPlus, ShieldAlert, BadgeCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddStudentForm } from "./add-student-form";
import { useToast } from "@/hooks/use-toast";

export function UserList() {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const fetchStudents = async () => {
        setIsLoading(true);
        const allStudents = await getAllStudents();
        const yearOrder = {
            "First Year": 1,
            "Second Year": 2,
            "Third Year": 3,
            "Fourth Year": 4,
        };

        const sorted = allStudents.sort((a, b) => {
            const yearComparison = (yearOrder[a.yearOfStudy] || 0) - (yearOrder[b.yearOfStudy] || 0);
            if (yearComparison !== 0) {
                return yearComparison;
            }
            return a.department.localeCompare(b.department);
        });
        setStudents(sorted);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchStudents();
    }, []);
    
    const handleAction = async (action: (studentId: string) => Promise<any>, studentId: string, successMessage: string) => {
        try {
            await action(studentId);
            toast({ title: "Success", description: successMessage });
            fetchStudents(); // Refresh list
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "An unexpected error occurred." });
        }
    };
    
    const statusVariant: { [key in Student['status']]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
        Active: 'default',
        Pending: 'secondary',
        Suspended: 'destructive',
        Revoked: 'destructive'
    }

    return (
        <>
            <div className="flex justify-end mb-4">
                 <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <UserPlus className="mr-2" />
                            Add Student
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[625px]">
                        <DialogHeader>
                            <DialogTitle>Add New Student</DialogTitle>
                        </DialogHeader>
                        <AddStudentForm onSuccess={() => {
                            setIsFormOpen(false);
                            fetchStudents();
                        }} />
                    </DialogContent>
                </Dialog>
            </div>
            <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead>Full Name</TableHead>
                            <TableHead>Student Number</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Year</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead>Last Login</TableHead>
                            <TableHead className="text-center w-[250px]">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-60 text-center">
                                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                                </TableCell>
                            </TableRow>
                        ) : students.length > 0 ? (
                            students.map((student) => (
                                <TableRow key={student.id}>
                                    <TableCell className="font-medium">{student.name}</TableCell>
                                    <TableCell>{student.studentNumber}</TableCell>
                                    <TableCell>{student.department}</TableCell>
                                    <TableCell>{student.yearOfStudy}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={statusVariant[student.status]}>
                                            {student.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{student.lastLogin ? format(new Date(student.lastLogin), "PP, p") : 'N/A'}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        {student.status === 'Suspended' || student.status === 'Revoked' ? (
                                            <Button variant="outline" size="sm" onClick={() => handleAction(reactivateStudent, student.id, `${student.name} has been reactivated.`)}>
                                                <BadgeCheck className="w-4 h-4 mr-1"/>
                                                Re-activate
                                            </Button>
                                        ): (
                                            <Button variant="outline" size="sm" onClick={() => handleAction(suspendStudent, student.id, `${student.name} has been suspended.`)}>
                                                <Ban className="w-4 h-4 mr-1"/>
                                                Suspend
                                            </Button>
                                        )}
                                        <Button variant="destructive" size="sm" onClick={() => handleAction(revokeStudent, student.id, `${student.name}'s access has been revoked.`)}>
                                            <Trash2 className="w-4 h-4 mr-1"/>
                                            Revoke
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center">
                                    No students found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
