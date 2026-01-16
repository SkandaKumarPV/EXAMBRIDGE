/**
 * Quiz routes - Course-based exam system
 * Teachers create exams for their courses
 * Students can only see/take exams from their enrolled courses
 */

const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const {
  createQuiz,
  getQuizById,
  getQuizzesByTeacher,
  getQuizzesByCourse,
  updateQuiz,
  deleteQuiz,
  submitQuizAttempt,
  getQuizAttemptsByUser,
  getQuizAttemptsByQuiz,
  getUserById,
  getUserCourses,
  getCourseById,
  getCourseUsers
} = require('../utils/dataUtils');

/**
 * Role-based authorization middleware
 */
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};

/**
 * @route   POST /api/quizzes
 * @desc    Create new quiz for a course
 * @access  Private (Teacher)
 */
router.post('/', authenticateToken, requireRole(['teacher']), async (req, res) => {
  try {
    const { title, description, courseId, timeLimit, questions } = req.body;
    
    if (!title || !courseId || !questions || questions.length === 0) {
      return res.status(400).json({ error: 'Title, courseId, and questions are required' });
    }
    
    // Verify course exists
    const course = getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Verify teacher is assigned to this course
    const teacherCourses = getUserCourses(req.user.id);
    const isAssigned = teacherCourses.some(c => c.id === courseId);
    
    if (!isAssigned) {
      return res.status(403).json({ error: 'You are not assigned to this course' });
    }
    
    const quizData = {
      title,
      description: description || '',
      courseId,
      teacherId: req.user.id,
      timeLimit: timeLimit || 30,
      questions
    };
    
    const quiz = createQuiz(quizData);
    
    res.status(201).json({
      message: 'Quiz created successfully',
      quiz
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ error: 'Error creating quiz', details: error.message });
  }
});

/**
 * @route   GET /api/quizzes
 * @desc    Get quizzes (teachers: their quizzes, students: their course quizzes)
 * @access  Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = getUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    let quizzes = [];
    
    if (user.role === 'teacher') {
      // Teachers see all their created quizzes
      quizzes = getQuizzesByTeacher(user.id);
    } else if (user.role === 'student') {
      // Students see demo quizzes (no course_id) + quizzes from their enrolled courses
      const { db } = require('../database');
      
      // Get demo quizzes (course_id is NULL)
      const demoQuizzes = db.prepare(`
        SELECT q.*, 
               GROUP_CONCAT(
                 json_object(
                   'id', qq.id,
                   'question', qq.question,
                   'type', qq.type,
                   'options', qq.options,
                   'points', qq.points
                 )
               ) as questions_json
        FROM quizzes q
        LEFT JOIN quiz_questions qq ON q.id = qq.quiz_id
        WHERE q.course_id IS NULL
        GROUP BY q.id
        ORDER BY q.created_at DESC
      `).all();
      
      // Parse and add demo quizzes
      demoQuizzes.forEach(quiz => {
        const questions = quiz.questions_json 
          ? quiz.questions_json.split(',').map(q => JSON.parse(q))
          : [];
        quizzes.push({
          id: quiz.id,
          title: quiz.title,
          description: quiz.description,
          courseId: quiz.course_id,
          teacherId: quiz.teacher_id,
          timeLimit: quiz.time_limit,
          createdAt: quiz.created_at,
          questions: questions.map(q => ({
            id: q.id,
            question: q.question,
            type: q.type,
            options: JSON.parse(q.options || '[]'),
            points: q.points
          }))
        });
      });
      
      // Get quizzes from enrolled courses
      const userCourses = getUserCourses(user.id);
      for (const course of userCourses) {
        const courseQuizzes = getQuizzesByCourse(course.id);
        quizzes.push(...courseQuizzes);
      }
      
      // Remove correct answers for students
      quizzes = quizzes.map(quiz => ({
        ...quiz,
        questions: quiz.questions.map(q => {
          const { correct_answer, correctAnswer, ...questionWithoutAnswer } = q;
          return questionWithoutAnswer;
        })
      }));
    }
    
    res.json(quizzes);
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ error: 'Error fetching quizzes', details: error.message });
  }
});

/**
 * @route   GET /api/quizzes/course/:courseId
 * @desc    Get all quizzes for a specific course
 * @access  Private (Teacher or enrolled student)
 */
router.get('/course/:courseId', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.params;
    const user = getUserById(req.user.id);
    
    // Verify course exists
    const course = getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Verify user has access to this course
    const userCourses = getUserCourses(user.id);
    const hasAccess = userCourses.some(c => c.id === courseId);
    
    if (!hasAccess && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. You are not enrolled in this course.' });
    }
    
    let quizzes = getQuizzesByCourse(courseId);
    
    // Remove correct answers for students
    if (user.role === 'student') {
      quizzes = quizzes.map(quiz => ({
        ...quiz,
        questions: quiz.questions.map(q => {
          const { correct_answer, correctAnswer, ...questionWithoutAnswer } = q;
          return questionWithoutAnswer;
        })
      }));
    }
    
    res.json(quizzes);
  } catch (error) {
    console.error('Get course quizzes error:', error);
    res.status(500).json({ error: 'Error fetching course quizzes', details: error.message });
  }
});

