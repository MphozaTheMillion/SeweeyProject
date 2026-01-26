"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2, User, Smile, Eye, XCircle, Info } from "lucide-react";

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
import { DigitalIdCard } from "@/components/dashboard/digital-id-card";
import type { Student } from "@/lib/auth";
import { logCardCreationEvent } from "@/lib/auth";

const guidelines = [
    { text: "Photo is from the neck up", valid: true, icon: User },
    { text: "Look at the camera with a neutral expression", valid: true, icon: Smile },
    { text: "Eyes are open and clearly visible", valid: true, icon: Eye },
    { text: "No hats or glasses", valid: false, icon: XCircle },
];


export default function CreateCardPage() {
  const router = useRouter();
  const { user, updateUserData } = useAuth();
  const { toast } = useToast();
  
  const [picture, setPicture] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const getCameraPermission = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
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

    if (!picture) {
        getCameraPermission();
    }
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        } else if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [picture, toast]);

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
    
    updateUserData({ photoUrl: picture, cardCreatedAt: new Date().toISOString() });

    if (user && user.type === 'student') {
      logCardCreationEvent(user.id, true, 'Digital ID card created successfully.');
    }

    toast({
      title: "Success!",
      description: "Your digital ID has been created.",
    });

    setIsLoading(false);
    router.push("/dashboard");
  };

  const studentUser = user as Student;
  const previewUser: Student = {
    ...(studentUser || {
        type: 'student',
        id: 'preview',
        name: 'Student Name',
        studentNumber: 'S1234567',
        email: '',
        courseName: 'Course Name',
        courseCode: 'CN101',
        campusName: 'Campus Name',
        yearOfStudy: 'First Year',
        status: 'Active',
        activationToken: null,
        administratorId: '',
    }),
    photoUrl: picture ?? undefined,
  };


  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-8">
        <div>
            <h1 className="text-3xl font-bold font-headline">Create Your Digital ID</h1>
            <p className="text-muted-foreground">Follow the guidelines to ensure your photo is accepted.</p>
        </div>
        <div className="grid md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2 flex flex-col gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Camera className="w-6 h-6"/> Take Your Photo</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-muted flex items-center justify-center border-2 border-dashed">
                            {picture ? (
                                <Image src={picture} alt="Your picture" fill objectFit="cover" />
                            ) : (
                                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                            )}
                            <canvas ref={canvasRef} className="hidden" />
                        </div>
                        {hasCameraPermission === false && (
                            <Alert variant="destructive" className="mt-4">
                                <XCircle className="h-4 w-4"/>
                                <AlertTitle>Camera Access Required</AlertTitle>
                                <AlertDescription>
                                    Please allow camera access to use this feature.
                                </AlertDescription>
                            </Alert>
                        )}
                        {hasCameraPermission === null && (
                            <div className="flex items-center text-muted-foreground mt-4">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Requesting camera access...
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        {picture ? (
                            <div className="w-full flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setPicture(null)} disabled={isLoading}>Retake Picture</Button>
                                <Button onClick={handleSubmit} disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Submit Picture
                                </Button>
                            </div>
                        ) : (
                            <Button onClick={handleTakePicture} disabled={!hasCameraPermission || isLoading} className="w-full">
                                <Camera className="mr-2 h-4 w-4" />
                                Take Picture
                            </Button>
                        )}
                    </CardFooter>
                </Card>
            </div>
            <div className="md:col-span-3 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Photo Guidelines</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4">
                            {guidelines.map((guideline, index) => (
                                <li key={index} className="flex items-center gap-3">
                                    <div className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${guideline.valid ? 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400'}`}>
                                        <guideline.icon className="w-5 h-5"/>
                                    </div>
                                    <span className="text-muted-foreground">{guideline.text}</span>
                                </li>
                            ))}
                        </ul>
                         <div className="mt-6 bg-primary/10 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2 flex items-center gap-2"><Info className="w-5 h-5 text-primary"/> Why these rules?</h4>
                            <p className="text-sm text-primary/80">
                                A clear, professional photo ensures your digital ID is valid for all campus services and verification purposes.
                            </p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Card Preview</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center p-6 bg-muted/50 rounded-lg">
                       <div className="scale-90">
                         <DigitalIdCard user={previewUser} />
                       </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}
