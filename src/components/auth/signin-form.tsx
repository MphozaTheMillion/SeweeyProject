
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { registerUser, type User } from "@/lib/auth";

const studentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  initials: z.string().min(1, "Initials are required"),
  studentNumber: z.string().min(1, "Student number is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  courseCode: z.string().min(1, "Course code is required"),
  campusName: z.string().min(1, "Campus name is required"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

const staffSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  courseCode: z.string().min(1, "Department is required"),
  campusName: z.string().min(1, "Campus name is required"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

const adminAndTechSchema = z.object({
    fullName: z.string().min(1, "Full name is required"),
    email: z.string().email("Invalid email"),
    workId: z.string().min(1, "Work ID is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    courseCode: z.string().min(1, "Department is required"),
    campusName: z.string().min(1, "Campus name is required"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

type StudentFormValues = z.infer<typeof studentSchema>;
type StaffFormValues = z.infer<typeof staffSchema>;
type AdminAndTechFormValues = z.infer<typeof adminAndTechSchema>;

export function SignInForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("student");

  const studentForm = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
        name: "",
        initials: "",
        studentNumber: "",
        email: "",
        password: "",
        confirmPassword: "",
        courseCode: "",
        campusName: "",
    },
  });

  const staffForm = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        courseCode: "",
        campusName: "",
    },
  });

  const adminAndTechForm = useForm<AdminAndTechFormValues>({
      resolver: zodResolver(adminAndTechSchema),
      defaultValues: {
          fullName: "",
          email: "",
          workId: "",
          password: "",
          confirmPassword: "",
          courseCode: "",
          campusName: "",
      }
  });

  async function handleRegistration(userData: Omit<User, "id" | "passwordHash">, password: string) {
    setIsLoading(true);
    try {
      await registerUser(userData, password);

      toast({
        title: "Registration Successful",
        description: "You can now log in with your credentials.",
      });
      router.push("/auth/login");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function onStudentSubmit(values: StudentFormValues) {
    const { confirmPassword, ...rest } = values;
    await handleRegistration({ type: 'student', ...rest }, values.password);
  }

  async function onStaffSubmit(values: StaffFormValues) {
    const { confirmPassword, ...rest } = values;
    await handleRegistration({ type: 'staff', ...rest }, values.password);
  }

  async function onAdminAndTechSubmit(values: AdminAndTechFormValues) {
    const { confirmPassword, ...rest } = values;
    await handleRegistration({ type: activeTab as 'administrator' | 'technician', ...rest }, values.password);
  }


  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
          <UserPlus className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
        <CardDescription>
          Join Unicard to get your digital identification.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="student"
          className="w-full"
          onValueChange={(value) => {
              setActiveTab(value);
              studentForm.reset();
              staffForm.reset();
              adminAndTechForm.reset();
          }}
        >
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="administrator">Admin</TabsTrigger>
            <TabsTrigger value="technician">Technician</TabsTrigger>
          </TabsList>
          <TabsContent value="student" className="pt-6">
            <Form {...studentForm}>
              <form onSubmit={studentForm.handleSubmit(onStudentSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={studentForm.control} name="name" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="initials" render={({ field }) => (<FormItem><FormLabel>Initials</FormLabel><FormControl><Input placeholder="J. D." {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="studentNumber" render={({ field }) => (<FormItem><FormLabel>Student Number</FormLabel><FormControl><Input placeholder="20240001" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="email" render={({ field }) => (<FormItem><FormLabel>Student Email</FormLabel><FormControl><Input placeholder="john.doe@example.edu" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="courseCode" render={({ field }) => (<FormItem><FormLabel>Course Code</FormLabel><FormControl><Input placeholder="CS101" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="campusName" render={({ field }) => (<FormItem><FormLabel>Campus Name</FormLabel><FormControl><Input placeholder="Main Campus" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={studentForm.control} name="password" render={({ field }) => (<FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={studentForm.control} name="confirmPassword" render={({ field }) => (<FormItem><FormLabel>Confirm Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin" /> : "Submit"}</Button>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="staff" className="pt-6">
            <Form {...staffForm}>
              <form onSubmit={staffForm.handleSubmit(onStaffSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={staffForm.control} name="fullName" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Dr. Jane Smith" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={staffForm.control} name="email" render={({ field }) => (<FormItem><FormLabel>Staff Email</FormLabel><FormControl><Input placeholder="jane.smith@example.edu" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={staffForm.control} name="courseCode" render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="Computer Science" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={staffForm.control} name="campusName" render={({ field }) => (<FormItem><FormLabel>Campus Name</FormLabel><FormControl><Input placeholder="Main Campus" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={staffForm.control} name="password" render={({ field }) => (<FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={staffForm.control} name="confirmPassword" render={({ field }) => (<FormItem><FormLabel>Confirm Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin" /> : "Submit"}</Button>
              </form>
            </Form>
          </TabsContent>
           <TabsContent value="administrator" className="pt-6">
            <Form {...adminAndTechForm}>
              <form onSubmit={adminAndTechForm.handleSubmit(onAdminAndTechSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={adminAndTechForm.control} name="fullName" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Admin User" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="email" render={({ field }) => (<FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="admin@example.edu" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="workId" render={({ field }) => (<FormItem><FormLabel>Work ID</FormLabel><FormControl><Input placeholder="ADMIN01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="courseCode" render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="Administration" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="campusName" render={({ field }) => (<FormItem><FormLabel>Campus Name</FormLabel><FormControl><Input placeholder="Main Campus" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField control={adminAndTechForm.control} name="password" render={({ field }) => (<FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={adminAndTechForm.control} name="confirmPassword" render={({ field }) => (<FormItem><FormLabel>Confirm Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin" /> : "Submit"}</Button>
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="technician" className="pt-6">
             <Form {...adminAndTechForm}>
              <form onSubmit={adminAndTechForm.handleSubmit(onAdminAndTechSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={adminAndTechForm.control} name="fullName" render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Tech User" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="email" render={({ field }) => (<FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="tech@example.edu" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="workId" render={({ field }) => (<FormItem><FormLabel>Work ID</FormLabel><FormControl><Input placeholder="TECH01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="courseCode" render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="IT Support" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={adminAndTechForm.control} name="campusName" render={({ field }) => (<FormItem><FormLabel>Campus Name</FormLabel><FormControl><Input placeholder="Main Campus" {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField control={adminAndTechForm.control} name="password" render={({ field }) => (<FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={adminAndTechForm.control} name="confirmPassword" render={({ field }) => (<FormItem><FormLabel>Confirm Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin" /> : "Submit"}</Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Button variant="link" asChild className="p-0 h-auto">
            <Link href="/auth/login">Log In</Link>
          </Button>
        </p>
      </CardContent>
    </Card>
  );
}