/**
 * @route   GET /api/quizzes/my/attempts
 * @desc    Get all quiz attempts for current student
 * @access  Private (Student)
 * NOTE: Must be BEFORE /:id route to avoid matching "my" as an ID
 */
router.get('/my/attempts', authenticateToken, requireRole(['student']), async (req, res) => {
  try {
    console.log('Fetching attempts for user:', req.user.id);
    const attempts = getQuizAttemptsByUser(req.user.id);
    console.log('Found attempts:', attempts.length);
    console.log('Raw attempts data:', JSON.stringify(attempts, null, 2));
    
    // Enrich with quiz info - filter out attempts for deleted quizzes
    const enrichedAttempts = attempts
      .map(attempt => {
        const quiz = getQuizById(attempt.quizId || attempt.quiz_id);
        if (!quiz) {
          console.log('Quiz not found for attempt:', attempt.id, 'quizId:', attempt.quizId);
          return null; // Quiz was deleted
        }
        return {
          ...attempt,
          quizTitle: quiz.title,
          quizDescription: quiz.description
        };
      })
      .filter(attempt => attempt !== null); // Remove null entries
    
    console.log('Returning enriched attempts:', enrichedAttempts.length);
    console.log('Enriched attempts data:', JSON.stringify(enrichedAttempts, null, 2));
    res.json(enrichedAttempts);
  } catch (error) {
    console.error('Get my attempts error:', error);
    res.status(500).json({ error: 'Error fetching your attempts', details: error.message });
  }
});

/**
 * @route   GET /api/quizzes/:id
 * @desc    Get quiz by ID (with access control)
 * @access  Private
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    const user = getUserById(req.user.id);
    
    // Check access rights
    if (user.role === 'teacher') {
      // Teachers can only view their own quizzes
      if (quiz.teacherId !== user.id && quiz.teacher_id !== user.id) {
        return res.status(403).json({ error: 'Access denied. Not your quiz.' });
      }
    } else if (user.role === 'student') {
      // Students can only view quizzes from their courses
      const userCourses = getUserCourses(user.id);
      const hasAccess = userCourses.some(c => c.id === quiz.courseId || c.id === quiz.course_id);
      
      if (!hasAccess) {
        return res.status(403).json({ error: 'Access denied. You are not enrolled in this course.' });
      }
      
      // Remove correct answers for students
      quiz.questions = quiz.questions.map(q => {
        const { correct_answer, correctAnswer, ...questionWithoutAnswer } = q;
        return questionWithoutAnswer;
      });
    }
    
    res.json(quiz);
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ error: 'Error fetching quiz', details: error.message });
  }
});

/**
 * @route   PUT /api/quizzes/:id
 * @desc    Update quiz
 * @access  Private (Teacher - quiz owner)
 */
router.put('/:id', authenticateToken, requireRole(['teacher']), async (req, res) => {
  try {
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Verify ownership
    if (quiz.teacherId !== req.user.id && quiz.teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Not your quiz.' });
    }
    
    const updatedQuiz = updateQuiz(req.params.id, req.body);
    
    res.json({
      message: 'Quiz updated successfully',
      quiz: updatedQuiz
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ error: 'Error updating quiz', details: error.message });
  }
});

/**
 * @route   DELETE /api/quizzes/:id
 * @desc    Delete quiz
 * @access  Private (Teacher - quiz owner)
 */
router.delete('/:id', authenticateToken, requireRole(['teacher']), async (req, res) => {
  try {
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Verify ownership
    if (quiz.teacherId !== req.user.id && quiz.teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Not your quiz.' });
    }
    
    deleteQuiz(req.params.id);
    
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ error: 'Error deleting quiz', details: error.message });
  }
});

/**
 * @route   POST /api/quizzes/:id/submit
 * @desc    Submit quiz attempt
 * @access  Private (Student)
 */
