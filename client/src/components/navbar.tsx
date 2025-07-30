import { Button } from "@/components/ui/button";
import { logOut } from "@/lib/firebase";
import { useAuth } from "@/hooks/use-firebase";
import { GraduationCap, LogOut, User } from "lucide-react";

export function Navbar() {
  const { user, userData } = useAuth();

  const handleSignOut = async () => {
    try {
      await logOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-primary rounded-lg p-2">
              <GraduationCap className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">CampusCollab</h1>
              <p className="text-xs text-gray-500">Digital Campus Life</p>
            </div>
          </div>
          
          {user && userData && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{userData.fullName}</div>
                  <div className="text-xs text-gray-500 capitalize">{userData.role}</div>
                </div>
                <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center">
                  <User className="h-4 w-4 text-gray-600" />
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
