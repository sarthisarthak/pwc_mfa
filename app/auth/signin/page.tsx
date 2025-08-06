"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Github } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignInPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleOAuthSignIn = async (provider: "google" | "github") => {
    const result = await signIn(provider, {
      callbackUrl: "/dashboard",
      redirect: false,
    });

    if (result?.error) {
      if (result.error.startsWith("MFA_REQUIRED:")) {
        const sessionToken = result.error.split(":")[1];
        router.push(`/auth/mfa-verify?session=${sessionToken}`);
        return;
      }

      toast({
        title: "Sign in failed",
        description: result.error,
        variant: "destructive",
      });
    } else if (result?.ok) {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-semibold">Welcome Back</CardTitle>
          <p className="text-muted-foreground text-sm mt-1">
            Sign in with your preferred account
          </p>
        </CardHeader>

        <CardContent className="mt-4 space-y-4">
          <Button
            variant="outline"
            onClick={() => handleOAuthSignIn("google")}
            className="w-full flex items-center justify-center gap-2"
          >
            Sign in with Google
          </Button>

          <Button
            variant="outline"
            onClick={() => handleOAuthSignIn("github")}
            className="w-full flex items-center justify-center gap-2"
          >
            <Github className="w-4 h-4" />
            Sign in with GitHub
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
