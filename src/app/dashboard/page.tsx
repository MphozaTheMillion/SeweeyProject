"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { ArrowRight, CreditCard, Users, View } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();

  const hasCard = !!user?.photoUrl;

  const actions = [
    {
      title: hasCard ? "View Digital ID" : "Create Digital ID",
      description: hasCard
        ? "Access and display your official digital ID."
        : "Complete your profile by creating your digital ID.",
      href: hasCard ? "/dashboard/view" : "/dashboard/create",
      icon: hasCard ? View : CreditCard,
      cta: hasCard ? "View ID" : "Create ID",
      userTypes: ["student", "staff"],
    },
    {
      title: "Verify Users",
      description: "Authenticate student and staff digital ID cards.",
      href: "/dashboard/verify",
      icon: Users,
      cta: "Start Verifying",
      userTypes: ["staff"],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Dashboard
        </h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {actions
          .filter(
            (action) => user && action.userTypes.includes(user.type)
          )
          .map((action) => (
            <Card key={action.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {action.title}
                </CardTitle>
                <action.icon className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {action.description}
                </p>
                <Button asChild className="w-full sm:w-auto">
                  <Link href={action.href}>
                    {action.cta} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
