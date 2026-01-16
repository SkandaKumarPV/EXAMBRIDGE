# ExamBridge - Accessible Online Examination Platform

## 📖 Overview

ExamBridge is a comprehensive, WCAG 2.1 AA compliant online examination platform designed for educational institutions. It provides advanced accessibility features for students with disabilities, secure exam administration with lockdown mode, and professional management tools for teachers and administrators. Built with React, TypeScript, and Node.js, featuring a modern UI with real-time updates and comprehensive analytics.

---

## ✨ Key Features

### 🎓 For Students
- **Smart Dashboard**: 
  - View assigned quizzes from enrolled courses
  - See completion status (Not Started, In Progress, Completed)
  - Track quiz attempts and scores
  - Auto-refresh on page visibility
  - Course and college information display
- **Demo Quizzes**: 2 practice quizzes available to all students (no enrollment required)
- **Accessible Quiz Taking**: 10+ accessibility features for various disabilities
- **Real-Time Results**: View scores, breakdown, and performance immediately after submission
- **Retake System**: 
  - Multiple attempts allowed (teacher configurable)
  - View attempt history with scores
  - Track improvement over time
- **Certificate Generation**: Download PDF certificates for passed exams
- **Accessibility Profile**: Comprehensive settings for personalized experience
- **Exam Security Notice**: Clear warnings about lockdown mode and requirements

### 👨‍🏫 For Teachers
- **Quiz Creation**: Create quizzes with multiple-choice questions
- **Course Assignment**: Assign quizzes to specific courses
- **Exam Management**: Professional dashboard to monitor student attempts
- **Results Analysis**: View detailed statistics (avg score, pass rate, time spent)
- **Student Review**: Question-by-question review of student answers
- **Export Results**: Download results as CSV (basic or detailed)
- **Quiz Settings**: Configure start/end dates, max attempts, permissions

### 👨‍💼 For Admins
- **Comprehensive User Management**: 
  - Create, edit, delete users with role-based access
  - Assign multiple courses to students/teachers
  - Bulk operations support
- **Disability Verification System**:
  - Review student accessibility requests
  - Grant "verified" status based on documentation
  - Enable specific accessibility features per student
  - 10 granular features to control (TTS, STT, extra time, etc.)
  - Feature descriptions for informed decision-making
- **System Management**: 
  - Manage colleges with codes and addresses
  - Create and assign courses
  - Course-teacher-student relationships
- **Analytics Dashboard**: 
  - System-wide statistics
  - User activity monitoring
  - Quiz completion rates
  - Accessibility feature usage
- **Audit System**: 
  - Monitor accessibility compliance
  - Security violation tracking
  - User action logs
  - Data integrity checks

### ♿ Accessibility Features (WCAG 2.1 AA Compliant)

**Admin-Controlled Features** (Only for verified students):

1. **Core Accessibility Features**
   - **Text-to-Speech (TTS)**: AI-powered voice reading of questions and options
   - **Speech-to-Text (STT)**: Voice input for typing answers
   - **Extra Time (50%)**: Automatic time extension for verified students
   - **Keyboard Navigation**: Full keyboard-only operation with visible focus indicators

2. **Visual Enhancements**
   - **Dyslexic Font**: OpenDyslexic typeface for improved readability
   - **High Contrast Mode**: Enhanced text visibility with WCAG-compliant contrast ratios
   - **Dark Mode**: Reduced eye strain with dark theme support
   - **Line Focus Mode**: Highlight and track current reading line
   - **Screen Magnifier**: Built-in zoom functionality (up to 200%)
   - **Font Size Control**: Adjustable from 100% to 200%
   - **Line Height Adjustment**: Customizable spacing for better readability
   - **Word Spacing Control**: Adjust letter and word spacing

3. **Color Vision Deficiency Support**
   - **Protanopia Mode**: Red-blind friendly palette
   - **Deuteranopia Mode**: Green-blind friendly palette  
   - **Tritanopia Mode**: Blue-blind friendly palette
   - **Monochrome Mode**: Complete grayscale for achromatopsia
   - **Custom Color Palettes**: Multiple high-contrast themes

