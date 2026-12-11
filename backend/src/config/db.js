const mongoose = require('mongoose');
const logger = require('./logger');
const Movie = require('../models/Movie');

const configureMovieIndexes = async (database) => {
  const collectionName = Movie.collection.collectionName;
  const [collection] = await database
    .listCollections({ name: collectionName }, { nameOnly: true })
    .toArray();

  if (collection) {
    const movieCollection = database.collection(collectionName);
    const textIndexes = await movieCollection.listIndexes().toArray();
    const textIndex = textIndexes.find((index) =>
      Object.values(index.key).some((value) => value === 'text')
    );

    if (
      textIndex &&
      (textIndex.language_override !== 'textIndexLanguage' || textIndex.default_language !== 'none')
    ) {
      await movieCollection.dropIndex(textIndex.name);
    }
  }

  await Movie.createIndexes();
};

/**
 * Connects to local MongoDB using Mongoose.
 * Centralized here so the connection string can be swapped via MONGODB_URI.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    const conn = await mongoose.connect(uri);
    await configureMovieIndexes(conn.connection.db);
    logger.info(`MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
  } catch (error) {
    logger.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

