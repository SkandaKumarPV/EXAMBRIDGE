/**
 * Data storage utility
 * Handles persistence of data using SQLite database
 */

const { db } = require('../database');
const { v4: uuidv4 } = require('uuid');

/**
 * User operations
 */

// Get all users
function getUsers() {
  const users = db.prepare('SELECT * FROM users').all();
  return users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role,
    collegeId: u.college_id,
    disabilityType: u.disability_type,
    verificationStatus: u.verification_status,
    verified: Boolean(u.verified),
    accessibilityFeatures: JSON.parse(u.accessibility_features || '[]'),
    createdAt: u.created_at,
    lastLogin: u.last_login
  }));
}

// Get user by ID
function getUserById(id) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    password: user.password,
    role: user.role,
    collegeId: user.college_id,
    disabilityType: user.disability_type,
    verificationStatus: user.verification_status,
    verified: Boolean(user.verified),
    accessibilityFeatures: JSON.parse(user.accessibility_features || '[]'),
    createdAt: user.created_at,
    lastLogin: user.last_login
  };
}

// Get user by email
function getUserByEmail(email) {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    password: user.password,
    role: user.role,
    collegeId: user.college_id,
    disabilityType: user.disability_type,
    verificationStatus: user.verification_status,
    verified: Boolean(user.verified),
    accessibilityFeatures: JSON.parse(user.accessibility_features || '[]'),
    createdAt: user.created_at,
    lastLogin: user.last_login
  };
}

// Create new user
function createUser(userData) {
  const id = userData.id || `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const {
    name,
    email,
    password,
    role = 'student',
    collegeId = null,
    disabilityType = 'none',
    verified = false,
    verificationStatus = 'none',
    accessibilityFeatures = []
  } = userData;

  const stmt = db.prepare(`
    INSERT INTO users (id, name, email, password, role, college_id, disability_type, verified, verification_status, accessibility_features)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    name,
    email,
    password,
    role,
    collegeId,
    disabilityType,
    verified ? 1 : 0,
    verificationStatus,
    JSON.stringify(accessibilityFeatures)
  );

  return getUserById(id);
}

// Update user
function updateUser(id, updates) {
  try {
    const user = getUserById(id);
    if (!user) {
      console.error('User not found:', id);
      return null;
    }

    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.email !== undefined) {
      fields.push('email = ?');
      values.push(updates.email);
    }
    if (updates.password !== undefined) {
      fields.push('password = ?');
      values.push(updates.password);
    }
    if (updates.role !== undefined) {
      fields.push('role = ?');
      values.push(updates.role);
    }
    if (updates.collegeId !== undefined) {
      fields.push('college_id = ?');
      values.push(updates.collegeId);
    }
    if (updates.verified !== undefined) {
      fields.push('verified = ?');
      values.push(updates.verified ? 1 : 0);
    }
    if (updates.disabilityType !== undefined) {
      fields.push('disability_type = ?');
      values.push(updates.disabilityType);
    }
    if (updates.verificationStatus !== undefined) {
      fields.push('verification_status = ?');
      values.push(updates.verificationStatus);
    }
    if (updates.accessibilityFeatures !== undefined) {
      fields.push('accessibility_features = ?');
      values.push(JSON.stringify(updates.accessibilityFeatures));
    }

    if (fields.length > 0) {
      values.push(id);
      const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
      console.log('Executing SQL:', sql);
      console.log('With values:', values);
      const stmt = db.prepare(sql);
      const result = stmt.run(...values);
      console.log('Update result:', result);
    }

    return getUserById(id);
  } catch (error) {
    console.error('Error in updateUser:', error);
    throw error;
  }
}

// Delete user
function deleteUser(id) {
  const stmt = db.prepare('DELETE FROM users WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Get users by role
function getUsersByRole(role) {
  const users = db.prepare('SELECT * FROM users WHERE role = ?').all(role);
  return users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role,
    collegeId: u.college_id,
    disabilityType: u.disability_type,
    verificationStatus: u.verification_status,
    verified: Boolean(u.verified),
    accessibilityFeatures: JSON.parse(u.accessibility_features || '[]'),
    createdAt: u.created_at,
    lastLogin: u.last_login
  }));
}

// Get users by college
function getUsersByCollege(collegeId) {
  const users = db.prepare('SELECT * FROM users WHERE college_id = ?').all(collegeId);
  return users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role,
    collegeId: u.college_id,
    disabilityType: u.disability_type,
    verificationStatus: u.verification_status,
    verified: Boolean(u.verified),
    accessibilityFeatures: JSON.parse(u.accessibility_features || '[]'),
    createdAt: u.created_at,
    lastLogin: u.last_login
  }));
}

/**
 * College operations
 */