router.post('/:id/submit', authenticateToken, requireRole(['student']), async (req, res) => {
  try {
    const { answers } = req.body;
    
    console.log('Quiz submission received:', {
      quizId: req.params.id,
      userId: req.user.id,
      answersCount: answers ? Object.keys(answers).length : 0
    });
    
    if (!answers) {
      return res.status(400).json({ error: 'Answers are required' });
    }
    
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Verify student is enrolled in the course (skip check for demo quizzes without courseId)
    if (quiz.courseId || quiz.course_id) {
      const userCourses = getUserCourses(req.user.id);
      const isEnrolled = userCourses.some(c => c.id === quiz.courseId || c.id === quiz.course_id);
      
      if (!isEnrolled) {
        return res.status(403).json({ error: 'Access denied. You are not enrolled in this course.' });
      }
    }
    
    // Calculate score
    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    
    quiz.questions.forEach((question, index) => {
      const points = question.points || 1;
      totalPoints += points;
      
      const userAnswer = answers[index];
      const correctAnswer = question.correct_answer || question.correctAnswer;
      
      if (userAnswer === correctAnswer) {
        correctCount++;
        earnedPoints += points;
      }
    });
    
    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    
    const attemptData = {
      quizId: req.params.id,
      userId: req.user.id,
      answers,
      score
    };
    
    console.log('Submitting attempt:', attemptData);
    const attempt = submitQuizAttempt(attemptData);
    console.log('Attempt saved:', attempt);
    
    res.json({
      message: 'Quiz submitted successfully',
      attempt: {
        ...attempt,
        correctCount,
        totalQuestions: quiz.questions.length,
        score,
        earnedPoints,
        totalPoints
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Error submitting quiz', details: error.message });
  }
});

/**
 * @route   GET /api/quizzes/:id/attempts
 * @desc    Get attempts for a quiz
 * @access  Private (Teacher - quiz owner can see all, students see their own)
 */
router.get('/:id/attempts', authenticateToken, async (req, res) => {
  try {
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    const user = getUserById(req.user.id);
    
    if (user.role === 'teacher') {
      // Verify ownership
      if (quiz.teacherId !== user.id && quiz.teacher_id !== user.id) {
        return res.status(403).json({ error: 'Access denied. Not your quiz.' });
      }
      
      // Get all attempts for this quiz
      let attempts = getQuizAttemptsByQuiz(req.params.id);
      
      // Enrich with student info
      attempts = attempts.map(attempt => {
        const student = getUserById(attempt.userId || attempt.user_id);
        return {
          ...attempt,
          studentName: student ? student.name : 'Unknown',
          studentEmail: student ? student.email : 'Unknown'
        };
      });
      
      res.json(attempts);
    } else if (user.role === 'student') {
      // Students can only see their own attempts
      const userCourses = getUserCourses(user.id);
      const isEnrolled = userCourses.some(c => c.id === quiz.courseId || c.id === quiz.course_id);
      
      if (!isEnrolled) {
        return res.status(403).json({ error: 'Access denied. You are not enrolled in this course.' });
      }
      
      const attempts = getQuizAttemptsByUser(user.id).filter(
        a => a.quizId === req.params.id || a.quiz_id === req.params.id
      );
      
      res.json(attempts);
    }
  } catch (error) {
    console.error('Get attempts error:', error);
    res.status(500).json({ error: 'Error fetching attempts', details: error.message });
  }
});

/**
 * @route   PUT /api/quizzes/:id/settings
 * @desc    Update quiz settings (availability, attempts, etc.)
 * @access  Private (Teacher - quiz owner)
 */
router.put('/:id/settings', authenticateToken, requireRole(['teacher']), async (req, res) => {
  try {
    const quiz = getQuizById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Verify ownership
    if (quiz.teacherId !== req.user.id && quiz.teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Not your quiz.' });
    }
    
    const { settings } = req.body;
    
    const updatedQuiz = updateQuiz(req.params.id, {
      settings: JSON.stringify(settings)
    });
    
    res.json({
      message: 'Quiz settings updated successfully',
      quiz: updatedQuiz
    });
  } catch (error) {
    console.error('Update quiz settings error:', error);
    res.status(500).json({ error: 'Error updating settings', details: error.message });
  }
});

/**
 * @route   GET /api/quiz/attempts/my
 * @desc    Get all attempts for current user (student)
 * @access  Private (Student)
 */
router.get('/attempts/my', authenticateToken, requireRole(['student']), async (req, res) => {
  try {
    const attempts = getQuizAttemptsByUser(req.user.id);
    res.json(attempts);
  } catch (error) {
    console.error('Get my attempts error:', error);
    res.status(500).json({ error: 'Error fetching attempts', details: error.message });
  }
});

/**
 * @route   GET /api/quiz/attempt/:attemptId
 * @desc    Get detailed information about a specific attempt (for teachers)
 * @access  Private (Teacher - for review)
 */
router.get('/attempt/:attemptId', authenticateToken, requireRole(['teacher']), async (req, res) => {
  try {
    const db = require('../database');
    const attempt = db.prepare('SELECT * FROM quiz_attempts WHERE id = ?').get(req.params.attemptId);
    
    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }
    
    // Get quiz to verify teacher ownership
    const quiz = getQuizById(attempt.quiz_id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Verify teacher owns this quiz
    if (quiz.teacherId !== req.user.id && quiz.teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. Not your quiz.' });
    }
    
    // Get student info
    const student = getUserById(attempt.user_id);
    
    // Parse answers
    const answers = typeof attempt.answers === 'string' ? JSON.parse(attempt.answers) : attempt.answers;
    
    res.json({
      id: attempt.id,
      quizId: attempt.quiz_id,
      userId: attempt.user_id,
      userName: student ? `${student.first_name} ${student.last_name}` : 'Unknown',
      userEmail: student ? student.email : 'Unknown',
      score: attempt.score,
      totalQuestions: attempt.total_questions,
      status: attempt.status,
      answers,
      timeSpent: attempt.time_spent,
      createdAt: attempt.created_at,
      completedAt: attempt.completed_at
    });
  } catch (error) {
    console.error('Get attempt detail error:', error);
    res.status(500).json({ error: 'Error fetching attempt details', details: error.message });
  }
});

module.exports = router;
