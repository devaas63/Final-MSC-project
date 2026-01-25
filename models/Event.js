
const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String
    },

    start: {
      type: Date,
      required: true
    },

    end: {
      type: Date,
      required: true
    },

    type: {
      type: String,
      enum: ['Institutional', 'Personal'],
      default: 'Personal'
    },

    // Owner of personal events
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function () {
        return this.type === 'Personal';
      }
    },

    isHoliday: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', EventSchema);
