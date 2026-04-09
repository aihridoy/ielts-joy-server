const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, trim: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "ielts-tips",
        "vocabulary",
        "general",
        "reading",
        "listening",
        "speaking-introduction",
        "speaking-cue-card",
        "speaking-discussion",
        "writing-task1-pie",
        "writing-task1-line",
        "writing-task1-bar",
        "writing-task1-map",
        "writing-task1-table",
        "writing-task1-mixed",
        "writing-task2-discussion",
        "writing-task2-opinion",
        "writing-task2-two-part",
        "writing-task2-double-question",
        "writing-task2-advantages-disadvantages",
        // legacy — kept for backward compat
        "sample-essays",
      ],
      default: "general",
    },
    coverImage: { type: String, default: "" },
    coverImagePublicId: { type: String, default: "" },
    author: { type: String, default: "Admin" },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Blog", blogSchema);
