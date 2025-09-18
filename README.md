# Move37 Ventures Backend Challenge - Real-Time Polling Application

A robust backend service for a real-time polling application built with Node.js, Express, PostgreSQL, Prisma, and WebSockets.

## 🚀 Features

- **RESTful API** for CRUD operations on Users, Polls, and Votes
- **Real-time Communication** via WebSockets for live poll results
- **JWT Authentication** for secure API access
- **PostgreSQL Database** with Prisma ORM
- **Input Validation** and comprehensive error handling
- **Database Relationships** properly modeled (One-to-Many and Many-to-Many)

## 🛠️ Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Real-time**: WebSockets (ws library)
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **Security**: Helmet, CORS

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd move37-polling-backend
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your database:

```bash
cp env.example .env
```

Update the `.env` file with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/move37_polling?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=3000
NODE_ENV=development
```

### 3. Database Setup

Generate Prisma client and push the schema to your database:

```bash
npm run db:generate
npm run db:push
```

### 4. Seed Database (Optional)

Populate the database with sample data:

```bash
npm run db:seed
```

### 5. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📊 API Endpoints

### Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Users

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/users` | Create a new user | No |
| GET | `/api/users/me` | Get current user info | Yes |
| GET | `/api/users/:id` | Get user by ID | No |

**Create User Example:**
```json
POST /api/users
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Polls

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/polls` | Get all polls (add `?published=true` for published only) | No |
| GET | `/api/polls/:id` | Get poll by ID with results | No |
| POST | `/api/polls` | Create a new poll | Yes |
| PATCH | `/api/polls/:id` | Update poll (publish/unpublish) | Yes |

**Create Poll Example:**
```json
POST /api/polls
{
  "question": "What is your favorite programming language?",
  "options": [
    { "text": "JavaScript" },
    { "text": "Python" },
    { "text": "Java" },
    { "text": "Go" }
  ]
}
```

### Votes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/votes` | Submit a vote | Yes |
| GET | `/api/votes/results/:pollId` | Get poll results | No |

**Submit Vote Example:**
```json
POST /api/votes
{
  "pollOptionId": "option-id-here"
}
```

## 🔌 WebSocket Connection

### Connection
Connect to the WebSocket server with authentication:

```javascript
const ws = new WebSocket('ws://localhost:3000?token=your-jwt-token');
```

### Messages

**Subscribe to Poll Updates:**
```json
{
  "type": "subscribe",
  "pollId": "poll-id-here"
}
```

**Unsubscribe from Poll:**
```json
{
  "type": "unsubscribe",
  "pollId": "poll-id-here"
}
```

### Real-time Updates
When a vote is cast, all subscribed clients receive:

```json
{
  "type": "poll_update",
  "pollId": "poll-id-here",
  "results": [
    {
      "id": "option-1",
      "text": "JavaScript",
      "voteCount": 15
    },
    {
      "id": "option-2", 
      "text": "Python",
      "voteCount": 12
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🗄️ Database Schema

### Models and Relationships

**User Model:**
- `id` (String, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `passwordHash` (String)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Poll Model:**
- `id` (String, Primary Key)
- `question` (String)
- `isPublished` (Boolean)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)
- `creatorId` (String, Foreign Key to User)

**PollOption Model:**
- `id` (String, Primary Key)
- `text` (String)
- `pollId` (String, Foreign Key to Poll)

**Vote Model:**
- `id` (String, Primary Key)
- `userId` (String, Foreign Key to User)
- `pollOptionId` (String, Foreign Key to PollOption)
- `createdAt` (DateTime)

### Relationships
- **One-to-Many**: User → Polls (creator relationship)
- **One-to-Many**: Poll → PollOptions
- **Many-to-Many**: User ↔ PollOption (through Vote model)

## 🧪 Testing the API

### 1. Create a User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. Create a Poll (use token from user creation)
```bash
curl -X POST http://localhost:3000/api/polls \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "question": "What is your favorite color?",
    "options": [
      { "text": "Red" },
      { "text": "Blue" },
      { "text": "Green" }
    ]
  }'
```

### 3. Publish the Poll
```bash
curl -X PATCH http://localhost:3000/api/polls/POLL_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"isPublished": true}'
```

### 4. Submit a Vote
```bash
curl -X POST http://localhost:3000/api/votes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"pollOptionId": "OPTION_ID"}'
```

### 5. Get Poll Results
```bash
curl http://localhost:3000/api/votes/results/POLL_ID
```

## 🔍 Health Check

Check server status and WebSocket connections:

```bash
curl http://localhost:3000/health
```

Response includes:
- Server status
- Number of connected WebSocket clients
- Active poll subscriptions

## 📁 Project Structure

```
src/
├── config/
│   └── database.js          # Prisma client configuration
├── controllers/
│   ├── userController.js    # User CRUD operations
│   ├── pollController.js    # Poll CRUD operations
│   └── voteController.js    # Vote operations + real-time updates
├── middleware/
│   ├── auth.js             # JWT authentication middleware
│   └── validation.js       # Input validation middleware
├── routes/
│   ├── userRoutes.js       # User API routes
│   ├── pollRoutes.js       # Poll API routes
│   └── voteRoutes.js       # Vote API routes
├── websocket/
│   └── websocketServer.js  # WebSocket server implementation
├── server.js               # Main server file
└── seed.js                 # Database seeding script
```

## 🚀 Available Scripts

- `npm start` - Start the server in production mode
- `npm run dev` - Start the server in development mode with auto-reload
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:seed` - Seed database with sample data

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Helmet security headers
- SQL injection protection via Prisma

## 🌟 Key Features Implemented

✅ **RESTful API** - Complete CRUD operations for all entities  
✅ **Database Design** - Proper one-to-many and many-to-many relationships  
✅ **WebSocket Implementation** - Real-time vote result broadcasting  
✅ **Authentication** - JWT-based user authentication  
✅ **Input Validation** - Comprehensive request validation  
✅ **Error Handling** - Global error handling with proper HTTP status codes  
✅ **Real-time Updates** - Live poll results via WebSocket subscriptions  
✅ **Database Seeding** - Sample data for testing  

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Built for Move37 Ventures Backend Developer Challenge** 🚀
