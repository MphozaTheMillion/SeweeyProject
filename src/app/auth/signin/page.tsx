import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export default function SignInPage() {
    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
                    <ShieldAlert className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="font-headline text-2xl">Registration Closed</CardTitle>
                <CardDescription>
                    Student accounts are created by an administrator.
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center text-sm text-muted-foreground">
                <p>If you are a new student, please wait for an activation email from your institution. If you believe this is a mistake, please contact support.</p>
            </CardContent>
        </Card>
    );
}
