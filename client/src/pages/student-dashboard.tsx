import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Users, BookOpen, Calendar } from "lucide-react";
import { StudySpacesModal } from "@/components/study-spaces-modal";
import { StudyGroupsModal } from "@/components/study-groups-modal";
import { TutoringModal } from "@/components/tutoring-modal";
import { useFirebaseData } from "@/hooks/use-firebase";
import { useToast } from "@/hooks/use-toast";
import { dbUpdate } from "@/lib/firebase";

export default function StudentDashboard() {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const { data: events } = useFirebaseData("events");
  const { data: studySessions } = useFirebaseData("studyRooms");
  const { toast } = useToast();

  const quickActions = [
    {
      id: "study-spaces",
      title: "Study Spaces",
      description: "Join virtual rooms",
      icon: Video,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      id: "study-groups",
      title: "Study Groups",
      description: "Find study partners",
      icon: Users,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      id: "tutoring",
      title: "Tutoring",
      description: "Get help or help others",
      icon: BookOpen,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      id: "events",
      title: "Events",
      description: "Campus activities",
      icon: Calendar,
      bgColor: "bg-amber-100",
      iconColor: "text-amber-600",
    },
  ];

  const handleRegisterForEvent = async (eventId: string) => {
    try {
      const currentEvent = events && typeof events === 'object' ? (events as Record<string, any>)[eventId] : null;
      if (!currentEvent) return;

      const userId = "current-user-id"; // Get from auth context
      const updatedParticipants = [...(currentEvent.participants || []), userId];

      await dbUpdate(`events/${eventId}`, {
        participants: updatedParticipants
      });

      toast({
        title: "Success",
        description: "Successfully registered for event!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register for event",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Button
            key={action.id}
            variant="ghost"
            className="h-auto p-4 text-left hover:shadow-md transition-shadow"
            onClick={() => setActiveModal(action.id)}
          >
            <Card className="w-full border-gray-100">
              <CardContent className="p-0">
                <div className="flex items-center space-x-3">
                  <div className={`${action.bgColor} rounded-lg p-2`}>
                    <action.icon className={`${action.iconColor} h-5 w-5`} />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{action.title}</div>
                    <div className="text-sm text-gray-500">{action.description}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events */}
        <div className="lg:col-span-2">
          <Card className="shadow-sm border-gray-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
                <Button variant="ghost" size="sm" className="text-primary hover:text-blue-600">
                  View All
                </Button>
              </div>
              <div className="space-y-4">
                {events && typeof events === 'object' ? Object.entries(events as Record<string, any>).map(([eventId, event]: [string, any]) => (
                  <div key={eventId} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600">by {event.organizerName || "Event Organizer"}</p>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize">
                        {event.category}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span><Calendar className="inline h-4 w-4 mr-1" />{formatDate(event.date)}</span>
                      <span>{event.time}</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {event.participants?.length || 0}/{event.maxParticipants} participants
                      </span>
                      <Button 
                        size="sm"
                        onClick={() => handleRegisterForEvent(eventId)}
                        disabled={event.participants?.length >= event.maxParticipants}
                      >
                        Register
                      </Button>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-500">
                    No upcoming events found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Study Sessions */}
        <div>
          <Card className="shadow-sm border-gray-100">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Study Sessions</h3>
              <div className="space-y-3">
                {studySessions && typeof studySessions === 'object' ? Object.entries(studySessions as Record<string, any>).map(([sessionId, session]: [string, any]) => (
                  <div key={sessionId} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900">{session.subject}</div>
                        <div className="text-sm text-gray-600">
                          {session.participants?.length || 0} participants
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Join
                      </Button>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-4 text-gray-500">
                    No active sessions
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <StudySpacesModal 
        isOpen={activeModal === "study-spaces"} 
        onClose={() => setActiveModal(null)} 
      />
      <StudyGroupsModal 
        isOpen={activeModal === "study-groups"} 
        onClose={() => setActiveModal(null)} 
      />
      <TutoringModal 
        isOpen={activeModal === "tutoring"} 
        onClose={() => setActiveModal(null)} 
      />
    </div>
  );
}
