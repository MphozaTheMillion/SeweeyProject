"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ShieldAlert, CheckCircle } from "lucide-react";
import { activateStudent } from "@/lib/auth";

export function ActivationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const token = searchParams.get("token");

  useEffect(() => {
    async function validateAndActivate() {
      if (!token) {
        setError("No activation token provided.");
        setIsValidatingToken(false);
        return;
      }

      try {
        await activateStudent(token);
        setSuccess(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
        setError(errorMessage || "Invalid or expired activation token.");
      } finally {
        setIsValidatingToken(false);
      }
    }
    validateAndActivate();
  }, [token]);

  if (isValidatingToken) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Activating your account...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <div className="mx-auto bg-destructive/10 p-3 rounded-full mb-4">
                <ShieldAlert className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="font-headline text-2xl">Activation Failed</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
            <p className="text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (success) {
     return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <div className="mx-auto bg-green-500/10 p-3 rounded-full mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <CardTitle className="font-headline text-2xl">Account Activated!</CardTitle>
                <CardDescription>
                    Your Unicard account is now active. You can proceed to log in.
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <Button asChild className="w-full font-bold">
                    <Link href="/auth/login">Go to Login</Link>
                </Button>
            </CardContent>
        </Card>
    );
  }

  return null; // Should not be reached
}