4. **Disability-Specific Support**
   - **Dyslexia**: Font, TTS, increased spacing, extra time
   - **Low Vision**: High contrast, magnification, screen reader support
   - **Hearing Impairment**: Visual captions, text alternatives
   - **Motor Disability**: Keyboard navigation, voice input, larger click targets
   - **ADHD**: Focus mode, distraction-free interface, time extensions

**Verification Process:**
- Students request accessibility features in their profile
- Admin reviews disability documentation
- Admin grants "verified" status and enables specific features
- Features automatically activate in all exams

### 🔒 Security Features
- **JWT Authentication**: Secure token-based authentication with 7-day expiration
- **Role-Based Access Control**: Granular permissions for Admin, Teacher, Student
- **Exam Lockdown Mode**: 
  - Forced fullscreen during exams
  - Tab/window switch detection
  - Copy/paste prevention
  - Right-click disabled
  - Print screen blocking
- **Security Violation Tracking**: 
  - Real-time monitoring of suspicious activities
  - Automatic exam submission after 3 violations
  - Detailed violation logs for teachers
- **Session Management**: Automatic logout on inactivity
- **Password Security**: Bcrypt hashing with salt
- **CORS Protection**: Configured cross-origin policies
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization and validation

---

## 🚀 How to Run the Application

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** (v8 or higher) or **bun** package manager
- **Windows OS** (optimized, but works on Mac/Linux)
- **Modern Browser** (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)

### Quick Start (Recommended)

**Option 1: Using Batch Scripts (Windows)**
```bash
# Start everything with one command
start-app.bat
```

**Option 2: Using npm concurrently**
```bash
# Install dependencies (first time only)
npm install
cd server && npm install && cd ..

# Run both frontend and backend together
npm run dev:all
```

The application will start:
- **Frontend**: http://localhost:8080
- **Backend**: http://localhost:3001
- **Database**: server/data/exambridge.db (auto-created)

### Installation Steps

#### 1. Clone or Navigate to Project Directory
```bash
cd C:\Users\kumar\Documents\FINAL_EXAMBRIDGE_PROJECT\FINAL_EXAMBRIDGE_PROJECT\Final_1
```

#### 2. Install Dependencies

**Install All at Once:**
```bash
npm install
cd server
npm install
cd ..
```

#### 3. Start the Application

**Method 1: One Command (using concurrently)**
```bash
npm run dev:all
```

**Method 2: Separate Terminals**

Terminal 1 (Backend):
```bash
cd server
npm run dev
# or
node server.js
```

Terminal 2 (Frontend):
```bash
npm run dev
```

**Method 3: Batch Script (Windows)**
```bash
.\start-app.bat
```

#### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:8080
```

Default admin credentials:
```
Email: admin@exambridge.com
Password: admin123
```

#### 5. Setup Admin Account (First Time)

If admin account doesn't exist, run:
```bash
cd server
node create-admin.js
```

---

## 🧪 How to Test Features

### Initial Setup

#### Default Admin Account
```
Email: admin@exambridge.com
Password: admin123
```

#### Demo Quizzes
Two demo quizzes are automatically available to all students:
- Demo: Web Accessibility Basics (5 questions)
- Demo: Keyboard Navigation & Screen Readers (6 questions)

### Testing Workflow

#### 1. **Admin Functions**

**Login as Admin:**
1. Navigate to `/auth`
2. Use admin credentials above
3. You'll be redirected to Admin Dashboard

**Create System Resources:**
1. **Create a College:**
   - Go to "Colleges" tab
   - Click "Add College"
   - Fill: Name, Code, Address
   - Click "Add"

2. **Create a Course:**
   - Go to "Courses" tab
   - Click "Add Course"
   - Fill: Name, Code, Description
   - Select College
   - Click "Add"

3. **Create a Teacher:**
   - Go to "Teachers" tab
   - Click "Add Teacher"
   - Fill: Name, Email, Password
   - Assign to courses (optional)
   - Click "Add"

4. **Create a Student:**
   - Go to "Students" tab
   - Click "Add Student"
   - Fill: Name, Email, Password
   - Select Disability Type (optional)
   - Assign to courses
   - Click "Add"

#### 2. **Teacher Functions**

**Login as Teacher:**
```
Use the credentials you created in admin panel
```

**Create a Quiz:**
1. Navigate to Teacher Dashboard
2. Click "Create New Quiz"
3. Fill in:
   - Quiz Title
   - Description
   - Select Course (required)
   - Duration (minutes)
4. Add Questions:
   - Enter question text
   - Add 4 answer options
   - Select correct answer from dropdown
5. Click "Save Quiz"

**Manage Quiz Results:**
1. Go to Teacher Dashboard
2. Click "Manage" on any quiz
3. View:
   - Statistics (attempts, avg score, pass rate)
   - Student attempts table
4. Click "View" on student attempt to see detailed answers
5. Export results:
   - Click "Export CSV" for basic results
   - Click "Export Detailed Report" for question-by-question data

**Configure Quiz Settings:**
1. In Quiz Management page
2. Click Settings (⚙️) icon
3. Configure:
   - Start/End dates
   - Max attempts (1-10)
   - Show results toggle
   - Shuffle questions toggle
   - Allow review toggle
4. Click "Save Settings"

#### 3. **Student Functions**

**Login as Student:**
```
Use the credentials you created in admin panel
```

**View Available Quizzes:**
1. Navigate to Student Dashboard
2. See:
   - Demo quizzes (always available)
   - Quizzes from enrolled courses
3. View quiz status:
   - Not Started (blue)
   - In Progress (yellow)
   - Completed (green with score)

**Take a Quiz:**
1. Click on any quiz card
2. Read security notice
3. Click "Start Secure Exam"
4. Allow fullscreen mode
5. Answer questions:
   - Use navigation buttons (Previous/Next)
   - Mark for review (flag icon)
   - Use accessibility features if enabled
6. Click "Submit Exam"
7. View results immediately (if teacher allows)

**Use Accessibility Features:**
1. Go to Profile page
2. Enable features:
   - Text-to-Speech
   - Dyslexia Mode
   - High Contrast
   - Color Blind Modes
3. Features activate immediately in exams

**View Results:**
1. After completing quiz, view Results page
2. See:
   - Final score and percentage
   - Correct vs incorrect breakdown
   - Time taken
   - Certificate of completion (if passed)
3. Download PDF certificate

#### 4. **Testing Accessibility Features**

**Test Dyslexia Support:**
1. Create/login as student
2. Set disability type to "Dyslexia"
3. Take any quiz
4. Observe:
   - OpenDyslexic font applied
   - Larger text size
   - Text-to-speech available (speaker icons)
   - Extended time limit

**Test Color Blind Modes:**
1. Use accessibility toolbar (bottom right)
2. Select color blind mode:
   - Protanopia (red-blind)
   - Deuteranopia (green-blind)
   - Tritanopia (blue-blind)
   - Achromatopsia (no color)
3. Notice unique patterns on quiz options
4. Patterns help distinguish choices without relying on color

**Test Keyboard Navigation:**
1. Use Tab key to navigate between elements
2. Press Enter to select/activate
3. Use arrow keys in radio groups
4. All features accessible without mouse

**Test Screen Reader:**
1. Enable NVDA or JAWS (Windows)
2. Navigate through quiz
3. All text alternatives provided
4. ARIA labels on interactive elements

#### 5. **Testing Exam Security**

**Test Lockdown Mode:**
1. Start an exam as student
2. Try to:
   - Exit fullscreen → Warning shown
   - Switch tabs/windows → Violation logged
   - Open developer tools → Detected
   - Click outside window → Warning
3. After 3 violations:
   - Exam auto-submits
   - Results show violations
   - Teacher can see violation count

**Test Time Limits:**
1. Create quiz with short duration (e.g., 2 minutes)
2. Start as student
3. Timer shows countdown
4. When time expires:
   - Exam auto-submits
   - Answers saved up to that point

---

## 📂 Project Structure

```
Final_1/
├── src/                        # Frontend source code
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # Shadcn UI components
│   │   ├── Header.tsx        # App header with navigation
│   │   ├── AccessibilityToolbar.tsx
│   │   ├── ExamTimer.tsx
│   │   └── ...
│   ├── contexts/             # React contexts
│   │   ├── AccessibilityContext.tsx
│   │   └── ExamLockdownContext.tsx
│   ├── pages/                # Page components
│   │   ├── Home.tsx
│   │   ├── Auth.tsx
│   │   ├── Audit.tsx
│   │   ├── admin/
│   │   │   └── Dashboard.tsx
│   │   ├── teacher/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── CreateQuiz.tsx
│   │   │   ├── QuizManagement.tsx
│   │   │   ├── AttemptDetail.tsx
│   │   │   └── AccessibilityPreview.tsx
│   │   └── student/
│   │       ├── Dashboard.tsx
│   │       ├── Exam.tsx
│   │       ├── Results.tsx
│   │       └── Profile.tsx
│   ├── services/             # API services
│   │   └── api.ts
│   ├── utils/                # Utility functions
│   ├── lib/                  # Helper libraries
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
│
├── server/                   # Backend server
│   ├── routes/              # API routes
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── quizRoutes.js
│   │   └── ...
│   ├── middleware/          # Express middleware
│   │   ├── authMiddleware.js
│   │   └── logger.js
│   ├── models/              # Database models
│   ├── utils/               # Utility functions
│   │   └── dataUtils.js
│   ├── data/                # Data storage
│   │   └── exambridge.db    # SQLite database
│   ├── database.js          # Database setup
│   ├── server.js            # Server entry point
│   └── seed-demo-quizzes.js # Demo data seeder
│
├── public/                  # Static assets
├── package.json            # Frontend dependencies
└── README.md              # This file
```

---

## 🗄️ Database Structure

### SQLite Database (server/data/exambridge.db)

**Tables:**
1. **users**
   - id, name, email, password (bcrypt hashed)
   - role (admin/teacher/student)
   - college_id, disability_type, verification_status
   - accessibility_features (JSON), certificate_url
   - created_at

2. **colleges**
   - id, name, code, address
   - created_at

3. **courses**
   - id, college_id, name, code, description
   - created_at

4. **user_courses**
   - id, user_id, course_id, role (student/teacher)
   - enrolled_at

5. **quizzes**
   - id, teacher_id, course_id (NULL for demo quizzes)
   - title, description, time_limit
   - questions (JSON array)
   - settings (JSON: dates, attempts, permissions)
   - created_at, updated_at

6. **quiz_questions**
   - id, quiz_id, question_text, question_type
   - options (JSON), correct_answer
   - points, order_index

7. **quiz_attempts**
   - id, quiz_id, user_id
   - answers (JSON), score
   - time_taken, security_violations
   - created_at, submitted_at

8. **analytics**
   - id, event_type, user_id
   - data (JSON), timestamp

**Key Features:**
- Auto-incrementing IDs with custom prefixes (user_, quiz_, attempt_)
- JSON columns for flexible data storage
- Timestamps for audit trails
- Foreign key relationships
- Indexes on frequently queried columns

---

## 🔧 Configuration

### Environment Variables
Located in `server/.env` (optional):
```env
PORT=3001
JWT_SECRET=your_secret_key_here_change_in_production
NODE_ENV=development
```

### Server Configuration
- **Port**: 3001 (auto-detected and stored in `server/port.txt`)
- **Database**: SQLite at `server/data/exambridge.db`
- **JWT Expiration**: 7 days
- **CORS**: Enabled for localhost:8080

### Frontend Configuration (vite.config.ts)
```typescript
server: {
  port: 8080,
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
}
```

### Accessibility Settings
Default features for verified students:
- TTS: Enabled
- Extra Time: 50%
- Font Size: 100-200%
- Keyboard Navigation: Always enabled

### Batch Scripts (Windows)
- **start-app.bat**: Start frontend and backend
- **restart-server.bat**: Restart backend only
- **setup-admin.bat**: Create admin account

---

## 🎨 UI Components & Technology Stack

### Frontend Stack
- **React 18.3** - Modern React with hooks and concurrent features
- **TypeScript 5.5** - Type-safe development
- **Vite 5.4** - Lightning-fast build tool and dev server
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Shadcn/ui** - Beautiful, accessible component library
- **Framer Motion** - Smooth animations and transitions
- **Lucide Icons** - Modern icon library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client for API requests
- **Sonner** - Toast notifications

### Backend Stack
- **Node.js 16+** - JavaScript runtime
- **Express.js 4.19** - Web application framework
- **SQLite (better-sqlite3)** - Embedded SQL database
- **JWT (jsonwebtoken)** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Nodemon** - Auto-restart during development
- **Concurrently** - Run multiple commands

### Key UI Components
- **AccessibilityToolbar.tsx** - Bottom-right toolbar with all accessibility controls
- **ExamTimer.tsx** - Real-time countdown with auto-submit
- **ExamSecurityNotice.tsx** - Warning dialog before starting exams
- **Header.tsx** - Navigation with role-based menu items
- **PageTransition.tsx** - Smooth page transitions
- **Quiz.tsx** - Main quiz component (legacy, being phased out)
- **Loading Spinner** - Consistent loading states
- **Badge** - Status indicators (Not Started, In Progress, Completed)
- **Card, Dialog, Table, Form** - Shadcn UI components

### Styling Features
- Responsive design (mobile-first)
- Dark mode support with theme toggle
- High contrast mode
- Custom color palettes for color blindness
- Smooth transitions and animations
- Consistent spacing and typography
- WCAG 2.1 AA compliant colors

---

## 🔐 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user (returns JWT token)
- `POST /login` - Login user (returns JWT token + user profile)
- `GET /me` - Get current user profile
- `GET /my-courses` - Get student's enrolled courses
- `GET /my-college` - Get student's college information

### Admin Routes (`/api/admin`)
- `GET /stats` - System-wide statistics
- `GET /colleges` - List all colleges
- `POST /colleges` - Create college
- `PUT /colleges/:id` - Update college
- `DELETE /colleges/:id` - Delete college
- `GET /courses` - List all courses
- `POST /courses` - Create course
- `PUT /courses/:id` - Update course
- `DELETE /courses/:id` - Delete course
- `GET /users` - List all users (with filters)
- `POST /users` - Create user
- `PUT /users/:id` - Update user (including verification)
- `DELETE /users/:id` - Delete user
- `POST /users/:userId/courses/:courseId` - Enroll user in course
- `DELETE /users/:userId/courses/:courseId` - Remove enrollment

### Quiz Routes (`/api/quizzes`)
- `GET /` - Get all quizzes (filtered by role and enrollment)
- `POST /` - Create quiz (teacher only)
- `GET /my/attempts` - Get student's quiz attempts
- `GET /:id` - Get quiz details (with access control)
- `POST /:id/submit` - Submit quiz attempt
- `GET /:id/attempts` - Get all attempts for quiz (teacher)
- `GET /attempt/:attemptId` - Get specific attempt details
- `PUT /:id/settings` - Update quiz settings (teacher)
- `GET /course/:courseId` - Get quizzes for specific course

### Analytics Routes (`/api/analytics`)
- `POST /track-visit` - Log page visit
- `GET /dashboard` - Get analytics dashboard data

### Feature Routes (`/api/features`)
- `GET /` - Get available accessibility features
- `POST /request` - Request accessibility features (student)
- `PUT /verify/:userId` - Verify and grant features (admin)

---

## 🧪 Testing Scenarios

### Scenario 1: Complete Student Journey
1. Admin creates college, course, teacher, student
2. Teacher creates quiz for course
3. Admin enrolls student in course
4. Student logs in, sees quiz
5. Student takes quiz, submits
6. Student views results
7. Teacher reviews student performance

### Scenario 2: Accessibility Testing
1. Create student with dyslexia
2. Student takes demo quiz
3. Verify OpenDyslexic font active
4. Test text-to-speech on questions
5. Verify extended time
6. Complete quiz successfully

### Scenario 3: Security Testing
1. Student starts exam (lockdown mode)
2. Try to exit fullscreen → Warning
3. Switch to another tab → Violation
4. Return to exam → Continue
5. Repeat 3 times → Auto-submit
6. Teacher sees violation count

### Scenario 4: Teacher Workflow
1. Create quiz with 5 questions
2. Assign to course
3. Set quiz settings (dates, attempts)
4. 3 students take quiz
5. View statistics dashboard
6. Review individual attempts
7. Export results to CSV
8. Share with institution

---

## 📊 Feature Checklist

### ✅ Implemented Features (December 2025 Update)

**Core Functionality:**
- [x] User authentication with JWT (7-day expiration)
- [x] Role-based access control (Admin/Teacher/Student)
- [x] SQLite database with auto-migration
- [x] RESTful API with Express.js
- [x] React 18 with TypeScript frontend
- [x] Vite build system for fast development

**Admin Features:**
- [x] Complete user management (CRUD operations)
- [x] College and course administration
- [x] Student-course enrollment system
- [x] Teacher-course assignment
- [x] **Disability verification system with granular feature control**
- [x] **10 individual accessibility features to enable/disable**
- [x] **Feature descriptions for informed decisions**
- [x] Analytics dashboard with system stats
- [x] User activity monitoring

**Teacher Features:**
- [x] Quiz creation with multiple-choice questions
- [x] Course-based quiz assignment
- [x] Student attempt tracking
- [x] Detailed performance analytics
- [x] Question-by-question answer review
- [x] CSV export (basic and detailed reports)
- [x] Quiz settings (dates, attempts, permissions)
- [x] Pass/fail grade visualization

**Student Features:**
- [x] **Dashboard with completion tracking (unique quizzes, not total attempts)**
- [x] **Auto-refresh on tab visibility**
- [x] **Course and college information display**
- [x] Demo quizzes (no enrollment required)
- [x] Course-enrolled quizzes
- [x] **Multiple attempts with attempt count display**
- [x] Real-time quiz taking with timer
- [x] Instant results with detailed breakdown
- [x] Certificate generation for passed exams
- [x] Profile management with accessibility preferences

**Accessibility Features:**
- [x] **Admin-controlled verification system**
- [x] **Text-to-Speech (TTS) with AI voices**
- [x] **Speech-to-Text (STT) for voice input**
- [x] **50% Extra time for verified students**
- [x] **Dyslexic font (OpenDyslexic)**
- [x] **High contrast mode**
- [x] **Dark mode support**
- [x] **Line focus mode**
- [x] **Screen magnifier (up to 200%)**
- [x] **Keyboard-only navigation**
- [x] **4 color blind modes (Protanopia, Deuteranopia, Tritanopia, Monochrome)**
- [x] Custom color palettes
- [x] Font size adjustment (100-200%)
- [x] Line height and word spacing controls
- [x] Screen reader compatibility (ARIA labels)

**Security Features:**
- [x] Exam lockdown mode with fullscreen enforcement
- [x] Tab/window switch detection
- [x] Security violation tracking and logging
- [x] Automatic submission after 3 violations
- [x] Copy/paste prevention
- [x] Right-click disabled during exams
- [x] Browser activity monitoring
- [x] Session timeout management

**UI/UX Improvements:**
- [x] Responsive design (mobile, tablet, desktop)
- [x] Toast notifications for user feedback
- [x] Loading states and error handling
- [x] Smooth page transitions
- [x] Modern card-based layouts
- [x] Accessibility toolbar (bottom-right)
- [x] Badge system for quiz status
- [x] Progress indicators
- [x] Back navigation throughout app

**Bug Fixes & Optimizations:**
- [x] **Fixed quiz completion count (unique quizzes vs total attempts)**
- [x] **Fixed attempt data not showing in dashboard**
- [x] **Fixed route order issue (/my/attempts before /:id)**
- [x] **Standardized time extension to 50%**
- [x] **Fixed TTS/STT buttons only for verified students**
- [x] **Fixed API endpoint consistency**
- [x] **Added student-accessible endpoints for course/college data**
- [x] **Fixed timestamp mapping (submitted_at vs created_at)**
- [x] **Added filtering for deleted quiz attempts**
- [x] Demo quiz submission without enrollment check

---

## 🐛 Troubleshooting

### Server Won't Start
```bash
# Windows: Kill existing Node processes
taskkill /F /IM node.exe

