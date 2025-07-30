import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Presentation, GraduationCap, Star, User } from "lucide-react";
import { useFirebaseData, useAuth } from "@/hooks/use-firebase";
import { dbPush, dbSet } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface TutoringModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TutoringModal({ isOpen, onClose }: TutoringModalProps) {
  const [showTutorForm, setShowTutorForm] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [hourlyRate, setHourlyRate] = useState("");
  const [bio, setBio] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  
  const { userData } = useAuth();
  const { data: tutors } = useFirebaseData("tutors");
  const { data: users } = useFirebaseData("users");
  const { toast } = useToast();

  const handleBecomeTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    if (subjects.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one subject",
        variant: "destructive",
      });
      return;
    }

    setIsRegistering(true);
    try {
      const tutorData = {
        userId: userData.firebaseUid,
        subjects: subjects,
        hourlyRate: parseInt(hourlyRate) * 100, // Convert to cents
        bio: bio,
        rating: 50, // 5.0 stars * 10
        totalSessions: 0,
        isAvailable: true,
        createdAt: new Date().toISOString(),
      };

      await dbSet(`tutors/${userData.firebaseUid}`, tutorData);
      
      toast({
        title: "Success",
        description: "Successfully registered as a tutor!",
      });

      setSubjects([]);
      setHourlyRate("");
      setBio("");
      setShowTutorForm(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register as tutor",
        variant: "destructive",
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleBookTutor = async (tutorId: string) => {
    if (!userData) return;

    try {
      const sessionData = {
        tutorId: tutorId,
        studentId: userData.firebaseUid,
        subject: "", // Will be selected in booking flow
        status: "scheduled",
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        duration: 60, // 1 hour
        price: tutors && typeof tutors === 'object' ? (tutors as Record<string, any>)[tutorId]?.hourlyRate || 0 : 0,
        notes: "",
        createdAt: new Date().toISOString(),
      };

      await dbPush("tutoringSessions", sessionData);
      
      toast({
        title: "Success",
        description: "Tutoring session booked! The tutor will contact you soon.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to book tutoring session",
        variant: "destructive",
      });
    }
  };

  const findTutor = () => {
    toast({
      title: "Coming Soon",
      description: "Advanced tutor search and filtering will be available soon!",
    });
  };

  const handleSubjectToggle = (subject: string) => {
    if (subjects.includes(subject)) {
      setSubjects(subjects.filter(s => s !== subject));
    } else {
      setSubjects([...subjects, subject]);
    }
  };

  const subjectOptions = [
    "Mathematics",
    "Computer Science",
    "Physics",
    "Chemistry",
    "Biology",
    "English Literature",
    "History",
    "Economics",
    "Psychology",
    "Statistics"
  ];

  // Check if current user is already a tutor
  const isCurrentUserTutor = tutors && userData && typeof tutors === 'object' ? (tutors as Record<string, any>)[userData.firebaseUid] : false;

  if (showTutorForm) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Become a Tutor</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleBecomeTutor} className="space-y-6">
            <div>
              <Label>Subjects You Can Teach</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {subjectOptions.map((subject) => (
                  <label key={subject} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={subjects.includes(subject)}
                      onChange={() => handleSubjectToggle(subject)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{subject}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div>
              <Label htmlFor="hourlyRate">Hourly Rate (USD)</Label>
              <Input
                id="hourlyRate"
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="25"
                min="10"
                max="100"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell students about your background, experience, and teaching style..."
                rows={4}
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => setShowTutorForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isRegistering}>
                {isRegistering ? "Registering..." : "Become a Tutor"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Peer Tutoring Platform</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Become a Tutor */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
            <div className="text-center">
              <div className="bg-blue-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Presentation className="text-white h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Become a Tutor</h3>
              <p className="text-gray-600 mb-4">Share your knowledge and help fellow students</p>
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => setShowTutorForm(true)}
                disabled={isCurrentUserTutor}
              >
                {isCurrentUserTutor ? "Already a Tutor" : "Register as Tutor"}
              </Button>
            </div>
          </div>
          
          {/* Find a Tutor */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
            <div className="text-center">
              <div className="bg-green-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="text-white h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Find a Tutor</h3>
              <p className="text-gray-600 mb-4">Get help from experienced students</p>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={findTutor}
              >
                Browse Tutors
              </Button>
            </div>
          </div>
        </div>

        {/* Available Tutors */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Tutors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto">
            {tutors && users && typeof tutors === 'object' && typeof users === 'object' ? Object.entries(tutors as Record<string, any>)
              .filter(([_, tutor]: [string, any]) => tutor.isAvailable)
              .map(([tutorId, tutor]: [string, any]) => {
                const tutorUser = (users as Record<string, any>)[tutor.userId];
                if (!tutorUser) return null;
                
                return (
                  <div key={tutorId} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <div className="bg-gray-200 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                        <User className="h-6 w-6 text-gray-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900">{tutorUser.fullName}</h4>
                      <p className="text-sm text-gray-600">{tutor.subjects?.join(", ")}</p>
                      <div className="flex items-center justify-center space-x-1 mt-2">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">{(tutor.rating / 10).toFixed(1)} ({tutor.totalSessions} sessions)</span>
                      </div>
                      <div className="text-lg font-bold text-primary mt-2">
                        ${(tutor.hourlyRate / 100).toFixed(0)}/hr
                      </div>
                      {tutor.bio && (
                        <p className="text-xs text-gray-500 mt-2 line-clamp-2">{tutor.bio}</p>
                      )}
                      <Button 
                        className="w-full mt-3" 
                        size="sm"
                        onClick={() => handleBookTutor(tutorId)}
                      >
                        Book Session
                      </Button>
                    </div>
                  </div>
                );
              }) : (
              <div className="col-span-3 text-center py-8 text-gray-500">
                No tutors available
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
