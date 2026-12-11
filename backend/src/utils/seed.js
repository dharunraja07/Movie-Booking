require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');
const Screen = require('../models/Screen');
const Show = require('../models/Show');
const { generateSeatLayout } = require('./seatHelper');

const seedDatabase = async () => {
  await connectDB();

  const existingAdmin = await User.findOne({ email: 'admin@cinema.local' });
  if (!existingAdmin) {
    await User.create({
      name: 'System Admin',
      email: 'admin@cinema.local',
      password: 'admin123',
      phone: '9999999999',
      role: 'admin',
    });
    console.log('Seeded admin user: admin@cinema.local / admin123');
  }

  const existingCustomer = await User.findOne({ email: 'customer@cinema.local' });
  if (!existingCustomer) {
    await User.create({
      name: 'Demo Customer',
      email: 'customer@cinema.local',
      password: 'customer123',
      phone: '8888888888',
      role: 'customer',
    });
    console.log('Seeded customer user: customer@cinema.local / customer123');
  }

  const movieCount = await Movie.countDocuments();
  if (movieCount === 0) {
    const movies = await Movie.insertMany([
      {
        title: 'Inception',
        description: 'A skilled thief enters the dreams of others to plant an idea into a target subconscious.',
        genre: 'Sci-Fi',
        language: 'English',
        duration: 148,
        releaseDate: new Date('2010-07-16'),
        posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&q=80',
        rating: 8.8,
        cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
        status: 'now_showing',
        isFeatured: true,
      },
      {
        title: 'Interstellar',
        description: 'Explorers travel through a wormhole in space in an attempt to ensure humanity survival.',
        genre: 'Adventure',
        language: 'English',
        duration: 169,
        releaseDate: new Date('2014-11-07'),
        posterUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&q=80',
        rating: 8.7,
        cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
        status: 'now_showing',
        isFeatured: false,
      },
      {
        title: 'The Dark Knight',
        description: 'Batman faces the Joker, a criminal mastermind who plunges Gotham City into anarchy.',
        genre: 'Action',
        language: 'English',
        duration: 152,
        releaseDate: new Date('2008-07-18'),
        posterUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=600&q=80',
        rating: 9.0,
        cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
        status: 'now_showing',
        isFeatured: false,
      },
      {
        title: 'Solaris Horizon',
        description: 'A deep-space mission uncovers a mysterious signal orbiting a distant red dwarf.',
        genre: 'Sci-Fi',
        language: 'English',
        duration: 135,
        releaseDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80',
        rating: 0,
        cast: ['Aria Vance', 'Marcus Cole'],
        status: 'upcoming',
        isFeatured: false,
      },
    ]);

    const theatre1 = await Theatre.create({
      name: 'Grand Cineplex',
      location: 'Downtown',
      address: '101 Cinema Boulevard, Downtown',
    });

    const theatre2 = await Theatre.create({
      name: 'Starlight Multiplex',
      location: 'Westside Mall',
      address: '45 Westside Avenue, Floor 3',
    });

    const layout1 = generateSeatLayout(6, 10);
    const layout2 = generateSeatLayout(5, 8);

    const screen1 = await Screen.create({
      theatre: theatre1._id,
      screenName: 'Screen 1 (IMAX)',
      totalSeats: layout1.length,
      seatLayout: layout1,
    });

    const screen2 = await Screen.create({
      theatre: theatre2._id,
      screenName: 'Audi 2',
      totalSeats: layout2.length,
      seatLayout: layout2,
    });

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    dayAfter.setHours(0, 0, 0, 0);

    await Show.insertMany([
      {
        movie: movies[0]._id,
        theatre: theatre1._id,
        screen: screen1._id,
        showDate: tomorrow,
        startTime: '18:00',
        endTime: '20:30',
        ticketPrice: 200,
        bookedSeats: [],
      },
      {
        movie: movies[0]._id,
        theatre: theatre2._id,
        screen: screen2._id,
        showDate: dayAfter,
        startTime: '21:00',
        endTime: '23:30',
        ticketPrice: 180,
        bookedSeats: [],
      },
      {
        movie: movies[1]._id,
        theatre: theatre1._id,
        screen: screen1._id,
        showDate: tomorrow,
        startTime: '14:30',
        endTime: '17:20',
        ticketPrice: 220,
        bookedSeats: [],
      },
      {
        movie: movies[2]._id,
        theatre: theatre2._id,
        screen: screen2._id,
        showDate: tomorrow,
        startTime: '19:30',
        endTime: '22:00',
        ticketPrice: 190,
        bookedSeats: [],
      },
    ]);

    console.log('Seeded sample movies, theatres, screens, and shows.');
  }

  await mongoose.connection.close();
  console.log('Seeding completed.');
};

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});

