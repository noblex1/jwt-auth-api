# JWT Authentication REST API

A simple and secure Node.js REST API with JWT (JSON Web Token) authentication.

## Features

- ✅ User registration with password hashing (bcrypt)
- ✅ User login with JWT token generation
- ✅ Protected routes with JWT verification
- ✅ Clean, readable, and secure code
- ✅ File-based user storage (JSON)
- ✅ Token expiration (15 minutes)
- ✅ Input validation
- ✅ Proper error handling

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables (optional):
Edit `.env` file to set your JWT secret and other configurations.

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### 1. Register a New User

**POST** `/register`

Create a new user account.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "securePassword123"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully.",
  "user": {
    "id": "1234567890",
    "username": "john_doe",
    "createdAt": "2026-06-03T10:30:00.000Z"
  }
}
```

**Validation Rules:**
- Username must be at least 3 characters
- Password must be at least 6 characters
- Username must be unique

---

### 2. Login

**POST** `/login`

Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1234567890",
    "username": "john_doe"
  }
}
```

**Note:** Save the token for authenticated requests. Token expires in 15 minutes.

---

### 3. Get User Profile (Protected)

**GET** `/profile`

Get the authenticated user's profile information.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response (200 OK):**
```json
{
  "profile": {
    "id": "1234567890",
    "username": "john_doe",
    "createdAt": "2026-06-03T10:30:00.000Z"
  }
}
```

## Testing the API

### Using cURL

**Register a user:**
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","password":"securePass123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","password":"securePass123"}'
```

**Get profile (replace TOKEN with actual token):**
```bash
curl http://localhost:3000/profile \
  -H "Authorization: Bearer TOKEN"
```

### Using Postman or Thunder Client

1. **Register**: POST to `http://localhost:3000/register` with JSON body
2. **Login**: POST to `http://localhost:3000/login` with JSON body
3. **Profile**: GET to `http://localhost:3000/profile` with Authorization header: `Bearer <token>`

## Security Features

- **Password Hashing**: Uses bcrypt with 10 salt rounds
- **JWT Tokens**: Signed tokens with 15-minute expiration
- **Input Validation**: All endpoints validate input data
- **Error Handling**: Proper HTTP status codes and error messages
- **No Password Exposure**: Passwords never returned in responses
- **Token Verification**: Protected routes require valid JWT

## Project Structure

```
├── server.js           # Main Express application
├── config.js           # Configuration management
├── userStore.js        # User data storage layer
├── authMiddleware.js   # JWT authentication middleware
├── package.json        # Dependencies and scripts
├── .env                # Environment variables
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| JWT_SECRET | Secret key for JWT signing | (must set in production) |
| JWT_EXPIRES_IN | Token expiration time | 15m |

## Error Responses

All error responses follow this format:
```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (token expired)
- `404` - Not Found
- `409` - Conflict (username already exists)
- `500` - Internal Server Error

## Production Considerations

For production deployment:

1. **Use a Real Database**: Replace file-based storage with PostgreSQL, MongoDB, etc.
2. **Strong JWT Secret**: Use a long, random secret key
3. **HTTPS**: Always use HTTPS in production
4. **Rate Limiting**: Add rate limiting to prevent brute force attacks
5. **Environment Variables**: Store secrets in environment variables, not in code
6. **Logging**: Implement proper logging (Winston, Pino, etc.)
7. **Refresh Tokens**: Implement refresh token mechanism for better UX
8. **CORS**: Configure CORS if accessed from browser clients

## License

ISC
