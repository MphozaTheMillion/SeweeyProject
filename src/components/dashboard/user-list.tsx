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
import { Loader2, UserPlus, BadgeCheck, Ban, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddStudentForm } from "./add-student-form";
import { useToast } from "@/hooks/use-toast";

type GroupedStudents = Record<string, Record<string, Student[]>>;

export function UserList() {
    const [groupedStudents, setGroupedStudents] = useState<GroupedStudents>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const { toast } = useToast();

    const fetchStudents = async () => {
        setIsLoading(true);
        try {
            const allStudents = await getAllStudents();

            const yearOrder: Student['yearOfStudy'][] = ["First Year", "Second Year", "Third Year", "Fourth Year"];

            const grouped = allStudents.reduce((acc, student) => {
                const { yearOfStudy, department } = student;
                if (!acc[yearOfStudy]) {
                    acc[yearOfStudy] = {};
                }
                if (!acc[yearOfStudy][department]) {
                    acc[yearOfStudy][department] = [];
                }
                acc[yearOfStudy][department].push(student);
                return acc;
            }, {} as GroupedStudents);

            // Sort departments alphabetically within each year
            for (const year in grouped) {
                const departments = grouped[year];
                const sortedDepartments = Object.keys(departments)
                    .sort()
                    .reduce((acc, key) => {
                        acc[key] = departments[key];
                        return acc;
                    }, {} as Record<string, Student[]>);
                grouped[year] = sortedDepartments;
            }
            
            // Sort the years according to yearOrder
            const sortedGrouped = yearOrder.reduce((acc, year) => {
                if (grouped[year]) {
                    acc[year] = grouped[year];
                }
                return acc;
            }, {} as GroupedStudents);

            setGroupedStudents(sortedGrouped);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error fetching students",
                description: "Could not load student data. Please try again later."
            });
        } finally {
            setIsLoading(false);
        }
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
            toast({ variant: "destructive", title: "Error", description: error instanceof Error ? error.message : "An unexpected error occurred." });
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

            {isLoading ? (
                 <div className="flex items-center justify-center py-20">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                 </div>
            ) : Object.keys(groupedStudents).length > 0 ? (
                <div className="space-y-10">
                    {Object.entries(groupedStudents).map(([year, departments]) => (
                        <div key={year}>
                            <h2 className="text-2xl font-bold font-headline mb-4">{year}</h2>
                            <div className="space-y-6">
                                {Object.entries(departments).map(([department, students]) => (
                                    <div key={department}>
                                        <h3 className="text-lg font-semibold text-muted-foreground mb-3">{department}</h3>
                                        <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                                        <TableHead>Full Name</TableHead>
                                                        <TableHead>Student Number</TableHead>
                                                        <TableHead className="text-center">Status</TableHead>
                                                        <TableHead>Last Login</TableHead>
                                                        <TableHead className="text-center w-[250px]">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {students.map((student) => (
                                                        <TableRow key={student.id}>
                                                            <TableCell className="font-medium">{student.name}</TableCell>
                                                            <TableCell>{student.studentNumber}</TableCell>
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
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="border rounded-lg bg-card shadow-sm">
                    <div className="flex flex-col items-center justify-center h-60 text-center">
                        <p className="text-muted-foreground">No students found.</p>
                        <p className="text-sm text-muted-foreground">Click "Add Student" to get started.</p>
                    </div>
                </div>
            )}
        </>
    );
}
