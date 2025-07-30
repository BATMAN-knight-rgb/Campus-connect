import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, TrendingUp, Edit } from "lucide-react";
import { CreateEventModal } from "@/components/create-event-modal";
import { useFirebaseData, useAuth } from "@/hooks/use-firebase";

export default function OrganizerDashboard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { userData } = useAuth();
  const { data: allEvents } = useFirebaseData("events");

  // Filter events by current organizer
  const myEvents = allEvents ? Object.entries(allEvents).filter(([_, event]: [string, any]) => 
    event.organizerId === userData?.firebaseUid
  ) : [];

  const totalRegistrations = myEvents.reduce((sum, [_, event]: [string, any]) => 
    sum + (event.participants?.length || 0), 0
  );

  const handleEditEvent = (eventId: string) => {
    // TODO: Implement event editing
    console.log("Edit event:", eventId);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Create Event Card */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6 text-center">
            <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <Plus className="text-green-600 h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Event</h3>
            <p className="text-gray-600 text-sm mb-4">Organize campus activities and workshops</p>
            <Button 
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={() => setShowCreateModal(true)}
            >
              Create New Event
            </Button>
          </CardContent>
        </Card>

        {/* My Events */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6 text-center">
            <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <Calendar className="text-blue-600 h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">My Events</h3>
            <p className="text-gray-600 text-sm mb-4">Manage your organized events</p>
            <div className="text-2xl font-bold text-blue-600">{myEvents.length}</div>
            <div className="text-sm text-gray-500">Active Events</div>
          </CardContent>
        </Card>

        {/* Event Analytics */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6 text-center">
            <div className="bg-amber-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="text-amber-600 h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Analytics</h3>
            <p className="text-gray-600 text-sm mb-4">Track event performance</p>
            <div className="text-2xl font-bold text-amber-600">{totalRegistrations}</div>
            <div className="text-sm text-gray-500">Total Registrations</div>
          </CardContent>
        </Card>
      </div>

      {/* Events Management Table */}
      <Card className="shadow-sm border-gray-100">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Management</h3>
          <div className="space-y-4">
            {myEvents.length > 0 ? myEvents.map(([eventId, event]: [string, any]) => (
              <div key={eventId} className="border border-gray-200 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">{event.title}</h4>
                    <p className="text-sm text-gray-600">{event.date} at {event.time}</p>
                    <p className="text-sm text-gray-600">
                      {event.participants?.length || 0}/{event.maxParticipants} participants
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Active
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditEvent(eventId)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                No events created yet. Create your first event to get started!
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Create Event Modal */}
      <CreateEventModal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
      />
    </div>
  );
}
