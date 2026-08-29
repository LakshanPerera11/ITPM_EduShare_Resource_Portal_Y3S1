# EduShare - Educational Resource Sharing Platform

A full-stack web application that enables students to upload, share, and trade educational resources (notes, slides, videos, PDFs, etc.) within their university community.

## Features

### For Students
- **Browse & Search**: Discover resources uploaded by peers
- **Upload Resources**: Share your notes, slides, and study materials
- **Download Tracking**: Track which resources are popular
- **Shopping Cart**: Collect resources for batch operations
- **User Profile**: Manage your uploaded resources and downloads
- **Dashboard**: View analytics and earnings from your uploads
- **Course-Based Organization**: Resources organized by course code and faculty

### For Admins
- **Course Management**: Create, update, and delete courses
- **Resource Moderation**: Manage all uploaded resources
- **User Management**: View and manage user accounts
- **Analytics**: Track platform usage and popular resources

## Project Structure

```
EduShare/
├── backend/                 # Express.js API server
│   ├── models/             # MongoDB schemas
│   ├── controllers/        # Route handlers
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth and error handling
│   ├── seeds/              # Database seed data
│   ├── server.js           # Express server entry point
│   └── package.json        # Backend dependencies
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React contexts
│   │   ├── contexts/      # Custom hooks and providers
│   │   ├── services/      # API integration
│   │   ├── utils/         # Helper functions
│   │   └── main.jsx       # React entry point
│   ├── vite.config.js     # Vite configuration
│   ├── tailwind.config.js # Tailwind CSS config
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js v5
- **Database**: MongoDB Atlas
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **File Handling**: path, fs (local file system)

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Context API

## Getting Started

### Prerequisites
- Node.js v16+ and npm
- MongoDB Atlas account (for cloud database)
- Git

### Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/edushare.git
cd EduShare
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your MongoDB URI and JWT Secret
nano .env

# Seed the database with test data
npm run seed

# Start the development server
npm run dev
```

The backend will run on `http://localhost:5000`

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Make sure VITE_API_URL points to your backend
# Default: http://127.0.0.1:5000/api

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## Default Test Accounts

After running `npm run seed`, you can log in with:

### Admin Account
- **Email**: admin@edushare.com
- **Password**: Admin@123

### Student Account
- **Email**: student@edushare.com
- **Password**: Student@123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (requires auth)

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (admin only)
- `PUT /api/courses/:id` - Update course (admin only)
- `DELETE /api/courses/:id` - Delete course (admin only)

### Resources
- `GET /api/resources` - List resources with filtering
- `GET /api/resources/:id` - Get resource details
- `POST /api/resources` - Upload new resource
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource
- `POST /api/resources/:id/download` - Track download

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Dashboard
- `GET /api/dashboard/overview` - Get dashboard overview data

## Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=EduShare
JWT_SECRET=your_jwt_secret_key
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

### Frontend (.env.local)
```env
VITE_API_URL=http://127.0.0.1:5000/api
VITE_ENV=development
```

## Development Workflow

### Running Both Servers Simultaneously

**Option 1: Separate Terminals**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Option 2: Concurrently (requires installation)**
```bash
# From root directory
npm run dev:all
```

### Building for Production

**Backend**
```bash
cd backend
npm start
```

**Frontend**
```bash
cd frontend
npm run build
```

## Key Features & Usage

### Upload a Resource
1. Log in as a student
2. Navigate to "Resources" → "Upload"
3. Fill in the resource details
4. Provide a file URL or download link
5. Select the course
6. Submit

### Download a Resource
1. Browse resources
2. Click on a resource card to view details
3. Click "Download" button
4. Download is tracked automatically

### Add to Cart
1. Browse resources
2. Click the cart icon on resource cards (when available)
3. View cart from sidebar
4. Proceed to checkout

### Admin Management
1. Log in as admin
2. Access "Admin Dashboard"
3. Manage courses and resources
4. View analytics and user statistics

## Database Models

### User
- Email (unique)
- Name
- Password (hashed)
- Role (student/admin)
- Faculty
- Academic Year
- Semester
- Student ID
- Timestamps

### Course
- Code (unique)
- Title
- Description
- Faculty
- Instructor
- Credits
- Total Earnings
- Timestamps

### Resource
- Title
- Type (PDF, Slides, Video, ZIP)
- Description
- Course (reference)
- Uploaded By (reference to User)
- File URL
- Download URL
- Downloads Count
- Timestamps

### Transaction (for future payments)
- User (reference)
- Resource (reference)
- Amount
- Status (pending/completed/failed)
- Payment Method
- Timestamps

## Error Handling

The application includes comprehensive error handling:
- JWT middleware for authentication
- Validation middleware for input checking
- Global error handler for consistent error responses
- Try-catch blocks in async operations

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Create a Pull Request

## Future Enhancements

- [ ] Payment integration (Stripe/PayPal)
- [ ] File upload to cloud storage (AWS S3)
- [ ] Advanced search and filtering
- [ ] User ratings and reviews
- [ ] Resource recommendations
- [ ] Real-time notifications
- [ ] Social features (follow users, comments)
- [ ] Email verification
- [ ] Rate limiting
- [ ] API documentation (Swagger)
- [ ] Unit and integration tests

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues or questions, please create an issue in the GitHub repository.

## Authors

- Lakshan Perera - Project Lead & Full Stack Developer

---

**Last Updated**: August 2026
**Version**: 1.0.0
