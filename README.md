# Log Ingestor and Query System

A simple log ingestion and query system built with Node.js, Express, MongoDB, and React.

## Features

- **Log Ingestion**: HTTP API to ingest logs with validation
- **Log Query**: Search and filter logs with multiple criteria
- **User Authentication**: Login/signup with role-based access
- **User Management**: Admin can manage users (bonus feature)
- **Profile Management**: Users can update their profile and avatar

## Tech Stack

- **Backend**: Node.js + Express + MongoDB + JWT
- **Frontend**: React + Axios
- **Authentication**: JWT tokens with role-based permissions

## Prerequisites

- Node.js (v14+)
- MongoDB (running locally or remote)
- npm

## Environment Setup

Create a `.env` file in the `backend` directory with:

```
MONGODB_URI=mongodb://localhost:27017/logdb
JWT_SECRET=your_jwt_secret_here
PORT=8000
FRONTEND_URL=http://localhost:3000
```

### Optional: Google OAuth Setup

To enable Google login:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Client ID and Client Secret)
5. Add your backend URL to authorized redirect URIs: `http://localhost:8000/auth/google/callback`
6. Add to `.env`:

```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## Quick Start

1. **Install Dependencies**:
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

2. **Start MongoDB**:
   Make sure MongoDB is running on `mongodb://localhost:27017/logdb`

3. **Start the Application**:
   ```bash
   # Terminal 1: Backend
   cd backend
   npm start

   # Terminal 2: Frontend
   cd frontend
   npm start
   ```

4. **Access the App**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## Sample Users

- **Admin**: admin@example.com / admin123
- **Manager**: manager@example.com / manager123
- **Viewer**: user@example.com / user123

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/signup` - User registration
- `GET /auth/me` - Get current user info

### Logs
- `POST /logs` - Ingest a log entry
- `GET /logs` - Query logs with filters
- `DELETE /logs/:id` - Delete a log (admin only)

### User Management (Admin Only)
- `GET /auth/users` - List all users
- `PUT /auth/users/:id` - Update user role/status
- `DELETE /auth/users/:id` - Delete user

## Project Structure

```
backend/
├── controllers/     # API handlers
├── models/         # MongoDB schemas
├── routes/         # API routes
├── services/       # Business logic
├── middleware/     # Auth middleware
├── config/         # Database config
└── server.js       # Main server file

frontend/
├── src/
│   ├── components/ # React components
│   ├── services/   # API client functions
│   ├── auth/       # Authentication components
│   └── App.js      # Main React app
└── public/         # Static files
```
   ```
   Server will run on http://localhost:3000

3. **Start the frontend:**
   ```bash
   cd frontend
   PORT=3001 npm start  # On Windows: $env:PORT=3001; npm start
   ```
   Frontend will run on http://localhost:3001 (or next available port)

## API Endpoints

### POST /logs
Ingest a log entry.

**Request Body:**
```json
{
  "level": "error",
  "message": "Failed to connect to DB",
  "resourceId": "server-1234",
  "timestamp": "2023-09-15T08:00:00Z",
  "traceId": "abc-xyz-123",
  "spanId": "span-456",
  "commit": "5e5342f",
  "metadata": {
    "parentResourceId": "server-0987"
  }
}
```

**Response:**
```json
{
  "message": "Log ingested successfully"
}
```

### GET /logs
Query logs with filters.

**Query Parameters:**
- `level`: Log level (error, warn, info, debug)
- `message`: Full-text search term
- `resourceId`: Resource ID
- `timestampStart`: Start timestamp (ISO format)
- `timestampEnd`: End timestamp (ISO format)
- `traceId`: Trace ID
- `spanId`: Span ID
- `commit`: Commit hash
- `parentResourceId`: Parent resource ID
- `limit`: Number of results (default: 100)
- `offset`: Pagination offset (default: 0)

**Example:**
```
GET /logs?level=error&message=database&limit=50
```

## Database Schema

The Log model includes indexes on:
- level
- resourceId
- timestamp
- traceId
- spanId
- commit
- metadata.parentResourceId

Full-text search is enabled on the `message` field.

## Performance Considerations

- Non-blocking ingestion using `setImmediate`
- Proper MongoDB indexing for fast queries
- Pagination to handle large result sets
- Compression and security middleware

## Testing the System

You can test ingestion with curl:

```bash
curl -X POST http://localhost:3000/logs \
  -H "Content-Type: application/json" \
  -d '{
    "level": "error",
    "message": "Test log message",
    "resourceId": "test-server",
    "timestamp": "2023-09-15T08:00:00Z"
  }'
```

Then query logs at http://localhost:3001