"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { addStudent } from "@/lib/auth";
import { useAuth } from "@/context/auth-context";

const formSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  studentNumber: z.string().min(1, "Student number is required"),
  email: z.string().email("Invalid email address"),
  department: z.string().min(1, "Department is required"),
  campusName: z.string().min(1, "Campus name is required"),
  yearOfStudy: z.enum(["First Year", "Second Year", "Third Year", "Fourth Year"]),
});

type FormValues = z.infer<typeof formSchema>;

interface AddStudentFormProps {
    onSuccess: () => void;
}

export function AddStudentForm({ onSuccess }: AddStudentFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      studentNumber: "",
      email: "",
      department: "",
      campusName: "",
      yearOfStudy: "First Year",
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    if (!user || user.type !== 'administrator') {
        toast({
            variant: "destructive",
            title: "Not authorized",
            description: "You must be an administrator to perform this action.",
        });
        setIsLoading(false);
        return;
    }
    try {
      const newStudent = await addStudent(values, user.id);
      toast({
        title: "Student Added",
        description: `${newStudent.name} has been added. An activation link will be sent to ${newStudent.email}.`,
      });
      onSuccess();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Add Student",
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
            <FormItem><FormLabel>Student Number</FormLabel><FormControl><Input placeholder="20240001" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem className="md:col-span-2"><FormLabel>Email Address</FormLabel><FormControl><Input placeholder="john.doe@example.edu" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="department" render={({ field }) => (
            <FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="Computer Science" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="campusName" render={({ field }) => (
            <FormItem><FormLabel>Campus Name</FormLabel><FormControl><Input placeholder="Main Campus" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="yearOfStudy" render={({ field }) => (
            <FormItem className="md:col-span-2"><FormLabel>Year of Study</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="First Year">First Year</SelectItem>
                        <SelectItem value="Second Year">Second Year</SelectItem>
                        <SelectItem value="Third Year">Third Year</SelectItem>
                        <SelectItem value="Fourth Year">Fourth Year</SelectItem>
                    </SelectContent>
                </Select>
                <FormDescription>
                    An activation email with a unique link will be sent to the student's email address.
                </FormDescription>
            <FormMessage /></FormItem>
        )} />

        <div className="md:col-span-2 flex justify-end pt-4">
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Student & Send Activation Email
            </Button>
        </div>
      </form>
    </Form>
  );
}
