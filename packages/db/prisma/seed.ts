// Database seed script
import { PrismaClient, UserRole, QuestionDifficulty } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@asa.local' },
    update: {},
    create: {
      email: 'admin@asa.local',
      name: 'Admin User',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create instructor user
  const instructorPassword = await bcrypt.hash('instructor123', 12);
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@asa.local' },
    update: {},
    create: {
      email: 'instructor@asa.local',
      name: 'Instructor User',
      passwordHash: instructorPassword,
      role: UserRole.INSTRUCTOR,
      emailVerified: new Date(),
    },
  });
  console.log('✅ Instructor user created:', instructor.email);

  // Create student user
  const studentPassword = await bcrypt.hash('student123', 12);
  const student = await prisma.user.upsert({
    where: { email: 'student@asa.local' },
    update: {},
    create: {
      email: 'student@asa.local',
      name: 'Student User',
      passwordHash: studentPassword,
      role: UserRole.STUDENT,
      emailVerified: new Date(),
    },
  });
  console.log('✅ Student user created:', student.email);

  // Create sample questions
  const sampleQuestions = [
    {
      topic: 'JavaScript',
      question: 'What is the output of `typeof null` in JavaScript?',
      options: ['"null"', '"object"', '"undefined"', '"boolean"'],
      correctAnswer: 1,
      explanation: 'In JavaScript, `typeof null` returns "object" due to a bug in the original implementation that was never fixed for backward compatibility.',
      difficulty: QuestionDifficulty.EASY,
      tags: ['javascript', 'basics', 'typeof'],
    },
    {
      topic: 'JavaScript',
      question: 'Which method is used to add elements to the end of an array?',
      options: ['push()', 'pop()', 'shift()', 'unshift()'],
      correctAnswer: 0,
      explanation: 'The `push()` method adds one or more elements to the end of an array and returns the new length.',
      difficulty: QuestionDifficulty.EASY,
      tags: ['javascript', 'arrays', 'methods'],
    },
    {
      topic: 'React',
      question: 'What hook is used to manage state in a functional component?',
      options: ['useEffect', 'useState', 'useContext', 'useReducer'],
      correctAnswer: 1,
      explanation: 'useState is the basic hook for managing local state in functional components.',
      difficulty: QuestionDifficulty.EASY,
      tags: ['react', 'hooks', 'state'],
    },
    {
      topic: 'React',
      question: 'What is the purpose of the `key` prop in React lists?',
      options: [
        'To style elements',
        'To identify which items have changed, are added, or are removed',
        'To pass data to child components',
        'To handle events',
      ],
      correctAnswer: 1,
      explanation: 'Keys help React identify which items have changed, are added, or are removed, enabling efficient updates.',
      difficulty: QuestionDifficulty.MEDIUM,
      tags: ['react', 'lists', 'keys', 'performance'],
    },
    {
      topic: 'TypeScript',
      question: 'What is the difference between `interface` and `type` in TypeScript?',
      options: [
        'interface can only be used for objects, type can be used for primitives',
        'interface supports declaration merging, type does not',
        'type supports declaration merging, interface does not',
        'There is no difference',
      ],
      correctAnswer: 1,
      explanation: 'Interfaces support declaration merging (can be declared multiple times and merged), while types do not.',
      difficulty: QuestionDifficulty.MEDIUM,
      tags: ['typescript', 'interfaces', 'types'],
    },
    {
      topic: 'Node.js',
      question: 'What is the event loop in Node.js?',
      options: [
        'A loop that runs continuously in the main thread',
        'A mechanism that handles asynchronous operations',
        'A way to create infinite loops',
        'A debugging tool',
      ],
      correctAnswer: 1,
      explanation: 'The event loop is Node.js mechanism for handling asynchronous operations by offloading operations to the system kernel when possible.',
      difficulty: QuestionDifficulty.MEDIUM,
      tags: ['nodejs', 'event-loop', 'async'],
    },
    {
      topic: 'Database',
      question: 'What is the difference between SQL and NoSQL databases?',
      options: [
        'SQL databases are faster',
        'SQL uses structured schemas, NoSQL uses flexible schemas',
        'NoSQL databases are relational',
        'SQL databases cannot scale',
      ],
      correctAnswer: 1,
      explanation: 'SQL databases use structured schemas with tables, while NoSQL databases use flexible schemas (documents, key-value, graph, etc.).',
      difficulty: QuestionDifficulty.EASY,
      tags: ['database', 'sql', 'nosql'],
    },
    {
      topic: 'Algorithms',
      question: 'What is the time complexity of binary search?',
      options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'],
      correctAnswer: 1,
      explanation: 'Binary search has O(log n) time complexity because it halves the search space with each iteration.',
      difficulty: QuestionDifficulty.MEDIUM,
      tags: ['algorithms', 'binary-search', 'complexity'],
    },
  ];

  for (const q of sampleQuestions) {
    await prisma.question.upsert({
      where: { id: `seed-${q.topic}-${q.question.slice(0, 20)}` },
      update: {},
      create: {
        id: `seed-${q.topic}-${q.question.slice(0, 20)}`,
        ...q,
      },
    });
  }
  console.log('✅ Sample questions created');

  // Create a sample question set
  const questionSet = await prisma.questionSet.upsert({
    where: { id: 'seed-js-basics' },
    update: {},
    create: {
      id: 'seed-js-basics',
      name: 'JavaScript Basics',
      description: 'Fundamental JavaScript concepts for beginners',
      topic: 'JavaScript',
      userId: instructor.id,
      isPublic: true,
    },
  });

  // Link questions to set
  const jsQuestions = await prisma.question.findMany({
    where: { topic: 'JavaScript' },
    take: 2,
  });

  for (let i = 0; i < jsQuestions.length; i++) {
    await prisma.questionSetQuestion.upsert({
      where: {
        questionSetId_questionId: {
          questionSetId: questionSet.id,
          questionId: jsQuestions[i].id,
        },
      },
      update: {},
      create: {
        questionSetId: questionSet.id,
        questionId: jsQuestions[i].id,
        order: i,
      },
    });
  }
  console.log('✅ Sample question set created');

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });