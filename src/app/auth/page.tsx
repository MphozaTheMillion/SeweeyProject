import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function AuthPage() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
            <LogIn className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="font-headline">Welcome to CampusID</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Button asChild size="lg" className="w-full font-semibold">
          <Link href="/auth/login">Login</Link>
        </Button>
        <div className="relative">
            <Separator />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-2 text-sm text-muted-foreground">OR</span>
        </div>
        <Button asChild size="lg" variant="secondary" className="w-full font-semibold">
          <Link href="/auth/signin">Sign In</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
