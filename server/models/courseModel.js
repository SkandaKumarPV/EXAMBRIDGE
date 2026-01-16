/**
 * Course/Section model definition
 */

class Course {
  constructor(data) {
    this.id = data.id || Math.random().toString(36).substring(2, 15);
    this.name = data.name;
    this.code = data.code; // Unique course code
    this.collegeId = data.collegeId;
    this.teacherIds = data.teacherIds || []; // Array of teacher IDs assigned to this course
    this.studentIds = data.studentIds || []; // Array of student IDs enrolled in this course
    this.description = data.description || '';
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }
}

module.exports = Course;
