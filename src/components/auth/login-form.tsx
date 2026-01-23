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
import { useAuth } from "@/context/auth-context";
import { loginUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogIn } from "lucide-react";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
  workId: z.string().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("student");

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      workId: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    if (
      (activeTab === "administrator" || activeTab === "technician") &&
      !values.workId
    ) {
      form.setError("workId", {
        type: "manual",
        message: "Work ID is required.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser(values.email, values.password);
      if (user) {
        if (user.type !== activeTab) {
          toast({
            variant: "destructive",
            title: "Login Error",
            description: `Please log in under the '${user.type}' tab.`,
          });
          return;
        }

        if (user.type === "administrator" || user.type === "technician") {
          if (user.workId !== values.workId) {
            toast({
              variant: "destructive",
              title: "Login Failed",
              description: "Invalid credentials.",
            });
            return;
          }
        }

        login(user);
        toast({
          title: "Login Successful",
          description: "Welcome back!",
        });
        router.push("/dashboard");
      } else {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: "Invalid email or password.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "An error occurred",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const isWorkIdRequired =
    activeTab === "administrator" || activeTab === "technician";

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
          <LogIn className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="font-headline text-2xl">
          Log In to Your Account
        </CardTitle>
        <CardDescription>
          Access your digital ID and campus services.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="student"
          className="w-full"
          onValueChange={(value) => {
            setActiveTab(value);
            form.clearErrors();
            form.reset();
          }}
        >
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="administrator">Admin</TabsTrigger>
            <TabsTrigger value="technician">Technician</TabsTrigger>
          </TabsList>
          <div className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="your.email@example.edu"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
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
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {isWorkIdRequired && (
                  <FormField
                    control={form.control}
                    name="workId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Work ID</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your Work ID"
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <Button type="submit" className="w-full font-bold" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </Form>
            <p className="text-center text-sm text-muted-foreground mt-6">
              Don't have an account?{" "}
              <Button variant="link" asChild className="p-0 h-auto">
                <Link href="/auth/signin">Sign In</Link>
              </Button>
            </p>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
