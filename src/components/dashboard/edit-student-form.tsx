"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { updateStudentData, type Student } from "@/lib/auth";

const courses = [
    { name: "Diploma in Accounting", code: "DPAC19" },
    { name: "Diploma in Administrative Information Management", code: "DPAI19" },
    { name: "Diploma in Computer Science", code: "DPCS20" },
    { name: "Diploma in Financial Management", code: "DPFI19" },
    { name: "Diploma in Human Resources Management", code: "DPHR19" },
    { name: "Diploma in Informatics", code: "DPIN20" },
    { name: "Diploma in Information Technology", code: "DPIT20" },
    { name: "Diploma in Internal Auditing", code: "DPIA19" },
    { name: "Diploma in Marketing", code: "DPMA19" },
    { name: "Diploma in Policing", code: "DPPO19" },
    { name: "Diploma in Public Finance", code: "DPPF19" },
    { name: "Diploma in Public Management", code: "DPPU19" },
    { name: "Diploma in Supply Chain Management", code: "DPSC19" },
    { name: "Diploma (Traffic Safety and Municipal Police Management)", code: "DPTP19" },
].sort((a, b) => a.name.localeCompare(b.name));


const campuses = [
    "Pretoria West Campus", "Arcadia Campus", "Arts Campus", "Ga-Rankuwa Campus",
    "Soshanguve South Campus", "Soshanguve North Campus", "eMalahleni Campus",
    "Mbombela Campus", "Polokwane Campus", "Giyani Campus"
].sort();

const formSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  studentNumber: z.string().min(1, "Student number is required"),
  email: z.string().email("Invalid email address"),
  courseName: z.string().min(1, "Course name is required"),
  courseCode: z.string().min(1, "Course code is required"),
  campusName: z.string().min(1, "Campus name is required"),
  yearOfStudy: z.enum(["First Year", "Second Year", "Third Year", "Fourth Year"]),
});

type FormValues = z.infer<typeof formSchema>;

interface EditStudentFormProps {
    student: Student;
    onSuccess: () => void;
}

export function EditStudentForm({ student, onSuccess }: EditStudentFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: student.name,
      studentNumber: student.studentNumber,
      email: student.email,
      courseName: student.courseName,
      courseCode: student.courseCode,
      campusName: student.campusName,
      yearOfStudy: student.yearOfStudy,
    },
  });

  const handleCourseChange = (courseName: string) => {
      const selectedCourse = courses.find(c => c.name === courseName);
      if (selectedCourse) {
          form.setValue("courseCode", selectedCourse.code, { shouldValidate: true });
          form.setValue("courseName", courseName, { shouldValidate: true });
      }
  };

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    try {
      await updateStudentData(student.id, values);
      toast({
        title: "Student Updated",
        description: `${values.name}'s details have been updated.`,
      });
      onSuccess();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Update Student",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
        <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="studentNumber" render={({ field }) => (
            <FormItem><FormLabel>Student Number</FormLabel><FormControl><Input placeholder="20240001" {...field} readOnly /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem className="md:col-span-2"><FormLabel>Email Address</FormLabel><FormControl><Input placeholder="20240001@tut4life.ac.za" {...field} readOnly /></FormControl><FormMessage /></FormItem>
        )} />
        
        <FormField control={form.control} name="courseName" render={({ field }) => (
            <FormItem><FormLabel>Course Name</FormLabel>
                <Select onValueChange={handleCourseChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger></FormControl>
                    <SelectContent>
                        {courses.map(course => (
                            <SelectItem key={course.code} value={course.name}>{course.name.split(' - ')[0]}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            <FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="courseCode" render={({ field }) => (
            <FormItem><FormLabel>Course Code</FormLabel><FormControl><Input placeholder="DPCS20" {...field} readOnly /></FormControl><FormMessage /></FormItem>
        )} />

        <FormField control={form.control} name="campusName" render={({ field }) => (
            <FormItem><FormLabel>Campus Name</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select campus" /></SelectTrigger></FormControl>
                    <SelectContent>
                        {campuses.map(campus => (
                            <SelectItem key={campus} value={campus}>{campus}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            <FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="yearOfStudy" render={({ field }) => (
            <FormItem><FormLabel>Year of Study</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="First Year">First Year</SelectItem>
                        <SelectItem value="Second Year">Second Year</SelectItem>
                        <SelectItem value="Third Year">Third Year</SelectItem>
                        <SelectItem value="Fourth Year">Fourth Year</SelectItem>
                    </SelectContent>
                </Select>
            <FormMessage /></FormItem>
        )} />

        <div className="md:col-span-2 flex justify-end pt-4">
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
            </Button>
        </div>
      </form>
    </Form>
  );
}
