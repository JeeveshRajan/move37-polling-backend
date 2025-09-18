require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create test users
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: await bcrypt.hash('password123', 12)
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      passwordHash: await bcrypt.hash('password123', 12)
    }
  });

  console.log('✅ Created users:', { user1: user1.name, user2: user2.name });

  // Create test polls
  const poll1 = await prisma.poll.upsert({
    where: { id: 'poll-1' },
    update: {},
    create: {
      id: 'poll-1',
      question: 'What is your favorite programming language?',
      isPublished: true,
      creatorId: user1.id
    }
  });

  const poll2 = await prisma.poll.upsert({
    where: { id: 'poll-2' },
    update: {},
    create: {
      id: 'poll-2',
      question: 'Which framework do you prefer for web development?',
      isPublished: false,
      creatorId: user2.id
    }
  });

  console.log('✅ Created polls:', { poll1: poll1.question, poll2: poll2.question });

  // Create poll options for poll 1
  const poll1Options = await Promise.all([
    prisma.pollOption.upsert({
      where: { id: 'option-1-1' },
      update: {},
      create: {
        id: 'option-1-1',
        text: 'JavaScript',
        pollId: poll1.id
      }
    }),
    prisma.pollOption.upsert({
      where: { id: 'option-1-2' },
      update: {},
      create: {
        id: 'option-1-2',
        text: 'Python',
        pollId: poll1.id
      }
    }),
    prisma.pollOption.upsert({
      where: { id: 'option-1-3' },
      update: {},
      create: {
        id: 'option-1-3',
        text: 'Java',
        pollId: poll1.id
      }
    }),
    prisma.pollOption.upsert({
      where: { id: 'option-1-4' },
      update: {},
      create: {
        id: 'option-1-4',
        text: 'Go',
        pollId: poll1.id
      }
    })
  ]);

  // Create poll options for poll 2
  const poll2Options = await Promise.all([
    prisma.pollOption.upsert({
      where: { id: 'option-2-1' },
      update: {},
      create: {
        id: 'option-2-1',
        text: 'React',
        pollId: poll2.id
      }
    }),
    prisma.pollOption.upsert({
      where: { id: 'option-2-2' },
      update: {},
      create: {
        id: 'option-2-2',
        text: 'Vue.js',
        pollId: poll2.id
      }
    }),
    prisma.pollOption.upsert({
      where: { id: 'option-2-3' },
      update: {},
      create: {
        id: 'option-2-3',
        text: 'Angular',
        pollId: poll2.id
      }
    })
  ]);

  console.log('✅ Created poll options');

  // Create some test votes
  await prisma.vote.upsert({
    where: { id: 'vote-1' },
    update: {},
    create: {
      id: 'vote-1',
      userId: user1.id,
      pollOptionId: poll1Options[0].id // JavaScript
    }
  });

  await prisma.vote.upsert({
    where: { id: 'vote-2' },
    update: {},
    create: {
      id: 'vote-2',
      userId: user2.id,
      pollOptionId: poll1Options[1].id // Python
    }
  });

  console.log('✅ Created test votes');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📊 Sample data created:');
  console.log('- 2 users (john@example.com, jane@example.com)');
  console.log('- 2 polls (1 published, 1 draft)');
  console.log('- 7 poll options total');
  console.log('- 2 sample votes');
  console.log('\n🔑 Test credentials:');
  console.log('- Email: john@example.com, Password: password123');
  console.log('- Email: jane@example.com, Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
