"use client";
import { Suspense } from 'react';
import { ActivationForm } from '@/components/auth/activation-form';
import { Loader2 } from 'lucide-react';

function ActivatePageContent() {
    return <ActivationForm />;
}

export default function ActivatePage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>}>
      <ActivatePageContent />
    </Suspense>
  );
}
