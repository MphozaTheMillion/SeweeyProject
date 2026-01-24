"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, KeyRound, ShieldAlert } from "lucide-react";

import { activateStudent, getStudentByToken, type Student } from "@/lib/auth";
import { useAuth } from "@/context/auth-context";

const activationSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ActivationFormValues = z.infer<typeof activationSchema>;

export function ActivationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  
  const token = searchParams.get("token");

  const form = useForm<ActivationFormValues>({
    resolver: zodResolver(activationSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setError("No activation token provided.");
        setIsValidatingToken(false);
        return;
      }

      try {
        const studentData = await getStudentByToken(token);
        if (studentData) {
          setStudent(studentData);
        } else {
          setError("Invalid or expired activation token.");
        }
      } catch {
        setError("Failed to validate token. Please try again.");
      } finally {
        setIsValidatingToken(false);
      }
    }
    validateToken();
  }, [token]);

  async function onSubmit(values: ActivationFormValues) {
    if (!token) return;
    setIsLoading(true);
    try {
      const activatedUser = await activateStudent(token, values.password);
      login(activatedUser);
      toast({
        title: "Account Activated!",
        description: "Your account is now active. Let's create your digital ID.",
      });
      router.push("/dashboard/create");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Activation Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
      });
      setIsLoading(false);
    }
  }

  if (isValidatingToken) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !student) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <div className="mx-auto bg-destructive/10 p-3 rounded-full mb-4">
                <ShieldAlert className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="font-headline text-2xl">Activation Failed</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
            <p className="text-muted-foreground">{error || "Could not find student data."}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
          <KeyRound className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="font-headline text-2xl">Activate Your Account</CardTitle>
        <CardDescription>
          Welcome, {student.name}! Create a password to activate your Unicard account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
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
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full font-bold" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Activate Account"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
