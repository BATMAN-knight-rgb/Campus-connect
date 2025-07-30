import { 
  type User, 
  type InsertUser, 
  type Event, 
  type InsertEvent,
  type StudyRoom,
  type InsertStudyRoom,
  type StudyGroup,
  type InsertStudyGroup,
  type Tutor,
  type InsertTutor,
  type TutoringSession,
  type InsertTutoringSession
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Event methods
  getAllEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  registerForEvent(eventId: string, userId: string): Promise<Event>;

  // Study room methods
  getAllStudyRooms(): Promise<StudyRoom[]>;
  getStudyRoom(id: string): Promise<StudyRoom | undefined>;
  createStudyRoom(room: InsertStudyRoom): Promise<StudyRoom>;
  joinStudyRoom(roomId: string, userId: string): Promise<StudyRoom>;
  leaveStudyRoom(roomId: string, userId: string): Promise<StudyRoom>;

  // Study group methods
  getAllStudyGroups(): Promise<StudyGroup[]>;
  getStudyGroup(id: string): Promise<StudyGroup | undefined>;
  createStudyGroup(group: InsertStudyGroup): Promise<StudyGroup>;
  joinStudyGroup(groupId: string, userId: string): Promise<StudyGroup>;

  // Tutor methods
  getAllTutors(): Promise<Tutor[]>;
  getTutor(id: string): Promise<Tutor | undefined>;
  createTutor(tutor: InsertTutor): Promise<Tutor>;

  // Tutoring session methods
  getAllTutoringSessions(): Promise<TutoringSession[]>;
  getTutoringSession(id: string): Promise<TutoringSession | undefined>;
  createTutoringSession(session: InsertTutoringSession): Promise<TutoringSession>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: Map<string, Event>;
  private studyRooms: Map<string, StudyRoom>;
  private studyGroups: Map<string, StudyGroup>;
  private tutors: Map<string, Tutor>;
  private tutoringSessions: Map<string, TutoringSession>;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    this.studyRooms = new Map();
    this.studyGroups = new Map();
    this.tutors = new Map();
    this.tutoringSessions = new Map();

    // Initialize with some demo data
    this.initializeDemoData();
  }

  private initializeDemoData() {
    // Demo users
    const demoUsers: User[] = [
      {
        id: randomUUID(),
        firebaseUid: "demo-student-1",
        email: "student@example.com",
        fullName: "Alice Johnson",
        role: "student",
        subjects: ["Mathematics", "Computer Science"],
        createdAt: new Date(),
        lastActive: new Date(),
      },
      {
        id: randomUUID(),
        firebaseUid: "demo-organizer-1",
        email: "organizer@example.com",
        fullName: "Bob Wilson",
        role: "organizer",
        subjects: ["Computer Science"],
        createdAt: new Date(),
        lastActive: new Date(),
      },
      {
        id: randomUUID(),
        firebaseUid: "demo-admin-1",
        email: "admin@example.com",
        fullName: "Carol Davis",
        role: "admin",
        subjects: [],
        createdAt: new Date(),
        lastActive: new Date(),
      },
    ];

    demoUsers.forEach(user => this.users.set(user.id, user));
    
    // Demo events
    const demoEvent: Event = {
      id: randomUUID(),
      title: "React Workshop",
      description: "Learn React fundamentals with hands-on coding",
      category: "workshop",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: "14:00",
      location: "Computer Lab 1",
      maxParticipants: 25,
      organizerId: demoUsers[1].firebaseUid,
      participants: [],
      createdAt: new Date(),
    };
    
    this.events.set(demoEvent.id, demoEvent);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === username,
    );
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.firebaseUid === firebaseUid,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      subjects: insertUser.subjects || [],
      createdAt: new Date(),
      lastActive: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Event methods
  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = { 
      ...insertEvent, 
      id,
      organizerId: insertEvent.organizerId || null,
      participants: insertEvent.participants || [],
      createdAt: new Date(),
    };
    this.events.set(id, event);
    return event;
  }

  async registerForEvent(eventId: string, userId: string): Promise<Event> {
    const event = this.events.get(eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    if (!event.participants) {
      event.participants = [];
    }

    if (!event.participants.includes(userId)) {
      event.participants.push(userId);
    }

    this.events.set(eventId, event);
    return event;
  }

  // Study room methods
  async getAllStudyRooms(): Promise<StudyRoom[]> {
    return Array.from(this.studyRooms.values());
  }

  async getStudyRoom(id: string): Promise<StudyRoom | undefined> {
    return this.studyRooms.get(id);
  }

  async createStudyRoom(insertRoom: InsertStudyRoom): Promise<StudyRoom> {
    const id = randomUUID();
    const room: StudyRoom = { 
      ...insertRoom, 
      id,
      ownerId: insertRoom.ownerId || null,
      participants: insertRoom.participants || [],
      maxParticipants: insertRoom.maxParticipants || 8,
      isActive: insertRoom.isActive !== false,
      createdAt: new Date(),
    };
    this.studyRooms.set(id, room);
    return room;
  }

  async joinStudyRoom(roomId: string, userId: string): Promise<StudyRoom> {
    const room = this.studyRooms.get(roomId);
    if (!room) {
      throw new Error("Study room not found");
    }

    if (!room.participants) {
      room.participants = [];
    }

    if (!room.participants.includes(userId)) {
      room.participants.push(userId);
    }

    this.studyRooms.set(roomId, room);
    return room;
  }

  async leaveStudyRoom(roomId: string, userId: string): Promise<StudyRoom> {
    const room = this.studyRooms.get(roomId);
    if (!room) {
      throw new Error("Study room not found");
    }

    if (room.participants) {
      room.participants = room.participants.filter(id => id !== userId);
    }
    this.studyRooms.set(roomId, room);
    return room;
  }

  // Study group methods
  async getAllStudyGroups(): Promise<StudyGroup[]> {
    return Array.from(this.studyGroups.values());
  }

  async getStudyGroup(id: string): Promise<StudyGroup | undefined> {
    return this.studyGroups.get(id);
  }

  async createStudyGroup(insertGroup: InsertStudyGroup): Promise<StudyGroup> {
    const id = randomUUID();
    const group: StudyGroup = { 
      ...insertGroup, 
      id,
      description: insertGroup.description || null,
      ownerId: insertGroup.ownerId || null,
      members: insertGroup.members || [],
      maxMembers: insertGroup.maxMembers || 12,
      createdAt: new Date(),
    };
    this.studyGroups.set(id, group);
    return group;
  }

  async joinStudyGroup(groupId: string, userId: string): Promise<StudyGroup> {
    const group = this.studyGroups.get(groupId);
    if (!group) {
      throw new Error("Study group not found");
    }

    if (!group.members) {
      group.members = [];
    }

    if (!group.members.includes(userId)) {
      group.members.push(userId);
    }

    this.studyGroups.set(groupId, group);
    return group;
  }

  // Tutor methods
  async getAllTutors(): Promise<Tutor[]> {
    return Array.from(this.tutors.values());
  }

  async getTutor(id: string): Promise<Tutor | undefined> {
    return this.tutors.get(id);
  }

  async createTutor(insertTutor: InsertTutor): Promise<Tutor> {
    const id = randomUUID();
    const tutor: Tutor = { 
      ...insertTutor, 
      id,
      userId: insertTutor.userId || null,
      subjects: insertTutor.subjects || [],
      rating: insertTutor.rating || 50,
      totalSessions: insertTutor.totalSessions || 0,
      bio: insertTutor.bio || null,
      isAvailable: insertTutor.isAvailable !== false,
      createdAt: new Date(),
    };
    this.tutors.set(id, tutor);
    return tutor;
  }

  // Tutoring session methods
  async getAllTutoringSessions(): Promise<TutoringSession[]> {
    return Array.from(this.tutoringSessions.values());
  }

  async getTutoringSession(id: string): Promise<TutoringSession | undefined> {
    return this.tutoringSessions.get(id);
  }

  async createTutoringSession(insertSession: InsertTutoringSession): Promise<TutoringSession> {
    const id = randomUUID();
    const session: TutoringSession = { 
      ...insertSession, 
      id,
      status: insertSession.status || "scheduled",
      tutorId: insertSession.tutorId || null,
      studentId: insertSession.studentId || null,
      price: insertSession.price || null,
      notes: insertSession.notes || null,
      createdAt: new Date(),
    };
    this.tutoringSessions.set(id, session);
    return session;
  }
}

export const storage = new MemStorage();
