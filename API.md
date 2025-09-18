# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Users

#### Create User
```http
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "token": "jwt-token-here"
}
```

#### Get Current User
```http
GET /api/users/me
Authorization: Bearer <token>
```

#### Get User by ID
```http
GET /api/users/:id
```

### Polls

#### Get All Polls
```http
GET /api/polls
GET /api/polls?published=true  # Only published polls
```

**Response:**
```json
{
  "polls": [
    {
      "id": "poll-id",
      "question": "What is your favorite programming language?",
      "isPublished": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "creator": {
        "id": "user-id",
        "name": "John Doe"
      },
      "options": [
        {
          "id": "option-id",
          "text": "JavaScript",
          "voteCount": 15
        }
      ]
    }
  ]
}
```

#### Get Poll by ID
```http
GET /api/polls/:id
```

#### Create Poll
```http
POST /api/polls
Authorization: Bearer <token>
Content-Type: application/json

{
  "question": "What is your favorite color?",
  "options": [
    { "text": "Red" },
    { "text": "Blue" },
    { "text": "Green" }
  ]
}
```

#### Update Poll (Publish/Unpublish)
```http
PATCH /api/polls/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "isPublished": true
}
```

### Votes

#### Submit Vote
```http
POST /api/votes
Authorization: Bearer <token>
Content-Type: application/json

{
  "pollOptionId": "option-id-here"
}
```

**Response:**
```json
{
  "message": "Vote submitted successfully",
  "vote": {
    "id": "vote-id",
    "pollOptionId": "option-id",
    "pollId": "poll-id"
  },
  "pollResults": [
    {
      "id": "option-1",
      "text": "JavaScript",
      "voteCount": 16
    }
  ]
}
```

#### Get Poll Results
```http
GET /api/votes/results/:pollId
```

**Response:**
```json
{
  "pollId": "poll-id",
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
  ]
}
```

## WebSocket API

### Connection
```
ws://localhost:3000?token=<jwt-token>
```

### Messages

#### Subscribe to Poll
```json
{
  "type": "subscribe",
  "pollId": "poll-id-here"
}
```

#### Unsubscribe from Poll
```json
{
  "type": "unsubscribe",
  "pollId": "poll-id-here"
}
```

### Real-time Updates

#### Poll Update (when vote is cast)
```json
{
  "type": "poll_update",
  "pollId": "poll-id-here",
  "results": [
    {
      "id": "option-1",
      "text": "JavaScript",
      "voteCount": 16
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### Initial Poll Results (on subscription)
```json
{
  "type": "poll_results",
  "pollId": "poll-id-here",
  "results": [
    {
      "id": "option-1",
      "text": "JavaScript",
      "voteCount": 15
    }
  ]
}
```

## Error Responses

All error responses follow this format:
```json
{
  "error": "Error message",
  "details": "Additional error details (optional)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## Rate Limiting
Currently no rate limiting is implemented, but it's recommended for production use.

## CORS
CORS is enabled for all origins in development. Configure appropriately for production.
