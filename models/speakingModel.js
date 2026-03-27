const mongoose = require("mongoose");

const speakingSchema = new mongoose.Schema(
  {
    part: { type: Number, enum: [1, 2, 3], required: true },
    question: { type: String, required: true },
    transcript: { type: String, required: true },
    feedback: {
      overallBand: { type: Number },
      fluencyCoherence: { type: Number },
      lexicalResource: { type: Number },
      grammaticalRange: { type: Number },
      pronunciation: { type: Number },
      strengths: [String],
      improvements: [String],
      modelAnswer: { type: String },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Speaking", speakingSchema);
