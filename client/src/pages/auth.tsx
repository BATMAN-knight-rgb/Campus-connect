import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { signIn, signUp, dbSet } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, University, Calendar, Shield } from "lucide-react";

export default function Auth() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"" | "student" | "organizer" | "admin">("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!role) {
      toast({
        title: "Error",
        description: "Please select your role",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      let userCredential;
      
      if (isLoginMode) {
        userCredential = await signIn(email, password);
      } else {
        if (!fullName.trim()) {
          toast({
            title: "Error",
            description: "Full name is required",
            variant: "destructive",
          });
          return;
        }
        
        userCredential = await signUp(email, password);
        
        // Save user data to Firebase Realtime Database
        await dbSet(`users/${userCredential.user.uid}`, {
          firebaseUid: userCredential.user.uid,
          email: email,
          fullName: fullName,
          role: role,
          subjects: [],
          createdAt: new Date().toISOString(),
          lastActive: new Date().toISOString()
        });
      }

      toast({
        title: "Success",
        description: `Successfully ${isLoginMode ? 'signed in' : 'signed up'}!`,
      });
      
    } catch (error: any) {
      console.error('Authentication error:', error);
      
      if (error.code === 'auth/user-not-found') {
        toast({
          title: "Error",
          description: "No account found with this email. Please sign up first.",
          variant: "destructive",
        });
      } else if (error.code === 'auth/wrong-password') {
        toast({
          title: "Error",
          description: "Incorrect password. Please try again.",
          variant: "destructive",
        });
      } else if (error.code === 'auth/email-already-in-use') {
        toast({
          title: "Error",
          description: "An account with this email already exists. Please sign in instead.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Authentication failed",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: "student", label: "Student", icon: University, color: "blue" },
    { value: "organizer", label: "Organizer", icon: Calendar, color: "green" },
    { value: "admin", label: "Admin", icon: Shield, color: "amber" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md mx-4 shadow-xl border-gray-100">
        <CardContent className="pt-6">
          <div className="text-center mb-8">
            <div className="bg-primary rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="text-white h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to CampusCollab</h2>
            <p className="text-gray-600">Connect, collaborate, and thrive in your digital campus</p>
          </div>

          <div className="mb-6">
            <Label className="block text-sm font-medium text-gray-700 mb-3">Select Your Role</Label>
            <div className="grid grid-cols-3 gap-3">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value as any)}
                  className={`bg-${option.color}-50 border-2 ${
                    role === option.value 
                      ? `border-${option.color}-500 ring-2 ring-${option.color}-500` 
                      : `border-${option.color}-200`
                  } rounded-lg p-3 text-center hover:bg-${option.color}-100 transition-colors`}
                >
                  <option.icon className={`text-${option.color}-600 h-5 w-5 mx-auto mb-1`} />
                  <div className={`text-xs font-medium text-${option.color}-800`}>{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            
            {!isLoginMode && (
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
            )}
            
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Loading..." : (isLoginMode ? "Sign In" : "Sign Up")}
            </Button>
            
            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="text-primary hover:text-blue-600 text-sm font-medium"
              >
                {isLoginMode ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
