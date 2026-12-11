const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    seatNumber: {
      type: String,
      required: true,
      trim: true,
    },
    row: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Standard', 'Premium', 'VIP'],
      default: 'Standard',
    },
    priceOffset: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const screenSchema = new mongoose.Schema(
  {
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required'],
    },
    screenName: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats count is required'],
      min: [1, 'Total seats must be at least 1'],
    },
    seatLayout: {
      type: [seatSchema],
      validate: {
        validator: (seats) => Array.isArray(seats) && seats.length > 0,
        message: 'Seat layout must contain at least one seat',
      },
    },
  },
  { timestamps: true }
);

screenSchema.index({ theatre: 1, screenName: 1 }, { unique: true });

module.exports = mongoose.model('Screen', screenSchema);

