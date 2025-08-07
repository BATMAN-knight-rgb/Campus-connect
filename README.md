# CampusCollab - Digital Campus Life Platform

A comprehensive digital platform for campus life management, designed to facilitate student collaboration, event organization, study sessions, and tutoring services.

## Features

### 🎓 Role-Based Access
- **Students**: Access study rooms, join groups, book tutoring sessions
- **Organizers**: Create and manage campus events and workshops  
- **Administrators**: Oversee platform usage and user management

### 📚 Study Management
- **Virtual Study Rooms**: WebRTC-powered video chat with screen sharing
- **Study Groups**: Long-term study partnerships with scheduling
- **Subject Organization**: Filter by academic subjects

### 🎯 Event Management
- **Event Creation**: Organizers can create campus events
- **Registration System**: Students register with capacity limits
- **Category Organization**: Events organized by type and subject

### 👨‍🏫 Tutoring Platform
- **Tutor Profiles**: Students register as tutors with expertise
- **Session Booking**: Real-time tutoring session scheduling
- **Rating System**: Feedback and quality ratings

### ⚡ Real-Time Features
- **WebSocket Integration**: Live communication for study rooms
- **WebRTC Support**: Peer-to-peer video/audio communication
- **Live Updates**: Real-time participant tracking

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and bundling
- **Tailwind CSS** with shadcn/ui components
- **Wouter** for client-side routing
- **TanStack Query** for server state management

### Backend
- **Node.js** with Express.js
- **WebSocket** server for real-time features
- **Firebase Authentication** for user management
- **PostgreSQL** with Drizzle ORM

### Real-Time Communication
- **WebSocket** for signaling
- **WebRTC** for peer-to-peer communication
- **Media Streams** for camera and microphone access

## Getting Started

### Prerequisites
- Node.js 18 or higher
- Firebase project with Authentication and Realtime Database enabled
- PostgreSQL database (or use Neon Database)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/campuscollab.git
cd campuscollab
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file with your Firebase configuration:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
DATABASE_URL=your_postgresql_connection_string
```

4. Set up Firebase:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication with Email/Password
   - Enable Realtime Database
   - Add your domain to authorized domains

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Project Structure

```
├── client/src/
│   ├── components/          # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility libraries
│   ├── pages/              # Page components
│   └── main.tsx            # App entry point
├── server/
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes and WebSocket
│   ├── storage.ts          # Data storage interface
│   └── vite.ts             # Vite integration
├── shared/
│   └── schema.ts           # Shared TypeScript types
└── package.json
```

## Usage

### User Registration
1. Visit the authentication page
2. Choose your role (Student, Organizer, or Admin)
3. Sign up with email and password
4. Complete your profile setup

### For Students
- Join virtual study rooms with video chat
- Find and join study groups
- Book tutoring sessions with peer tutors
- Register for campus events

### For Organizers
- Create and manage campus events
- Set event capacity and details
- Track event registrations

### For Administrators
- Monitor platform usage and statistics
- Manage user accounts and roles
- Oversee system health and activity

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions, please open an issue in the GitHub repository.