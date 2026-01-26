"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import type { Student } from "@/lib/auth";
import { getStudentsByAdminId, suspendStudent, deleteStudent, reactivateStudent, revokeStudent } from "@/lib/auth";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, UserPlus, BadgeCheck, Ban, Trash2, Search, Pencil, ShieldOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddStudentForm } from "./add-student-form";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { EditStudentForm } from "./edit-student-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type GroupedStudents = Record<string, Record<string, Student[]>>;

export function UserList() {
    const { user } = useAuth();
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isAddFormOpen, setIsAddFormOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const { toast } = useToast();

    const fetchStudents = useCallback(async () => {
        if (!user || user.type !== 'administrator') {
            setAllStudents([]);
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const students = await getStudentsByAdminId(user.id);
            setAllStudents(students);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error fetching students",
                description: "Could not load student data. Please try again later."
            });
        } finally {
            setIsLoading(false);
        }
    }, [user, toast]);

    useEffect(() => {
        if (user) {
            fetchStudents();
        }
    }, [user, fetchStudents]);

    const groupedStudents = useMemo(() => {
        const studentsToFilter = allStudents;

        const filtered = searchQuery
            ? studentsToFilter.filter(student => {
                const query = searchQuery.toLowerCase();
                return (
                    student.name.toLowerCase().includes(query) ||
                    student.studentNumber.toLowerCase().includes(query) ||
                    student.courseName.toLowerCase().includes(query) ||
                    student.yearOfStudy.toLowerCase().includes(query) ||
                    student.status.toLowerCase().includes(query)
                );
            })
            : studentsToFilter;

        const grouped = filtered.reduce((acc, student) => {
            const { yearOfStudy, courseName } = student;
            if (!acc[yearOfStudy]) acc[yearOfStudy] = {};
            if (!acc[yearOfStudy][courseName]) acc[yearOfStudy][courseName] = [];
            acc[yearOfStudy][courseName].push(student);
            return acc;
        }, {} as GroupedStudents);

        const yearOrder: Student['yearOfStudy'][] = ["First Year", "Second Year", "Third Year", "Fourth Year"];
        
        return yearOrder.reduce((acc, year) => {
            if (grouped[year]) {
                const courses = grouped[year];
                const sortedCourses = Object.keys(courses).sort().reduce((courseAcc, key) => {
                    courseAcc[key] = courses[key];
                    return courseAcc;
                }, {} as Record<string, Student[]>);
                acc[year] = sortedCourses;
            }
            return acc;
        }, {} as GroupedStudents);

    }, [allStudents, searchQuery]);
    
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

    const hasStudents = useMemo(() => allStudents.length > 0, [allStudents]);
    const hasSearchResults = useMemo(() => Object.keys(groupedStudents).length > 0, [groupedStudents]);

    return (
        <>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
                 <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, course, year..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-full"
                    />
                </div>
                 <Dialog open={isAddFormOpen} onOpenChange={setIsAddFormOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto">
                            <UserPlus className="mr-2" />
                            Add Student
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Add New Student</DialogTitle>
                        </DialogHeader>
                        <AddStudentForm onSuccess={() => {
                            setIsAddFormOpen(false);
                            fetchStudents();
                        }} />
                    </DialogContent>
                </Dialog>
            </div>

            {isLoading ? (
                 <div className="flex items-center justify-center py-20">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                 </div>
            ) : (hasStudents && hasSearchResults) ? (
                <div className="space-y-10">
                    {Object.entries(groupedStudents).map(([year, courses]) => (
                        <div key={year}>
                            <h2 className="text-2xl font-bold font-headline mb-4">{year}</h2>
                            <div className="space-y-6">
                                {Object.entries(courses).map(([courseName, students]) => (
                                    <div key={courseName}>
                                        <h3 className="text-lg font-semibold text-muted-foreground mb-3">{courseName}</h3>
                                        <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                                        <TableHead>Full Name</TableHead>
                                                        <TableHead>Student Number</TableHead>
                                                        <TableHead className="text-center">Status</TableHead>
                                                        <TableHead>Last Login</TableHead>
                                                        <TableHead className="text-center w-[420px]">Actions</TableHead>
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
                                                            <TableCell className="text-center space-x-1">
                                                                <Button variant="outline" size="sm" onClick={() => setEditingStudent(student)}>
                                                                    <Pencil className="w-4 h-4 mr-1"/> Edit
                                                                </Button>
                                                                {student.status === 'Suspended' || student.status === 'Revoked' ? (
                                                                    <Button variant="outline" size="sm" onClick={() => handleAction(reactivateStudent, student.id, `${student.name} has been reactivated.`)}>
                                                                        <BadgeCheck className="w-4 h-4 mr-1"/>
                                                                        Re-activate
                                                                    </Button>
                                                                ): (
                                                                    <>
                                                                        <Button variant="outline" size="sm" onClick={() => handleAction(suspendStudent, student.id, `${student.name} has been suspended.`)}>
                                                                            <Ban className="w-4 h-4 mr-1"/>
                                                                            Suspend
                                                                        </Button>
                                                                        <AlertDialog>
                                                                            <AlertDialogTrigger asChild>
                                                                                <Button variant="outline" size="sm">
                                                                                    <ShieldOff className="w-4 h-4 mr-1"/>
                                                                                    Revoke
                                                                                </Button>
                                                                            </AlertDialogTrigger>
                                                                            <AlertDialogContent>
                                                                                <AlertDialogHeader>
                                                                                <AlertDialogTitle>Are you sure you want to revoke this student's access?</AlertDialogTitle>
                                                                                <AlertDialogDescription>
                                                                                    This will revoke the student's access. The student will not be able to log in until their account is re-activated.
                                                                                </AlertDialogDescription>
                                                                                </AlertDialogHeader>
                                                                                <AlertDialogFooter>
                                                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                                <AlertDialogAction onClick={() => handleAction(revokeStudent, student.id, `${student.name}'s access has been revoked.`)}>
                                                                                    Revoke Access
                                                                                </AlertDialogAction>
                                                                                </AlertDialogFooter>
                                                                            </AlertDialogContent>
                                                                        </AlertDialog>
                                                                    </>
                                                                )}
                                                                <AlertDialog>
                                                                    <AlertDialogTrigger asChild>
                                                                        <Button variant="destructive" size="sm">
                                                                            <Trash2 className="w-4 h-4 mr-1"/>
                                                                            Remove
                                                                        </Button>
                                                                    </AlertDialogTrigger>
                                                                    <AlertDialogContent>
                                                                        <AlertDialogHeader>
                                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            This action cannot be undone. This will permanently delete {student.name}'s account.
                                                                        </AlertDialogDescription>
                                                                        </AlertDialogHeader>
                                                                        <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => handleAction(deleteStudent, student.id, `${student.name} has been removed.`)}>
                                                                            Remove
                                                                        </AlertDialogAction>
                                                                        </AlertDialogFooter>
                                                                    </AlertDialogContent>
                                                                </AlertDialog>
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
                        <p className="text-muted-foreground">{hasStudents ? "No students match your search." : "No students found."}</p>
                        {!hasStudents && <p className="text-sm text-muted-foreground">Click "Add Student" to get started.</p>}
                    </div>
                </div>
            )}

            <Dialog open={!!editingStudent} onOpenChange={(isOpen) => { if (!isOpen) setEditingStudent(null)}}>
                <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Student Details</DialogTitle>
                    </DialogHeader>
                    {editingStudent && 
                        <EditStudentForm 
                            student={editingStudent} 
                            onSuccess={() => {
                                setEditingStudent(null);
                                fetchStudents();
                            }}
                        />
                    }
                </DialogContent>
            </Dialog>
        </>
    );
}
