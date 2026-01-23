"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2, CheckCircle, XCircle } from "lucide-react";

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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const guidelines = [
    { text: "Eyes must be open and facing the camera", valid: true },
    { text: "Keep a neutral expression with your mouth closed", valid: true },
    { text: "Face forward and look directly at the camera", valid: true },
    { text: "No hats, sunglasses, or anything obscuring the face", valid: false },
    { text: "Avoid shadows on the face", valid: true },
    { text: "Use a plain, light-colored background", valid: true },
];


export default function CreateCardPage() {
  const router = useRouter();
  const { updateUserData } = useAuth();
  const { toast } = useToast();
  
  const [picture, setPicture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings to use this app.",
        });
      }
    };

    getCameraPermission();
    
    // Cleanup function to stop video stream
    return () => {
        if(videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  const handleTakePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setPicture(dataUrl);
      }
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
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Create Your Digital ID</CardTitle>
        <CardDescription>
          Follow the guidelines below for a valid ID photo.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-muted flex items-center justify-center border-2 border-dashed">
            {picture ? (
              <Image src={picture} alt="Your picture" fill objectFit="cover" />
            ) : (
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            )}
             <canvas ref={canvasRef} className="hidden" />
          </div>

          {hasCameraPermission === false && (
            <Alert variant="destructive">
                <XCircle className="h-4 w-4"/>
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                    Please allow camera access to use this feature. Refresh the page after granting permission.
                </AlertDescription>
            </Alert>
          )}

          {hasCameraPermission === null && (
             <div className="flex items-center text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Requesting camera access...
             </div>
          )}

        </div>
        <div className="space-y-6">
            <h3 className="font-semibold text-lg">Photo Guidelines</h3>
            <ul className="space-y-4">
                {guidelines.map((guideline, index) => (
                    <li key={index} className="flex items-start gap-3">
                        <div className={`mt-1 w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${guideline.valid ? 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400'}`}>
                            {guideline.valid ? <CheckCircle className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>}
                        </div>
                        <span className="text-muted-foreground">{guideline.text}</span>
                    </li>
                ))}
            </ul>
            <p className="text-sm text-muted-foreground pt-4 border-t">Make sure your face is well-lit and centered in the frame before taking the picture.</p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 pt-6 border-t">
          {picture ? (
            <>
                <Button variant="outline" onClick={() => setPicture(null)} disabled={isLoading}>Retake Picture</Button>
                <Button onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Submit Picture
                </Button>
            </>
          ) : (
            <Button onClick={handleTakePicture} disabled={!hasCameraPermission || isLoading}>
                <Camera className="mr-2 h-4 w-4" />
                Take Picture
            </Button>
          )}
        </CardFooter>
    </Card>
  );
}
