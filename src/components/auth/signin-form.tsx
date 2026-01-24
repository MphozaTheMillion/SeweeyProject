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
import { useAuth } from "@/context/auth-context";
import { addAdministrator } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus } from "lucide-react";
import Link from "next/link";

const adminRegisterSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  workId: z.string().min(1, "Work ID is required"),
  department: z.string().min(1, "Department is required"),
  campusName: z.string().min(1, "Campus name is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type AdminRegisterFormValues = z.infer<typeof adminRegisterSchema>;

export function SignInForm() {
    const router = useRouter();
    const { login } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<AdminRegisterFormValues>({
        resolver: zodResolver(adminRegisterSchema),
        defaultValues: {
            fullName: "",
            email: "",
            workId: "",
            department: "",
            campusName: "",
            password: "",
            confirmPassword: "",
        },
    });

    async function onSubmit(values: AdminRegisterFormValues) {
        setIsLoading(true);
        try {
            const newAdmin = await addAdministrator(values);
            login(newAdmin);
            toast({
                title: "Registration Successful",
                description: "Your administrator account has been created.",
            });
            router.push("/dashboard");
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Registration Failed",
                description: error instanceof Error ? error.message : "An unexpected error occurred.",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Card className="w-full max-w-lg">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
                    <UserPlus className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="font-headline text-2xl">
                    Administrator Registration
                </CardTitle>
                <CardDescription>
                    Create a new administrator account.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="fullName"
                            render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email Address</FormLabel>
                                    <FormControl><Input type="email" placeholder="admin@example.edu" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="workId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Work ID</FormLabel>
                                    <FormControl><Input placeholder="ADMIN01" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="department"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Department</FormLabel>
                                    <FormControl><Input placeholder="Administration" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="campusName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Campus Name</FormLabel>
                                    <FormControl><Input placeholder="Main Campus" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Confirm Password</FormLabel>
                                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="md:col-span-2 flex flex-col items-center gap-4 pt-4">
                            <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" /> : "Register Account"}
                            </Button>
                            <p className="text-sm text-muted-foreground">
                                Already have an account?{" "}
                                <Link href="/auth/login" className="underline hover:text-primary">
                                    Log in
                                </Link>
                            </p>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
