const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { authenticateToken } = require('../middleware/authMiddleware');
const {
  getUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  getUsersByRole,
  getUsersByCollege,
  getColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  deleteCollege,
  getCourses,
  getCourseById,
  getCoursesByCollege,
  createCourse,
  updateCourse,
  deleteCourse,
  addUserToCourse,
  removeUserFromCourse,
  getUserCourses,
  getCourseUsers,
  getAnalyticsSummary
} = require('../utils/dataUtils');

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin only.' });
  }
  next();
};

// ============ COLLEGE ROUTES ============

// Get all colleges
router.get('/colleges', authenticateToken, requireAdmin, (req, res) => {
  try {
    const colleges = getColleges();
    res.json(colleges);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching colleges', details: error.message });
  }
});

// Get college by ID
router.get('/colleges/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const college = getCollegeById(req.params.id);
    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }
    res.json(college);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching college', details: error.message });
  }
});

// Create new college
router.post('/colleges', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { name, code, address } = req.body;
    
    if (!name || !code) {
      return res.status(400).json({ error: 'Name and code are required' });
    }
    
    const college = createCollege({ name, code, address });
    res.status(201).json(college);
  } catch (error) {
    res.status(500).json({ error: 'Error creating college', details: error.message });
  }
});

// Update college
router.put('/colleges/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const college = updateCollege(req.params.id, req.body);
    
    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }
    
    res.json(college);
  } catch (error) {
    res.status(500).json({ error: 'Error updating college', details: error.message });
  }
});

// Delete college
router.delete('/colleges/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const success = deleteCollege(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'College not found' });
    }
    
    res.json({ message: 'College deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting college', details: error.message });
  }
});

// ============ COURSE ROUTES ============

// Get all courses
router.get('/courses', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { collegeId } = req.query;
    let courses;
    
    if (collegeId) {
      courses = getCoursesByCollege(collegeId);
    } else {
      courses = getCourses();
    }
    
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching courses', details: error.message });
  }
});

// Get course by ID
router.get('/courses/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const course = getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching course', details: error.message });
  }
});

// Create new course
router.post('/courses', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { name, code, collegeId, description } = req.body;
    
    if (!name || !code || !collegeId) {
      return res.status(400).json({ error: 'Name, code, and collegeId are required' });
    }
    
    // Verify college exists
    const college = getCollegeById(collegeId);
    if (!college) {
      return res.status(404).json({ error: 'College not found' });
    }
    
    const course = createCourse({ name, code, collegeId, description });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: 'Error creating course', details: error.message });
  }
});

// Update course
router.put('/courses/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const course = updateCourse(req.params.id, req.body);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Error updating course', details: error.message });
  }
});

// Delete course
router.delete('/courses/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const success = deleteCourse(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting course', details: error.message });
  }
});

// Get users in a course
router.get('/courses/:id/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = getCourseUsers(req.params.id);
    // Remove passwords
    const publicUsers = users.map(u => {
      const { password, ...publicData } = u;
      return publicData;
    });
    res.json(publicUsers);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching course users', details: error.message });
  }
});

// Add user to course
router.post('/courses/:id/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    
    // Verify user exists
    const user = getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Verify course exists
    const course = getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    addUserToCourse(userId, req.params.id);
    res.json({ message: 'User added to course successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error adding user to course', details: error.message });
  }
});

// Remove user from course
router.delete('/courses/:id/users/:userId', authenticateToken, requireAdmin, (req, res) => {
  try {
    const success = removeUserFromCourse(req.params.userId, req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'User not found in course' });
    }
    
    res.json({ message: 'User removed from course successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error removing user from course', details: error.message });
  }
});

// ============ USER MANAGEMENT ROUTES ============

// Get all users (with filters)
router.get('/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    let users = getUsers();
    const { role, collegeId } = req.query;
    
    // Filter by role
    if (role) {
      users = getUsersByRole(role);
    }
    
    // Filter by college
    if (collegeId) {
      users = getUsersByCollege(collegeId);
    }
    
    // Remove passwords before sending
    const publicUsers = users.map(u => {
      const { password, ...publicData } = u;
      // Get user's courses
      const userCourses = getUserCourses(u.id);
      publicData.courseIds = userCourses.map(c => c.id);
      return publicData;
    });
    
    res.json(publicUsers);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching users', details: error.message });
  }
});

// Get user by ID
router.get('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const user = getUserById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove password
    const { password, ...publicData } = user;
    
    // Get user's courses
    const courses = getUserCourses(user.id);
    publicData.courses = courses;
    
    res.json(publicData);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching user', details: error.message });
  }
});

