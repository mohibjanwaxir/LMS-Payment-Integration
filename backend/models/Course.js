const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    instructor: { type: String, default: 'LMS Team' },
    price: { type: Number, required: true, default: 0 },
    isPremium: { type: Boolean, default: true },
    thumbnail: { type: String, default: '' },
    videoUrl: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
