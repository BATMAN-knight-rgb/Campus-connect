export class WebRTCManager {
  private localStream: MediaStream | null = null;
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private ws: WebSocket | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;

  constructor() {
    this.connectWebSocket();
  }

  private connectWebSocket() {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleSignalingMessage(data);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      // Attempt to reconnect after 3 seconds
      setTimeout(() => this.connectWebSocket(), 3000);
    };
  }

  private handleSignalingMessage(data: any) {
    switch (data.type) {
      case 'offer':
        this.handleOffer(data);
        break;
      case 'answer':
        this.handleAnswer(data);
        break;
      case 'ice-candidate':
        this.handleIceCandidate(data);
        break;
      case 'user-joined':
        this.handleUserJoined(data);
        break;
      case 'user-left':
        this.handleUserLeft(data);
        break;
    }
  }

  async initializeLocalStream(video: boolean = true, audio: boolean = true) {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video,
        audio
      });
      return this.localStream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  }

  async joinRoom(roomId: string, userId: string) {
    this.roomId = roomId;
    this.userId = userId;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'join-room',
        roomId,
        userId
      }));
    }
  }

  async leaveRoom() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.roomId) {
      this.ws.send(JSON.stringify({
        type: 'leave-room',
        roomId: this.roomId,
        userId: this.userId
      }));
    }

    // Close all peer connections
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    this.roomId = null;
    this.userId = null;
  }

  private async createPeerConnection(remoteUserId: string): Promise<RTCPeerConnection> {
    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    };

    const pc = new RTCPeerConnection(configuration);

    // Add local stream to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: 'ice-candidate',
          candidate: event.candidate,
          targetUserId: remoteUserId,
          roomId: this.roomId
        }));
      }
    };

    // Handle remote stream
    pc.ontrack = (event) => {
      const remoteVideo = document.getElementById(`remote-video-${remoteUserId}`) as HTMLVideoElement;
      if (remoteVideo) {
        remoteVideo.srcObject = event.streams[0];
      }
    };

    this.peerConnections.set(remoteUserId, pc);
    return pc;
  }

  private async handleUserJoined(data: any) {
    const pc = await this.createPeerConnection(data.userId);
    
    // Create and send offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'offer',
        offer,
        targetUserId: data.userId,
        roomId: this.roomId
      }));
    }
  }

  private async handleOffer(data: any) {
    const pc = await this.createPeerConnection(data.fromUserId);
    await pc.setRemoteDescription(data.offer);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'answer',
        answer,
        targetUserId: data.fromUserId,
        roomId: this.roomId
      }));
    }
  }

  private async handleAnswer(data: any) {
    const pc = this.peerConnections.get(data.fromUserId);
    if (pc) {
      await pc.setRemoteDescription(data.answer);
    }
  }

  private async handleIceCandidate(data: any) {
    const pc = this.peerConnections.get(data.fromUserId);
    if (pc) {
      await pc.addIceCandidate(data.candidate);
    }
  }

  private handleUserLeft(data: any) {
    const pc = this.peerConnections.get(data.userId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(data.userId);
    }

    // Remove remote video element
    const remoteVideo = document.getElementById(`remote-video-${data.userId}`);
    if (remoteVideo) {
      remoteVideo.remove();
    }
  }

  toggleVideo() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return false;
  }

  toggleAudio() {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return false;
  }
}

export const webrtcManager = new WebRTCManager();
