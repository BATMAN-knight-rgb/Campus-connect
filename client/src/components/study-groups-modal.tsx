import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Search, Bookmark } from "lucide-react";
import { useFirebaseData, useAuth } from "@/hooks/use-firebase";
import { dbPush, dbUpdate } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

interface StudyGroupsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudyGroupsModal({ isOpen, onClose }: StudyGroupsModalProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [schedule, setSchedule] = useState("");
  const [maxMembers, setMaxMembers] = useState("12");
  const [isCreating, setIsCreating] = useState(false);
  
  const { userData } = useAuth();
  const { data: studyGroups } = useFirebaseData("studyGroups");
  const { toast } = useToast();

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    setIsCreating(true);
    try {
      const groupData = {
        name: groupName,
        subject: subject,
        description: description,
        schedule: schedule,
        ownerId: userData.firebaseUid,
        members: [userData.firebaseUid],
        maxMembers: parseInt(maxMembers),
        createdAt: new Date().toISOString(),
      };

      await dbPush("studyGroups", groupData);
      
      toast({
        title: "Success",
        description: "Study group created successfully!",
      });

      setGroupName("");
      setSubject("");
      setDescription("");
      setSchedule("");
      setMaxMembers("12");
      setShowCreateForm(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create study group",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!userData) return;

    try {
      const group = studyGroups && typeof studyGroups === 'object' ? (studyGroups as Record<string, any>)[groupId] : null;
      if (!group) return;

      if (group.members.includes(userData.firebaseUid)) {
        toast({
          title: "Info",
          description: "You are already a member of this group",
        });
        return;
      }

      if (group.members.length >= group.maxMembers) {
        toast({
          title: "Error",
          description: "Study group is full",
          variant: "destructive",
        });
        return;
      }

      const updatedMembers = [...group.members, userData.firebaseUid];
      await dbUpdate(`studyGroups/${groupId}`, {
        members: updatedMembers
      });

      toast({
        title: "Success",
        description: "Joined study group successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join study group",
        variant: "destructive",
      });
    }
  };

  const findStudyPartners = () => {
    toast({
      title: "Coming Soon",
      description: "Study partner matching will be available soon!",
    });
  };

  const myGroups = studyGroups && typeof studyGroups === 'object' ? Object.entries(studyGroups as Record<string, any>).filter(([_, group]: [string, any]) => 
    group.members?.includes(userData?.firebaseUid)
  ) : [];

  if (showCreateForm) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Study Group</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="groupName">Group Name</Label>
                <Input
                  id="groupName"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Advanced Calculus Study Group"
                  required
                />
              </div>
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mathematics">Mathematics</SelectItem>
                    <SelectItem value="computer-science">Computer Science</SelectItem>
                    <SelectItem value="physics">Physics</SelectItem>
                    <SelectItem value="chemistry">Chemistry</SelectItem>
                    <SelectItem value="biology">Biology</SelectItem>
                    <SelectItem value="english">English Literature</SelectItem>
                    <SelectItem value="history">History</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the group's focus and goals..."
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="schedule">Schedule</Label>
                <Input
                  id="schedule"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="e.g., Mon, Wed, Fri 2-4 PM"
                  required
                />
              </div>
              <div>
                <Label htmlFor="maxMembers">Max Members</Label>
                <Select value={maxMembers} onValueChange={setMaxMembers}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6">6 members</SelectItem>
                    <SelectItem value="8">8 members</SelectItem>
                    <SelectItem value="10">10 members</SelectItem>
                    <SelectItem value="12">12 members</SelectItem>
                    <SelectItem value="15">15 members</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Group"}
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
          <DialogTitle>Study Group Matching</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Create Study Group */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
            <div className="text-center">
              <div className="bg-green-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Users className="text-white h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Create Group</h3>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700" 
                size="sm"
                onClick={() => setShowCreateForm(true)}
              >
                New Group
              </Button>
            </div>
          </div>

          {/* Find Study Partners */}
          <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6 border border-purple-100">
            <div className="text-center">
              <div className="bg-purple-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Search className="text-white h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Find Partners</h3>
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700" 
                size="sm"
                onClick={findStudyPartners}
              >
                Match Me
              </Button>
            </div>
          </div>

          {/* My Groups */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-100">
            <div className="text-center">
              <div className="bg-amber-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Bookmark className="text-white h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">My Groups</h3>
              <div className="text-lg font-bold text-amber-600">{myGroups.length}</div>
              <div className="text-xs text-gray-500">Active Groups</div>
            </div>
          </div>
        </div>

        {/* Study Groups List */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Study Groups</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
            {studyGroups && typeof studyGroups === 'object' ? Object.entries(studyGroups as Record<string, any>).map(([groupId, group]: [string, any]) => (
              <div key={groupId} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{group.name}</h4>
                    <p className="text-sm text-gray-600 capitalize">{group.subject.replace('-', ' ')}</p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
                </div>
                {group.description && (
                  <p className="text-sm text-gray-600 mb-3">{group.description}</p>
                )}
                <div className="text-sm text-gray-600 mb-3">
                  <div><Users className="inline h-4 w-4 mr-1" />{group.members?.length || 0}/{group.maxMembers} members</div>
                  <div className="mt-1">{group.schedule}</div>
                </div>
                <Button 
                  className="w-full" 
                  size="sm"
                  onClick={() => handleJoinGroup(groupId)}
                  disabled={
                    group.members?.includes(userData?.firebaseUid) || 
                    group.members?.length >= group.maxMembers
                  }
                >
                  {group.members?.includes(userData?.firebaseUid) ? "Joined" : "Join Group"}
                </Button>
              </div>
            )) : (
              <div className="col-span-2 text-center py-8 text-gray-500">
                No study groups available
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
