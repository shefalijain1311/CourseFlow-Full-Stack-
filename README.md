# Course Enrollment Flow

A full-stack MERN application that allows students to browse courses, enroll in them, and manage their learning journey through a personal dashboard.

## 🚀 Features

### Course Catalog
- Browse available courses with detailed information
- View course title, instructor, duration, description, and difficulty level
- Category-based course organization
- Responsive course cards with hover effects

### Course Enrollment
- One-click enrollment with confirmation
- Duplicate enrollment prevention
- Real-time enrollment status updates
- Toast notifications for user feedback

### Student Dashboard
- Personal learning dashboard with enrolled courses
- Progress tracking for each course
- Enrollment statistics (total, in-progress, completed)
- Course management with "Continue Learning" functionality

### Authentication System
- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- Protected routes and API endpoints

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **React Toastify** - Toast notifications
- **Heroicons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/) (local installation or MongoDB Atlas)
- [Git](https://git-scm.com/)

## 🚀 Installation & Setup

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd course-enrollment-flow
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`

Create a \`.env\` file in the backend directory:
\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/course_enrollment
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
FRONTEND_URL=http://localhost:3000
\`\`\`

### 3. Frontend Setup
\`\`\`bash
cd ../frontend
npm install
\`\`\`

Create a \`.env\` file in the frontend directory (optional):
\`\`\`env
REACT_APP_API_URL=http://localhost:5000/api
\`\`\`

## 🗄️ Database Setup

### Option 1: Local MongoDB
1. Start MongoDB service on your machine
2. The application will automatically connect to \`mongodb://localhost:27017/course_enrollment\`

### Option 2: MongoDB Atlas (Cloud)
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update \`MONGODB_URI\` in your \`.env\` file:
   \`\`\`env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/course_enrollment
   \`\`\`

### Seed Database with Sample Data
\`\`\`bash
cd backend
node seedDatabase.js
\`\`\`

This will populate your database with sample courses including:
- Intro to AI
- Web Development Bootcamp
- Data Science Fundamentals
- Digital Marketing Strategy
- Advanced React Development
- Python for Beginners

## 🏃‍♂️ Running the Application

### Start Backend Server
\`\`\`bash
cd backend
npm start
# or for development with auto-restart
npm run dev
\`\`\`
Server will run on http://localhost:5000

### Start Frontend Application
\`\`\`bash
cd frontend
npm start
\`\`\`
Application will run on http://localhost:3000

## 📚 API Endpoints

### Authentication
- \`POST /api/auth/register\` - Register new user
- \`POST /api/auth/login\` - User login
- \`GET /api/auth/me\` - Get current user profile

### Courses
- \`GET /api/courses\` - Get all available courses
- \`GET /api/courses/:id\` - Get specific course
- \`POST /api/courses\` - Create new course (admin)

### Enrollments
- \`POST /api/enrollments\` - Enroll in a course
- \`GET /api/enrollments/my-courses/:userId\` - Get user's enrolled courses
- \`GET /api/enrollments/check/:userId/:courseId\` - Check enrollment status

### Health Check
- \`GET /api/health\` - API health status

## 🎯 Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Courses**: Navigate to the course catalog to view available courses
3. **Enroll**: Click "Enroll" on any course card to enroll
4. **Dashboard**: View your enrolled courses and progress on the dashboard
5. **Continue Learning**: Access your courses from the dashboard

### Demo Credentials
For testing purposes, you can create an account or use these demo credentials:
- Email: \`demo@example.com\`
- Password: \`password123\`

## 🔧 Development

### Project Structure
\`\`\`
course-enrollment-flow/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # Express routes
│   ├── server.js        # Main server file
│   ├── seedDatabase.js  # Database seeding script
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # React context providers
│   │   ├── App.js       # Main App component
│   │   └── index.js     # Entry point
│   └── package.json
└── README.md
\`\`\`

### Environment Variables

#### Backend (.env)
- \`NODE_ENV\` - Environment (development/production)
- \`PORT\` - Server port (default: 5000)
- \`MONGODB_URI\` - MongoDB connection string
- \`JWT_SECRET\` - Secret key for JWT tokens
- \`FRONTEND_URL\` - Frontend URL for CORS

#### Frontend (.env)
- \`REACT_APP_API_URL\` - Backend API URL

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)
1. Set environment variables on your hosting platform
2. Ensure MongoDB Atlas is configured for production
3. Deploy the backend folder

### Frontend Deployment (Vercel/Netlify)
1. Build the frontend: \`npm run build\`
2. Deploy the build folder
3. Set environment variables for production API URL

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Helmet.js for security headers
- Rate limiting for API endpoints
- CORS configuration
- Input validation and sanitization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally or MongoDB Atlas is configured
   - Check connection string in \`.env\` file

2. **CORS Issues**
   - Verify frontend URL in backend CORS configuration
   - Check API URL in frontend

3. **Port Already in Use**
   - Change port in \`.env\` file
   - Kill process using the port: \`kill -9 $(lsof -ti:5000)\`

4. **JWT Token Issues**
   - Ensure JWT_SECRET is set in backend \`.env\`
   - Check token expiration settings

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed description

---

**Happy Learning! 🎓**