// Get all colleges
function getColleges() {
  const colleges = db.prepare('SELECT * FROM colleges').all();
  return colleges.map(college => ({
    ...college,
    createdAt: college.created_at
  }));
}

// Get college by ID
function getCollegeById(id) {
  const college = db.prepare('SELECT * FROM colleges WHERE id = ?').get(id);
  if (!college) return null;
  return {
    ...college,
    createdAt: college.created_at
  };
}

// Create new college
function createCollege(collegeData) {
  const id = collegeData.id || `college_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const { name, code, address = '' } = collegeData;

  const stmt = db.prepare(`
    INSERT INTO colleges (id, name, code, address)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(id, name, code, address);
  return getCollegeById(id);
}

// Update college
function updateCollege(id, updates) {
  const college = getCollegeById(id);
  if (!college) return null;

  const fields = [];
  const values = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.code !== undefined) {
    fields.push('code = ?');
    values.push(updates.code);
  }
  if (updates.address !== undefined) {
    fields.push('address = ?');
    values.push(updates.address);
  }

  if (fields.length > 0) {
    values.push(id);
    const stmt = db.prepare(`UPDATE colleges SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  }

  return getCollegeById(id);
}

// Delete college
function deleteCollege(id) {
  const stmt = db.prepare('DELETE FROM colleges WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

/**
 * Course operations
 */

// Get all courses
function getCourses() {
  const courses = db.prepare('SELECT * FROM courses').all();
  return courses.map(course => ({
    ...course,
    createdAt: course.created_at,
    collegeId: course.college_id,
    teacherIds: JSON.parse(course.teacher_ids || '[]'),
    studentIds: JSON.parse(course.student_ids || '[]')
  }));
}

// Get course by ID
function getCourseById(id) {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
  if (!course) return null;
  return {
    ...course,
    createdAt: course.created_at,
    collegeId: course.college_id,
    teacherIds: JSON.parse(course.teacher_ids || '[]'),
    studentIds: JSON.parse(course.student_ids || '[]')
  };
}

// Get courses by college
function getCoursesByCollege(collegeId) {
  return db.prepare('SELECT * FROM courses WHERE college_id = ?').all(collegeId);
}

// Create new course
function createCourse(courseData) {
  const id = courseData.id || `course_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const { name, code, collegeId, description = '' } = courseData;

  const stmt = db.prepare(`
    INSERT INTO courses (id, name, code, description, college_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, name, code, description, collegeId);
  return getCourseById(id);
}

// Update course
function updateCourse(id, updates) {
  const course = getCourseById(id);
  if (!course) return null;

  const fields = [];
  const values = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.code !== undefined) {
    fields.push('code = ?');
    values.push(updates.code);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.collegeId !== undefined) {
    fields.push('college_id = ?');
    values.push(updates.collegeId);
  }

  if (fields.length > 0) {
    values.push(id);
    const stmt = db.prepare(`UPDATE courses SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  }

  return getCourseById(id);
}

// Delete course
function deleteCourse(id) {
  const stmt = db.prepare('DELETE FROM courses WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

/**
 * User-Course relationship operations
 */

// Add user to course
function addUserToCourse(userId, courseId) {
  try {
    const stmt = db.prepare(`
      INSERT INTO user_courses (user_id, course_id)
      VALUES (?, ?)
    `);
    stmt.run(userId, courseId);
    return true;
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return true; // Already exists
    }
    throw error;
  }
}

// Remove user from course
function removeUserFromCourse(userId, courseId) {
  const stmt = db.prepare('DELETE FROM user_courses WHERE user_id = ? AND course_id = ?');
  const result = stmt.run(userId, courseId);
  return result.changes > 0;
}

// Get courses for user
function getUserCourses(userId) {
  const courses = db.prepare(`
    SELECT c.* FROM courses c
    INNER JOIN user_courses uc ON c.id = uc.course_id
    WHERE uc.user_id = ?
  `).all(userId);
  
  // Return courses with proper formatting
  return courses.map(course => ({
    id: course.id,
    name: course.name,
    code: course.code,
    description: course.description || '',
    collegeId: course.college_id,
    createdAt: course.created_at
  }));
}

// Get users in course
function getCourseUsers(courseId) {
  const users = db.prepare(`
    SELECT u.* FROM users u
    INNER JOIN user_courses uc ON u.id = uc.user_id
    WHERE uc.course_id = ?
  `).all(courseId);
  
  return users.map(u => ({
    ...u,
    verified: Boolean(u.verified),
    accessibilityFeatures: JSON.parse(u.accessibility_features || '[]')
  }));
}

/**
 * Quiz operations
 */

// Get all quizzes
function getQuizzes() {
  const quizzes = db.prepare('SELECT * FROM quizzes').all();
  return quizzes.map(quiz => ({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description || '',
    courseId: quiz.course_id,
    teacherId: quiz.teacher_id,
    timeLimit: quiz.time_limit,
    createdAt: quiz.created_at,
    questions: getQuizQuestions(quiz.id)
  }));
}

// Get quiz by ID
function getQuizById(id) {
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(id);
  if (!quiz) return null;
  
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description || '',
    courseId: quiz.course_id,
    teacherId: quiz.teacher_id,
    timeLimit: quiz.time_limit,
    createdAt: quiz.created_at,
    questions: getQuizQuestions(id)
  };
}

// Get quizzes by teacher
function getQuizzesByTeacher(teacherId) {
  const quizzes = db.prepare('SELECT * FROM quizzes WHERE teacher_id = ?').all(teacherId);
  return quizzes.map(quiz => ({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description || '',
    courseId: quiz.course_id,
    teacherId: quiz.teacher_id,
    timeLimit: quiz.time_limit,
    createdAt: quiz.created_at,
    questions: getQuizQuestions(quiz.id)
  }));
}

// Get quizzes by course
function getQuizzesByCourse(courseId) {
  const quizzes = db.prepare('SELECT * FROM quizzes WHERE course_id = ?').all(courseId);
  return quizzes.map(quiz => ({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description || '',
    courseId: quiz.course_id,
    teacherId: quiz.teacher_id,
    timeLimit: quiz.time_limit,
    createdAt: quiz.created_at,
    questions: getQuizQuestions(quiz.id)
  }));
}

// Create quiz
function createQuiz(quizData) {
  const id = quizData.id || `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const { title, description = '', courseId = null, teacherId, timeLimit = 30, questions = [] } = quizData;

  const stmt = db.prepare(`
    INSERT INTO quizzes (id, title, description, course_id, teacher_id, time_limit)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(id, title, description, courseId, teacherId, timeLimit);

  // Add questions
  if (questions.length > 0) {
    const questionStmt = db.prepare(`
      INSERT INTO quiz_questions (id, quiz_id, question, type, options, correct_answer, points, position)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    questions.forEach((q, index) => {
      const questionId = `question_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`;
      questionStmt.run(
        questionId,
        id,
        q.question,
        q.type,
        JSON.stringify(q.options || []),
        q.correctAnswer,
        q.points || 1,
        index
      );
    });
  }

  return getQuizById(id);
}

// Update quiz
function updateQuiz(id, updates) {
  const quiz = getQuizById(id);
  if (!quiz) return null;

  const fields = [];
  const values = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.courseId !== undefined) {
    fields.push('course_id = ?');
    values.push(updates.courseId);
  }
  if (updates.timeLimit !== undefined) {
    fields.push('time_limit = ?');
    values.push(updates.timeLimit);
  }

  if (fields.length > 0) {
    values.push(id);
    const stmt = db.prepare(`UPDATE quizzes SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  }

  // Update questions if provided
  if (updates.questions) {
    // Delete existing questions
    db.prepare('DELETE FROM quiz_questions WHERE quiz_id = ?').run(id);

    // Add new questions
    const questionStmt = db.prepare(`
      INSERT INTO quiz_questions (id, quiz_id, question, type, options, correct_answer, points, position)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    updates.questions.forEach((q, index) => {
      const questionId = `question_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`;
      questionStmt.run(
        questionId,
        id,
        q.question,
        q.type,
        JSON.stringify(q.options || []),
        q.correctAnswer,
        q.points || 1,
        index
      );
    });
  }

  return getQuizById(id);
}

// Delete quiz
function deleteQuiz(id) {
  const stmt = db.prepare('DELETE FROM quizzes WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Get quiz questions
function getQuizQuestions(quizId) {
  const questions = db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY position').all(quizId);
  return questions.map(q => ({
    id: q.id,
    quizId: q.quiz_id,
    question: q.question,
    type: q.type,
    options: JSON.parse(q.options || '[]'),
    correctAnswer: q.correct_answer,
    points: q.points,
    position: q.position
  }));
}

/**
 * Quiz attempt operations
 */

// Submit quiz attempt
function submitQuizAttempt(attemptData) {
  const id = `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const { quizId, userId, answers, score } = attemptData;

  const stmt = db.prepare(`
    INSERT INTO quiz_attempts (id, quiz_id, user_id, answers, score)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(id, quizId, userId, JSON.stringify(answers), score);
  const attempt = db.prepare('SELECT * FROM quiz_attempts WHERE id = ?').get(id);
  return {
    id: attempt.id,
    quizId: attempt.quiz_id,
    userId: attempt.user_id,
    answers: JSON.parse(attempt.answers),
    score: attempt.score,
    createdAt: attempt.submitted_at,
    submittedAt: attempt.submitted_at
  };
}

// Get quiz attempts by user
function getQuizAttemptsByUser(userId) {
  const attempts = db.prepare('SELECT * FROM quiz_attempts WHERE user_id = ?').all(userId);
  return attempts.map(a => {
    // Get the quiz to calculate total questions
    const quiz = getQuizById(a.quiz_id);
    const totalQuestions = quiz ? quiz.questions.length : 0;
    
    return {
      id: a.id,
      quizId: a.quiz_id,
      userId: a.user_id,
      answers: JSON.parse(a.answers),
      score: a.score,
      totalQuestions: totalQuestions,
      status: 'completed', // All submitted attempts are completed
      completedAt: a.submitted_at,
      createdAt: a.submitted_at
    };
  });
}

// Get quiz attempts by quiz
function getQuizAttemptsByQuiz(quizId) {
  const attempts = db.prepare('SELECT * FROM quiz_attempts WHERE quiz_id = ?').all(quizId);
  return attempts.map(a => ({
    id: a.id,
    quizId: a.quiz_id,
    userId: a.user_id,
    answers: JSON.parse(a.answers),
    score: a.score,
    createdAt: a.created_at
  }));
}

/**
 * Analytics operations
 */

// Log analytics event
function logAnalytics(eventType, userId = null, data = {}) {
  const stmt = db.prepare(`
    INSERT INTO analytics (event_type, user_id, data)
    VALUES (?, ?, ?)
  `);

  stmt.run(eventType, userId, JSON.stringify(data));
}

// Get analytics summary
function getAnalyticsSummary() {
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const totalQuizzes = db.prepare('SELECT COUNT(*) as count FROM quizzes').get().count;
  const totalAttempts = db.prepare('SELECT COUNT(*) as count FROM quiz_attempts').get().count;
  const totalColleges = db.prepare('SELECT COUNT(*) as count FROM colleges').get().count;
  const totalCourses = db.prepare('SELECT COUNT(*) as count FROM courses').get().count;

  const usersByRole = {
    admin: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "admin"').get().count,
    teacher: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "teacher"').get().count,
    student: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "student"').get().count
  };

  return {
    totalUsers,
    totalQuizzes,
    totalAttempts,
    totalColleges,
    totalCourses,
    usersByRole,
    recentActivity: getRecentAnalytics(20)
  };
}

// Get recent analytics events
function getRecentAnalytics(limit = 50) {
  const events = db.prepare(`
    SELECT * FROM analytics
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);

  return events.map(e => ({
    ...e,
    data: JSON.parse(e.data || '{}')
  }));
}

// Analytics operations for tracking visits, logins, etc.
function getAnalytics() {
  try {
    const analytics = db.prepare(`
      SELECT event_type, COUNT(*) as count 
      FROM analytics 
      GROUP BY event_type
    `).all();
    
    const result = {};
    analytics.forEach(a => {
      result[a.event_type] = a.count;
    });
    return result;
  } catch (error) {
    console.error('Error getting analytics:', error);
    return { visits: 0, logins: 0 };
  }
}

function incrementAnalytic(eventType) {
  try {
    db.prepare(`
      INSERT INTO analytics (event_type, created_at) 
      VALUES (?, datetime('now'))
    `).run(eventType);
  } catch (error) {
    console.error('Error incrementing analytic:', error);
  }
}

function trackFeatureUsage(feature, userId) {
  try {
    db.prepare(`
      INSERT INTO analytics (event_type, user_id, created_at) 
      VALUES (?, ?, datetime('now'))
    `).run(`feature_${feature}`, userId);
  } catch (error) {
    console.error('Error tracking feature usage:', error);
  }
}

module.exports = {
  // User operations
  getUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  getUsersByRole,
  getUsersByCollege,

  // College operations
  getColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  deleteCollege,

  // Course operations
  getCourses,
  getCourseById,
  getCoursesByCollege,
  createCourse,
  updateCourse,
  deleteCourse,

  // User-Course relationships
  addUserToCourse,
  removeUserFromCourse,
  getUserCourses,
  getCourseUsers,

  // Quiz operations
  getQuizzes,
  getQuizById,
  getQuizzesByTeacher,
  getQuizzesByCourse,
  createQuiz,
  updateQuiz,
  deleteQuiz,

  // Quiz attempt operations
  submitQuizAttempt,
  getQuizAttemptsByUser,
  getQuizAttemptsByQuiz,

  // Analytics operations
  logAnalytics,
  getAnalyticsSummary,
  getRecentAnalytics,
  getAnalytics,
  incrementAnalytic,
  trackFeatureUsage
};