# Mac/Linux: Find and kill node process
lsof -ti:3001 | xargs kill -9

# Restart server
cd server
node server.js
```

### Port Already in Use
```bash
# Check what's using port 3001
netstat -ano | findstr :3001

# Kill specific process (Windows)
taskkill /F /PID <process_id>

# Or change port in server/server.js
```

### Database Errors
```bash
# Backup old database
mv server/data/exambridge.db server/data/exambridge.db.backup

# Delete and recreate (fresh start)
rm server/data/exambridge.db

# Restart server (auto-creates new database)
cd server && node server.js
```

### Frontend Not Loading
```bash
# Clear cache and node_modules
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Clear Vite cache
rm -rf node_modules/.vite

# Restart dev server
npm run dev
```

### Demo Quizzes Not Showing
```bash
# Re-seed demo quizzes
cd server
node seed-demo-quizzes.js
```

### Accessibility Features Not Working
1. **Check verification status**: Admin must set student to "verified"
2. **Check feature toggles**: Admin must enable specific features
3. **Clear browser cache**: Ctrl+Shift+Delete
4. **Check console**: F12 → Console tab for errors
5. **Verify token**: Logout and login again

### Quiz Not Showing in Student Dashboard
1. **Check enrollment**: Student must be enrolled in course
2. **Check course assignment**: Quiz must be assigned to a course
3. **Demo quizzes**: Should work without enrollment (courseId = null)
4. **Refresh data**: Click Dashboard link to reload

### Completed Count Wrong
- Fixed in latest version
- Shows unique quizzes completed (not total attempts)
- Each quiz card shows individual attempt count

### Build Errors
```bash
# TypeScript errors
npm run type-check

# ESLint errors
npm run lint

# Fix auto-fixable issues
npm run lint:fix
```

### Authentication Issues
```bash
# Check JWT token in browser console
localStorage.getItem('token')

# Clear token and re-login
localStorage.clear()

# Check server logs for auth errors
cd server && npm run dev
```

---

## 📧 Default Credentials

### Admin Account
```
Email: admin@exambridge.com
Password: admin123
```

### Test Accounts
Create via Admin Dashboard after initial login.

---

## 🚀 Deployment Notes

### Production Build
```bash
# Frontend
npm run build

# Output: dist/
```

### Database
- Use PostgreSQL or MySQL for production
- Migrate from SQLite using schema conversion

### Environment
- Set `NODE_ENV=production`
- Use strong JWT secret
- Enable HTTPS
- Configure CORS properly

---

## 📝 License

This project is created for educational purposes.

---

## 🤝 Support

For issues or questions:
1. Check this README
2. Verify all prerequisites installed
3. Ensure both frontend and backend running
4. Check browser console for errors (F12)

---

## 🎯 Quick Start Summary

### 🚀 Super Quick Start (3 Commands)
```bash
# 1. Install everything
npm install && cd server && npm install && cd ..

# 2. Start both frontend and backend
npm run dev:all

# 3. Open browser → http://localhost:8080
# Login: admin@exambridge.com / admin123
```

### 📝 First Time Setup Workflow
1. **Login as Admin** → admin@exambridge.com / admin123
2. **Create College** → Admin Dashboard → Colleges Tab → Add College
3. **Create Course** → Courses Tab → Add Course → Select College
4. **Create Teacher** → Teachers Tab → Add Teacher → Assign Course
5. **Create Student** → Students Tab → Add Student → Assign Course
6. **Login as Teacher** → Create Quiz → Assign to Course
7. **Login as Student** → Take Quiz → View Results
8. **Back to Admin** → Verify Student → Enable Accessibility Features

### 🎓 Testing Accessibility Features
1. **Create Student** with disability type (e.g., Dyslexia)
2. **Admin Verifies** student and enables features:
   - Text-to-Speech ✓
   - Extra Time (50%) ✓
   - Dyslexic Font ✓
3. **Student Takes Quiz** → Features automatically active
4. **Observe** TTS buttons, extended timer, special fonts

### 🔐 Security Testing
1. **Start Quiz** → Fullscreen enforced
2. **Try to Exit** → Warning appears
3. **Switch Tabs** → Violation logged
4. **3 Violations** → Auto-submit
5. **Teacher Views** → Sees violation count in results

### 📊 Complete Feature Test
1. ✅ Admin creates system (college, courses, users)
2. ✅ Teacher creates and assigns quiz
3. ✅ Student takes quiz with accessibility features
4. ✅ Results show immediately with certificate
5. ✅ Student retakes quiz (attempt count increases)
6. ✅ Teacher reviews all attempts and exports CSV
7. ✅ Admin monitors system analytics and compliance

---

## 🎉 What's New in Latest Update (December 2025)

### 🔧 Bug Fixes
- ✅ Fixed completion count showing total attempts instead of unique quizzes
- ✅ Fixed quiz attempts not appearing in student dashboard
- ✅ Fixed route order issue causing 404 on /my/attempts
- ✅ Standardized time extension to 50% across all components
- ✅ Fixed TTS/STT buttons showing for non-verified students
- ✅ Added student-accessible endpoints for course/college data
- ✅ Fixed timestamp mapping in attempt data

### ✨ New Features
- ✅ **Enhanced Admin Portal**: Granular control over 10 accessibility features
- ✅ **Feature Descriptions**: Admins see what each feature does before enabling
- ✅ **Dashboard Auto-Refresh**: Reloads data when student returns to tab
- ✅ **Unique Quiz Counting**: Completion count now reflects unique quizzes, not attempts
- ✅ **Attempt History**: Each quiz shows total attempts taken
- ✅ **Improved Logging**: Detailed server-side logging for debugging

### 🎨 UI Improvements
- ✅ Organized accessibility features into Core and Visual categories
- ✅ Added descriptive text for each accessibility option
- ✅ Better visual hierarchy in admin user management
- ✅ Improved quiz status badges and counters
- ✅ Enhanced error handling and user feedback

---

## 📧 Default Credentials & Test Accounts

### 🔐 System Admin
```
Email: admin@exambridge.com
Password: admin123
Role: Admin
Access: Full system control
```

### 👨‍🏫 Test Teacher Account
Create via Admin Dashboard:
```
Name: Test Teacher
Email: teacher@test.com
Password: (your choice)
Role: Teacher
Courses: (assign after creation)
```

### 🎓 Test Student Account
Create via Admin Dashboard:
```
Name: Test Student
Email: student@test.com
Password: (your choice)
Role: Student
Disability: Dyslexia (for testing)
Courses: (assign after creation)
```

---

## 📝 License & Credits

**License**: Created for educational purposes and accessibility research.

**Built By**: Team Shiksha  
**Purpose**: Making online education accessible for all students  
**Compliance**: WCAG 2.1 AA Standards  
**Framework**: React + TypeScript + Node.js  
**Database**: SQLite (development), PostgreSQL ready (production)

---

## 🤝 Support & Contributing

### Getting Help
1. **Check this README** for common issues and solutions
2. **Verify prerequisites** (Node.js 16+, npm 8+)
3. **Check both terminals** for error messages
4. **Browser console** (F12) for frontend errors
5. **Server logs** for backend issues

### Reporting Issues
When reporting issues, include:
- OS and Node.js version (`node --version`)
- Error messages from console/terminal
- Steps to reproduce
- Expected vs actual behavior

### Development Guidelines
- Use TypeScript for type safety
- Follow existing code structure
- Test accessibility features thoroughly
- Maintain WCAG 2.1 AA compliance
- Document new features in README

---

**🌟 Built with ❤️ for accessible education and inclusive learning experiences**

**Ready to make online exams accessible for everyone! 🎉**
