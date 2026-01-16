/**
 * Seed demo quizzes for all students
 * These are accessible to everyone for practice
 */

const { db } = require('./database');
const { v4: uuidv4 } = require('uuid');

function seedDemoQuizzes() {
  console.log('Seeding demo quizzes...');

  // Check if demo quizzes already exist
  const existing = db.prepare("SELECT COUNT(*) as count FROM quizzes WHERE title LIKE 'Demo:%'").get();
  
  if (existing.count > 0) {
    console.log(`Found ${existing.count} existing demo quizzes. Skipping seed.`);
    return;
  }

  // Create a system user for demo quizzes if doesn't exist
  const systemUser = db.prepare('SELECT id FROM users WHERE email = ?').get('system@exambridge.com');
  
  let systemUserId;
  if (!systemUser) {
    systemUserId = 'system_user_demo';
    db.prepare(`
      INSERT INTO users (id, name, email, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(systemUserId, 'System Demo', 'system@exambridge.com', 'no_login', 'teacher');
    console.log('Created system user for demo quizzes');
  } else {
    systemUserId = systemUser.id;
  }

  const demoQuizzes = [
    {
      id: 'demo_quiz_1',
      title: 'Demo: Web Accessibility Basics',
      description: 'Test your knowledge of web accessibility fundamentals. This is a practice quiz available to all students.',
      courseId: null, // No course - available to all
      teacherId: 'system_user_demo',
      timeLimit: 15,
      questions: [
        {
          question: 'What does WCAG stand for?',
          type: 'mcq',
          options: [
            'Web Content Accessibility Guidelines',
            'World Coalition for Accessible Grants',
            'Website Compliance and Accessibility Guide',
            'Web Creators Association Group'
          ],
          correctAnswer: 0,
          points: 1
        },
        {
          question: 'Which HTML attribute provides alternative text for images?',
          type: 'mcq',
          options: [
            'title',
            'alt',
            'description',
            'text'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'What is the minimum color contrast ratio for normal text according to WCAG AA?',
          type: 'mcq',
          options: [
            '3:1',
            '4.5:1',
            '7:1',
            '10:1'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'Which of these is NOT one of the four WCAG principles?',
          type: 'mcq',
          options: [
            'Perceivable',
            'Operable',
            'Scalable',
            'Understandable'
          ],
          correctAnswer: 2,
          points: 1
        },
        {
          question: 'What is the purpose of ARIA landmarks?',
          type: 'mcq',
          options: [
            'To style web pages',
            'To help screen readers navigate page sections',
            'To improve page loading speed',
            'To validate HTML code'
          ],
          correctAnswer: 1,
          points: 1
        }
      ]
    },
    {
      id: 'demo_quiz_2',
      title: 'Demo: Keyboard Navigation & Screen Readers',
      description: 'Practice quiz covering keyboard accessibility and assistive technologies.',
      courseId: null,
      teacherId: 'system_user_demo',
      timeLimit: 20,
      questions: [
        {
          question: 'Which key is commonly used to navigate between interactive elements on a webpage?',
          type: 'mcq',
          options: [
            'Arrow keys',
            'Tab key',
            'Space bar',
            'Enter key'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'What is a screen reader?',
          type: 'mcq',
          options: [
            'A device that displays text larger',
            'Software that reads text aloud',
            'A tool to check website code',
            'A brightness adjustment feature'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'Why is keyboard navigation important for accessibility?',
          type: 'mcq',
          options: [
            'It makes websites load faster',
            'Many users cannot use a mouse',
            'It reduces server costs',
            'It improves SEO rankings'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'What does "focus indicator" mean in web accessibility?',
          type: 'mcq',
          options: [
            'A loading spinner',
            'Visual highlight showing which element is selected',
            'Error message display',
            'Page title'
          ],
          correctAnswer: 1,
          points: 1
        },
        {
          question: 'Which screen reader is commonly used on Windows?',
          type: 'mcq',
          options: [
            'VoiceOver',
            'TalkBack',
            'JAWS',
            'ChromeVox'
          ],
          correctAnswer: 2,
          points: 1
        },
        {
          question: 'What HTML element should be used for the main content area?',
          type: 'mcq',
          options: [
            '<div id="main">',
            '<content>',
            '<main>',
            '<section class="primary">'
          ],
          correctAnswer: 2,
          points: 1
        }
      ]
    }
  ];

  const quizStmt = db.prepare(`
    INSERT INTO quizzes (id, title, description, course_id, teacher_id, time_limit, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  const questionStmt = db.prepare(`
    INSERT INTO quiz_questions (id, quiz_id, question, type, options, correct_answer, points, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  demoQuizzes.forEach(quiz => {
    try {
      // Insert quiz
      quizStmt.run(
        quiz.id,
        quiz.title,
        quiz.description,
        quiz.courseId,
        quiz.teacherId,
        quiz.timeLimit
      );

      // Insert questions
      quiz.questions.forEach((q, index) => {
        const questionId = `${quiz.id}_question_${index + 1}`;
        questionStmt.run(
          questionId,
          quiz.id,
          q.question,
          q.type,
          JSON.stringify(q.options),
          q.correctAnswer,
          q.points,
          index
        );
      });

      console.log(`✓ Created demo quiz: ${quiz.title}`);
    } catch (error) {
      console.error(`✗ Error creating quiz "${quiz.title}":`, error.message);
    }
  });

  console.log('Demo quiz seeding complete!');
}

// Run if executed directly
if (require.main === module) {
  seedDemoQuizzes();
  process.exit(0);
}

module.exports = { seedDemoQuizzes };
