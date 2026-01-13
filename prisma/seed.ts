import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@countcert.com' },
    update: {},
    create: {
      id: uuidv4(),
      username: 'admin',
      email: 'admin@countcert.com',
      password: adminPassword,
      role: Role.ADMIN,
      isActive: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@countcert.com' },
    update: {},
    create: {
      id: uuidv4(),
      username: 'testuser',
      email: 'user@countcert.com',
      password: userPassword,
      role: Role.USER,
      isActive: true,
    },
  });
  console.log('✅ Test user created:', user.email);

  // Create sample concerts
  const concerts = [
    {
      name: 'ESPORTS WORLD CUP 2026',
      description: 'The biggest esports event of the year featuring top teams from around the world competing in multiple game titles.',
      location: 'Tokyo, Japan',
      venue: 'Tokyo Arena',
      date: new Date('2026-03-15'),
      startTime: '18:00',
      endTime: '23:00',
      genre: 'Esports',
      artist: 'Various Teams',
      capacity: 50000,
      status: 'upcoming',
    },
    {
      name: 'LEAGUE FINALS 2026',
      description: 'The ultimate showdown in competitive League of Legends. Watch the best teams battle for the championship.',
      location: 'Los Angeles, USA',
      venue: 'Los Angeles Convention Center',
      date: new Date('2026-04-20'),
      startTime: '15:00',
      endTime: '22:00',
      genre: 'Esports',
      artist: 'League of Legends Pro Teams',
      capacity: 25000,
      status: 'upcoming',
    },
    {
      name: 'VALORANT MASTERS',
      description: 'Elite Valorant teams compete in this premier international tournament.',
      location: 'Berlin, Germany',
      venue: 'Berlin Stadium',
      date: new Date('2026-05-10'),
      startTime: '16:00',
      endTime: '23:00',
      genre: 'Esports',
      artist: 'Valorant Pro Teams',
      capacity: 30000,
      status: 'upcoming',
    },
    {
      name: 'CS2 MAJOR CHAMPIONSHIP',
      description: 'The most prestigious Counter-Strike 2 tournament featuring the world\'s best teams.',
      location: 'Copenhagen, Denmark',
      venue: 'Copenhagen Royal Arena',
      date: new Date('2026-06-01'),
      startTime: '14:00',
      endTime: '22:00',
      genre: 'Esports',
      artist: 'CS2 Pro Teams',
      capacity: 20000,
      status: 'upcoming',
    },
    {
      name: 'DOTA 2 INTERNATIONAL',
      description: 'The annual Dota 2 world championship with the largest prize pool in esports history.',
      location: 'Seattle, USA',
      venue: 'Seattle KeyArena',
      date: new Date('2026-08-15'),
      startTime: '12:00',
      endTime: '23:00',
      genre: 'Esports',
      artist: 'Dota 2 Pro Teams',
      capacity: 45000,
      status: 'upcoming',
    },
    {
      name: 'OVERWATCH LEAGUE GRAND FINALS',
      description: 'The culmination of the Overwatch League season. Top teams compete for the championship.',
      location: 'New York, USA',
      venue: 'New York Coliseum',
      date: new Date('2026-09-20'),
      startTime: '17:00',
      endTime: '23:00',
      genre: 'Esports',
      artist: 'Overwatch League Teams',
      capacity: 18000,
      status: 'upcoming',
    },
    {
      name: 'APEX LEGENDS GLOBAL SERIES',
      description: 'The premier Apex Legends competitive event featuring teams from all regions.',
      location: 'London, UK',
      venue: 'O2 Arena',
      date: new Date('2026-07-05'),
      startTime: '15:00',
      endTime: '22:00',
      genre: 'Esports',
      artist: 'Apex Legends Pro Teams',
      capacity: 20000,
      status: 'upcoming',
    },
    {
      name: 'ROCKET LEAGUE WORLD CHAMPIONSHIP',
      description: 'The best Rocket League teams in the world compete for the ultimate title.',
      location: 'Paris, France',
      venue: 'Accor Arena',
      date: new Date('2026-10-12'),
      startTime: '16:00',
      endTime: '22:00',
      genre: 'Esports',
      artist: 'Rocket League Pro Teams',
      capacity: 15000,
      status: 'upcoming',
    },
  ];

  for (const concert of concerts) {
    await prisma.concert.create({
      data: {
        ...concert,
        createdById: admin.id,
      },
    });
  }
  console.log(`✅ ${concerts.length} sample concerts created`);

  // Create API key for test user
  const apiKey = await prisma.apiKey.create({
    data: {
      key: `cc_${uuidv4().replace(/-/g, '')}`,
      name: 'Default API Key',
      description: 'Default API key for testing',
      userId: user.id,
      rateLimit: 100,
    },
  });
  console.log('✅ API key created:', apiKey.key);

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
