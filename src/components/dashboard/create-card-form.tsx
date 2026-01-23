"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function CreateCardForm() {
  const router = useRouter();
  const { user, updateUserData } = useAuth();
  const { toast } = useToast();
  const [picture, setPicture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const userAvatar = PlaceHolderImages.find((img) => img.id === "user-avatar");

  const handleTakePicture = () => {
    // In a real app, this would open the device camera.
    // Here we'll just use a placeholder image.
    if (userAvatar) {
      setPicture(userAvatar.imageUrl);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load placeholder image.",
      });
    }
  };

  const handleSubmit = async () => {
    if (!picture) {
      toast({
        variant: "destructive",
        title: "No Picture",
        description: "Please take a picture before submitting.",
      });
      return;
    }

    setIsLoading(true);

    // Simulate API call to save the photo
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    updateUserData({ photoUrl: picture });

    toast({
      title: "Success!",
      description: "Your digital ID has been created.",
    });

    setIsLoading(false);
    router.push("/dashboard/view");
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline">Create Your Digital ID</CardTitle>
        <CardDescription>
          A professional, forward-facing photo is required.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div className="relative w-64 h-64 rounded-lg overflow-hidden bg-muted flex items-center justify-center border-2 border-dashed">
          {picture ? (
            <Image
              src={picture}
              alt="Your picture"
              fill
              className="object-cover"
            />
          ) : (
            <Camera className="w-16 h-16 text-muted-foreground" />
          )}
        </div>
        {!picture && (
          <Button onClick={handleTakePicture} size="lg">
            <Camera className="mr-2 h-4 w-4" />
            Take Picture
          </Button>
        )}
      </CardContent>
      {picture && (
        <CardFooter className="flex flex-col sm:flex-row justify-end gap-2">
          <Button variant="outline" onClick={() => setPicture(null)} disabled={isLoading}>
            Retake
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Card...
              </>
            ) : (
              "Submit Picture"
            )}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
