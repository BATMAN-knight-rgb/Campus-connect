import { Card, CardContent } from "@/components/ui/card";
import { Users, Calendar, Video, HandHeart } from "lucide-react";
import { useFirebaseData } from "@/hooks/use-firebase";

export default function AdminDashboard() {
  const { data: users } = useFirebaseData("users");
  const { data: events } = useFirebaseData("events");
  const { data: studyRooms } = useFirebaseData("studyRooms");
  const { data: tutoringSessions } = useFirebaseData("tutoringSessions");

  const totalUsers = users ? Object.keys(users).length : 0;
  const totalEvents = events ? Object.keys(events).length : 0;
  const activeStudyRooms = studyRooms ? Object.values(studyRooms).filter((room: any) => room.isActive).length : 0;
  const activeTutoringSessions = tutoringSessions ? Object.values(tutoringSessions).filter((session: any) => session.status === 'active').length : 0;

  const statsCards = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Events",
      value: totalEvents,
      icon: Calendar,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Active Study Rooms",
      value: activeStudyRooms,
      icon: Video,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Tutoring Sessions",
      value: activeTutoringSessions,
      icon: HandHeart,
      bgColor: "bg-amber-100",
      iconColor: "text-amber-600",
    },
  ];

  const getRecentActivity = (): Array<{action: string; user: string; time: string}> => {
    const activities: Array<{action: string; user: string; time: string}> = [];
    
    if (users && typeof users === 'object') {
      const recentUsers = Object.entries(users as Record<string, any>)
        .sort(([,a]: [string, any], [,b]: [string, any]) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 3);
      
      recentUsers.forEach(([userId, user]: [string, any]) => {
        activities.push({
          action: "New user registered",
          user: user.fullName,
          time: new Date(user.createdAt).toLocaleString(),
        });
      });
    }
    
    if (events && typeof events === 'object') {
      const recentEvents = Object.entries(events as Record<string, any>)
        .sort(([,a]: [string, any], [,b]: [string, any]) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 2);
      
      recentEvents.forEach(([eventId, event]: [string, any]) => {
        activities.push({
          action: "Event created",
          user: event.title,
          time: new Date(event.createdAt).toLocaleString(),
        });
      });
    }
    
    return activities.slice(0, 5);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="shadow-sm border-gray-100">
            <CardContent className="p-6 text-center">
              <div className={`${stat.bgColor} rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4`}>
                <stat.icon className={`${stat.iconColor} h-6 w-6`} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.title}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Management Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Management</h3>
            <div className="space-y-3">
              {users && typeof users === 'object' ? Object.entries(users as Record<string, any>).slice(0, 5).map(([userId, user]: [string, any]) => (
                <div key={userId} className="flex justify-between items-center py-2 border-b border-gray-200">
                  <div>
                    <div className="font-medium text-gray-900">{user.fullName}</div>
                    <div className="text-sm text-gray-600 capitalize">{user.role} • {user.email}</div>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    Active
                  </span>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500">
                  No users found
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Activity */}
        <Card className="shadow-sm border-gray-100">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Activity</h3>
            <div className="space-y-3">
              {getRecentActivity().map((activity, index) => (
                <div key={index} className="py-2 border-b border-gray-200">
                  <div className="font-medium text-gray-900">{activity.action}</div>
                  <div className="text-sm text-gray-600">{activity.user} • {activity.time}</div>
                </div>
              ))}
              {getRecentActivity().length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No recent activity
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
