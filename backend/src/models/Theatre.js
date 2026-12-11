const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Theatre location is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Theatre address is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

theatreSchema.index({ location: 1, name: 1 });

module.exports = mongoose.model('Theatre', theatreSchema);