// Create new user (teacher or student)
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      role, 
      collegeId, 
      courseIds = [],
      verificationStatus,
      accessibilityFeatures 
    } = req.body;
    
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }
    
    if (role === 'admin') {
      return res.status(400).json({ error: 'Cannot create admin users through this endpoint' });
    }
    
    // Check if email already exists
    const existingUser = getUserByEmail(email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Verify college exists
    if (collegeId) {
      const college = getCollegeById(collegeId);
      if (!college) {
        return res.status(404).json({ error: 'College not found' });
      }
    }
    
    // Verify courses exist
    if (courseIds && courseIds.length > 0) {
      for (const courseId of courseIds) {
        const course = getCourseById(courseId);
        if (!course) {
          return res.status(404).json({ error: `Course ${courseId} not found` });
        }
      }
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userData = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      collegeId,
      disabilityType: req.body.disabilityType || 'none',
      verified: verificationStatus === 'verified',
      verificationStatus: verificationStatus || 'none',
      accessibilityFeatures: accessibilityFeatures || []
    };
    
    const user = createUser(userData);
    
    // Add user to courses
    if (courseIds && courseIds.length > 0) {
      for (const courseId of courseIds) {
        addUserToCourse(user.id, courseId);
      }
    }
    
    // Remove password before sending
    const { password: _, ...publicData } = user;
    res.status(201).json(publicData);
  } catch (error) {
    res.status(500).json({ error: 'Error creating user', details: error.message });
  }
});

// Update user
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  console.log('===== UPDATE USER REQUEST =====');
  console.log('User ID:', req.params.id);
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  try {
    const {
      name,
      email,
      password,
      role,
      collegeId,
      verified,
      verificationStatus,
      disabilityType,
      accessibilityFeatures,
      courseIds
    } = req.body;
    
    // Check if user exists
    const existingUser = getUserById(req.params.id);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if email is being changed and if it already exists
    if (email && email !== existingUser.email) {
      const emailExists = getUserByEmail(email.toLowerCase());
      if (emailExists) {
        return res.status(400).json({ error: 'Email already exists' });
      }
    }
    
    // Verify college if provided
    if (collegeId) {
      const college = getCollegeById(collegeId);
      if (!college) {
        return res.status(404).json({ error: 'College not found' });
      }
    }
    
    const updates = {};
    
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email.toLowerCase();
    if (role !== undefined) updates.role = role;
    if (collegeId !== undefined) updates.collegeId = collegeId;
    
    // Sync verified and verificationStatus
    if (verificationStatus !== undefined) {
      updates.verificationStatus = verificationStatus;
      updates.verified = verificationStatus === 'verified';
    } else if (verified !== undefined) {
      updates.verified = verified;
      updates.verificationStatus = verified ? 'verified' : 'none';
    }
    
    if (disabilityType !== undefined) updates.disabilityType = disabilityType;
    if (accessibilityFeatures !== undefined) updates.accessibilityFeatures = accessibilityFeatures;
    
    // Hash password if provided
    if (password) {
      updates.password = await bcrypt.hash(password, 10);
    }
    
    console.log('Updating user:', req.params.id, 'with updates:', JSON.stringify(updates, null, 2));
    
    const user = updateUser(req.params.id, updates);
    
    if (!user) {
      console.error('updateUser returned null for user:', req.params.id);
      return res.status(404).json({ error: 'User not found after update' });
    }
    
    console.log('Updated user result:', JSON.stringify(user, null, 2));
    
    // Update courses if provided
    if (courseIds !== undefined) {
      // Get current courses
      const currentCourses = getUserCourses(user.id);
      const currentCourseIds = currentCourses.map(c => c.id);
      
      // Remove from courses not in new list
      for (const courseId of currentCourseIds) {
        if (!courseIds.includes(courseId)) {
          removeUserFromCourse(user.id, courseId);
        }
      }
      
      // Add to new courses
      for (const courseId of courseIds) {
        if (!currentCourseIds.includes(courseId)) {
          const course = getCourseById(courseId);
          if (course) {
            addUserToCourse(user.id, courseId);
          }
        }
      }
    }
    
    // Remove password before sending
    const { password: _, ...publicData } = user;
    res.json(publicData);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Error updating user', details: error.message, stack: error.stack });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    // Don't allow deleting self
    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    
    const success = deleteUser(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting user', details: error.message });
  }
});

// ============ DASHBOARD STATISTICS ============

// Get admin stats
router.get('/stats', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = getUsers();
    const colleges = getColleges();
    const courses = getCourses();
    
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');
    const verifiedStudents = students.filter(s => s.verificationStatus === 'verified');
    
    // Calculate disability breakdown
    const disabilityBreakdown = {};
    students.forEach(student => {
      const type = student.disabilityType || 'none';
      if (type !== 'none') {
        disabilityBreakdown[type] = (disabilityBreakdown[type] || 0) + 1;
      }
    });
    
    const stats = {
      totalUsers: users.length,
      totalColleges: colleges.length,
      totalCourses: courses.length,
      totalStudents: students.length,
      totalTeachers: teachers.length,
      verifiedStudents: verifiedStudents.length,
      disabilityBreakdown
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Error fetching stats', details: error.message });
  }
});

router.get('/dashboard/stats', authenticateToken, requireAdmin, (req, res) => {
  try {
    const stats = getAnalyticsSummary();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching dashboard stats', details: error.message });
  }
});

module.exports = router;
