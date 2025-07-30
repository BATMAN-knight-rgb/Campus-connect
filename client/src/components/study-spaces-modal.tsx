import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Video, VideoOff, Mic, MicOff } from "lucide-react";
import { useFirebaseData, useAuth } from "@/hooks/use-firebase";
import { dbPush, dbUpdate } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { webrtcManager } from "@/lib/webrtc";

interface StudySpacesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudySpacesModal({ isOpen, onClose }: StudySpacesModalProps) {
  const [roomName, setRoomName] = useState("");
  const [subject, setSubject] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("8");
  const [isCreating, setIsCreating] = useState(false);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  
  const { userData } = useAuth();
  const { data: studyRooms } = useFirebaseData("studyRooms");
  const { toast } = useToast();

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    setIsCreating(true);
    try {
      const roomData = {
        name: roomName,
        subject: subject,
        ownerId: userData.firebaseUid,
        participants: [userData.firebaseUid],
        maxParticipants: parseInt(maxParticipants),
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      const newRoomRef = await dbPush("studyRooms", roomData);
      
      toast({
        title: "Success",
        description: "Study room created successfully!",
      });

      // Initialize WebRTC
      try {
        const stream = await webrtcManager.initializeLocalStream(videoEnabled, audioEnabled);
        const localVideo = document.getElementById('local-video') as HTMLVideoElement;
        if (localVideo) {
          localVideo.srcObject = stream;
        }
        
        await webrtcManager.joinRoom(newRoomRef.key!, userData.firebaseUid);
        setActiveRoom(newRoomRef.key!);
      } catch (error) {
        console.error("Error setting up video/audio:", error);
        toast({
          title: "Warning",
          description: "Room created but video/audio setup failed. You can still use text chat.",
          variant: "destructive",
        });
      }

      setRoomName("");
      setSubject("");
      setMaxParticipants("8");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create study room",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    if (!userData) return;

    try {
      const room = studyRooms && typeof studyRooms === 'object' ? (studyRooms as Record<string, any>)[roomId] : null;
      if (!room) return;

      if (room.participants.length >= room.maxParticipants) {
        toast({
          title: "Error",
          description: "Room is full",
          variant: "destructive",
        });
        return;
      }

      const updatedParticipants = [...room.participants, userData.firebaseUid];
      await dbUpdate(`studyRooms/${roomId}`, {
        participants: updatedParticipants
      });

      // Initialize WebRTC
      try {
        const stream = await webrtcManager.initializeLocalStream(videoEnabled, audioEnabled);
        const localVideo = document.getElementById('local-video') as HTMLVideoElement;
        if (localVideo) {
          localVideo.srcObject = stream;
        }
        
        await webrtcManager.joinRoom(roomId, userData.firebaseUid);
        setActiveRoom(roomId);
      } catch (error) {
        console.error("Error setting up video/audio:", error);
        toast({
          title: "Warning",
          description: "Joined room but video/audio setup failed. You can still use text chat.",
          variant: "destructive",
        });
      }

      toast({
        title: "Success",
        description: "Joined study room successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join study room",
        variant: "destructive",
      });
    }
  };

  const handleLeaveRoom = async () => {
    if (!activeRoom || !userData) return;

    try {
      const room = studyRooms && typeof studyRooms === 'object' ? (studyRooms as Record<string, any>)[activeRoom] : null;
      if (!room) return;

      const updatedParticipants = room.participants.filter((id: string) => id !== userData.firebaseUid);
      await dbUpdate(`studyRooms/${activeRoom}`, {
        participants: updatedParticipants
      });

      await webrtcManager.leaveRoom();
      setActiveRoom(null);

      toast({
        title: "Success",
        description: "Left study room successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to leave study room",
        variant: "destructive",
      });
    }
  };

  const toggleVideo = () => {
    const enabled = webrtcManager.toggleVideo();
    setVideoEnabled(enabled);
  };

  const toggleAudio = () => {
    const enabled = webrtcManager.toggleAudio();
    setAudioEnabled(enabled);
  };

  useEffect(() => {
    return () => {
      if (activeRoom) {
        webrtcManager.leaveRoom();
      }
    };
  }, []);

  if (activeRoom) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Study Room: {studyRooms && typeof studyRooms === 'object' ? (studyRooms as Record<string, any>)[activeRoom]?.name : 'Unknown'}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black rounded-lg aspect-video relative">
                <video
                  id="local-video"
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover rounded-lg"
                />
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                  You
                </div>
              </div>
              <div className="bg-gray-100 rounded-lg aspect-video flex items-center justify-center">
                <div className="text-gray-500">Waiting for participants...</div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-4">
              <Button
                variant={audioEnabled ? "default" : "destructive"}
                size="sm"
                onClick={toggleAudio}
              >
                {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button
                variant={videoEnabled ? "default" : "destructive"}
                size="sm"
                onClick={toggleVideo}
              >
                {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>
              <Button variant="destructive" onClick={handleLeaveRoom}>
                Leave Room
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Virtual Study Spaces</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Study Room */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
            <div className="text-center mb-4">
              <div className="bg-blue-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Plus className="text-white h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Study Room</h3>
              <p className="text-gray-600 mb-4">Start a new study session with video and audio</p>
            </div>
            
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <Label htmlFor="roomName">Room Name</Label>
                <Input
                  id="roomName"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="e.g., Calculus Study Session"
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
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="history">History</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Select value={maxParticipants} onValueChange={setMaxParticipants}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 participants</SelectItem>
                    <SelectItem value="6">6 participants</SelectItem>
                    <SelectItem value="8">8 participants</SelectItem>
                    <SelectItem value="10">10 participants</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Room"}
              </Button>
            </form>
          </div>
          
          {/* Available Rooms */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Available Rooms</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {studyRooms && typeof studyRooms === 'object' ? Object.entries(studyRooms as Record<string, any>)
                .filter(([_, room]: [string, any]) => room.isActive)
                .map(([roomId, room]: [string, any]) => (
                <div key={roomId} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium text-gray-900">{room.name}</div>
                      <div className="text-sm text-gray-600">{room.subject}</div>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      {room.participants?.length || 0}/{room.maxParticipants} participants
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleJoinRoom(roomId)}
                      disabled={room.participants?.length >= room.maxParticipants}
                    >
                      Join
                    </Button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-4 text-gray-500">
                  No active study rooms
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
