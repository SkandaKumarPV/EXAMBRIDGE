/**
 * Migration script to move data from JSON files to SQLite database
 */

const fs = require('fs');
const path = require('path');
const { db, initializeDatabase } = require('./database');

// Initialize database
initializeDatabase();

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const COLLEGES_FILE = path.join(DATA_DIR, 'colleges.json');
const COURSES_FILE = path.join(DATA_DIR, 'courses.json');

console.log('Starting migration from JSON to SQLite...');

// Migrate users
if (fs.existsSync(USERS_FILE)) {
  const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  console.log(`Found ${users.length} users to migrate`);
  
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password, role, college_id, verified, verification_status, accessibility_features)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  users.forEach(user => {
    try {
      stmt.run(
        user.id,
        user.name,
        user.email,
        user.password,
        user.role || 'student',
        user.collegeId || null,
        user.verified ? 1 : 0,
        user.verificationStatus || 'pending',
        JSON.stringify(user.accessibilityFeatures || [])
      );
      console.log(`✓ Migrated user: ${user.email}`);
    } catch (error) {
      console.error(`✗ Failed to migrate user ${user.email}:`, error.message);
    }
  });
  
  // Backup the JSON file
  fs.renameSync(USERS_FILE, USERS_FILE + '.backup');
  console.log('Users migrated and JSON file backed up');
}

// Migrate colleges
if (fs.existsSync(COLLEGES_FILE)) {
  const colleges = JSON.parse(fs.readFileSync(COLLEGES_FILE, 'utf8'));
  console.log(`Found ${colleges.length} colleges to migrate`);
  
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO colleges (id, name, code, address)
    VALUES (?, ?, ?, ?)
  `);
  
  colleges.forEach(college => {
    try {
      stmt.run(
        college.id,
        college.name,
        college.code,
        college.address || ''
      );
      console.log(`✓ Migrated college: ${college.name}`);
    } catch (error) {
      console.error(`✗ Failed to migrate college ${college.name}:`, error.message);
    }
  });
  
  // Backup the JSON file
  fs.renameSync(COLLEGES_FILE, COLLEGES_FILE + '.backup');
  console.log('Colleges migrated and JSON file backed up');
}

// Migrate courses
if (fs.existsSync(COURSES_FILE)) {
  const courses = JSON.parse(fs.readFileSync(COURSES_FILE, 'utf8'));
  console.log(`Found ${courses.length} courses to migrate`);
  
  const courseStmt = db.prepare(`
    INSERT OR IGNORE INTO courses (id, name, code, college_id)
    VALUES (?, ?, ?, ?)
  `);
  
  const userCourseStmt = db.prepare(`
    INSERT OR IGNORE INTO user_courses (user_id, course_id)
    VALUES (?, ?)
  `);
  
  courses.forEach(course => {
    try {
      courseStmt.run(
        course.id,
        course.name,
        course.code,
        course.collegeId
      );
      console.log(`✓ Migrated course: ${course.name}`);
      
      // Migrate teacher relationships
      if (course.teacherIds && Array.isArray(course.teacherIds)) {
        course.teacherIds.forEach(teacherId => {
          try {
            userCourseStmt.run(teacherId, course.id);
          } catch (error) {
            console.error(`  ✗ Failed to link teacher ${teacherId} to course ${course.name}`);
          }
        });
      }
      
      // Migrate student relationships
      if (course.studentIds && Array.isArray(course.studentIds)) {
        course.studentIds.forEach(studentId => {
          try {
            userCourseStmt.run(studentId, course.id);
          } catch (error) {
            console.error(`  ✗ Failed to link student ${studentId} to course ${course.name}`);
          }
        });
      }
    } catch (error) {
      console.error(`✗ Failed to migrate course ${course.name}:`, error.message);
    }
  });
  
  // Backup the JSON file
  fs.renameSync(COURSES_FILE, COURSES_FILE + '.backup');
  console.log('Courses migrated and JSON file backed up');
}

console.log('\n✅ Migration complete!');
console.log('Your old JSON files have been backed up with .backup extension');
console.log('Database location: server/data/exambridge.db');
