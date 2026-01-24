import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UnicardLogo } from "@/components/icons/unicard-logo";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="p-4 bg-primary/10 rounded-full mb-6">
          <div className="p-5 bg-primary/20 rounded-full">
            <UnicardLogo className="h-20 w-20 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">
          Unicard
        </h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-md">
          Your digital identity for a seamless campus experience.
        </p>
        <Button asChild size="lg" className="mt-8 font-bold text-lg">
          <Link href="/auth/login">Get Started</Link>
        </Button>
      </div>
    </main>
  );
}
