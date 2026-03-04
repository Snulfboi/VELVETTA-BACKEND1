import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Diamond, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const { login, isLoggingIn, user } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState("Superadminvelvetta");
  const [password, setPassword] = useState("password123");

  if (user) {
    return <Redirect to="/dashboard" />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(
      { username, password },
      {
        onError: (err) => {
          toast({
            title: "Authentication Failed",
            description: err.message || "Invalid username or password.",
            variant: "destructive",
          });
        },
        onSuccess: () => {
          toast({
            title: "Welcome Back",
            description: "Successfully authenticated to Velvetta Admin.",
            className: "bg-primary text-primary-foreground border-none",
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen w-full flex relative overflow-hidden bg-background">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]"></div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 z-10">
        <div className="w-full max-w-md glass-panel p-8 sm:p-12 rounded-3xl relative">
          
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-background rounded-2xl border border-border flex items-center justify-center shadow-xl rotate-45">
            <Diamond className="w-10 h-10 text-primary -rotate-45" />
          </div>

          <div className="mt-8 text-center mb-10">
            <h1 className="text-4xl font-display font-bold text-gradient-gold mb-2">Velvetta</h1>
            <p className="text-muted-foreground text-sm tracking-widest uppercase">Admin Portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-xs uppercase tracking-wider text-muted-foreground">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-12 bg-secondary/30 border-border/50 focus:border-primary focus:ring-primary/20 text-foreground transition-all rounded-xl"
                placeholder="Enter your username"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">Password</Label>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-secondary/30 border-border/50 focus:border-primary focus:ring-primary/20 text-foreground transition-all rounded-xl"
                placeholder="••••••••"
              />
            </div>

            <Button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-amber-600 hover:from-primary/90 hover:to-amber-600/90 text-primary-foreground rounded-xl shadow-lg shadow-primary/20 hover-elevate border-none"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </div>
        
        <p className="mt-8 text-sm text-muted-foreground/60 text-center">
          &copy; {new Date().getFullYear()} Velvetta Inc. All rights reserved.
        </p>
      </div>

      {/* Hero Image Side for larger screens */}
      {/* landing page hero luxury fashion gold jewelry */}
      <div className="hidden lg:block lg:w-1/2 relative bg-secondary">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-black/40 z-10 mix-blend-multiply"></div>
        <img 
          src="https://pixabay.com/get/gaaa70bb8e3df80ac08a52c905ad4c10cb4f15426c04ab842f2c4afe0a286d24a56bc55eafc7ba482b9ac5475c37bc80089d6b715ba0e772a323f655f6c32b4f4_1280.jpg" 
          alt="Luxury Abstract" 
          className="absolute inset-0 w-full h-full object-cover object-center grayscale-[20%] contrast-125"
        />
        <div className="absolute bottom-20 left-16 z-20 max-w-lg">
          <h2 className="text-5xl font-display font-medium text-white leading-tight">
            Elegance in every transaction.
          </h2>
          <div className="w-20 h-1 bg-primary mt-6 mb-6"></div>
          <p className="text-white/70 text-lg font-light leading-relaxed">
            Manage your premium orders and secure payments through our bespoke administrative experience.
          </p>
        </div>
      </div>
    </div>
  );
}
