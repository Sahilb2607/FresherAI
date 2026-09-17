import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
      index: true,
    },

    extractedText: {
      type: String,
      required: true,
    },

    score: {
      type: Number,
      default: 0,
    },

    summary: {
      type: String,
      default: "",
    },

    name: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    education: [
      {
        institution: {
          type: String,
          default: "",
        },
        degree: {
          type: String,
          default: "",
        },
        years: {
          type: String,
          default: "",
        },
      },
    ],

    projects: [
      {
        name: {
          type: String,
          default: "",
        },
        techStack: {
          type: [String],
          default: [],
        },
      },
    ],

    experience: [
      {
        role: {
          type: String,
          default: "",
        },
        company: {
          type: String,
          default: "",
        },
        dates: {
          type: String,
          default: "",
        },
        bullets: {
          type: [String],
          default: [],
        },
      },
    ],

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    suggestedRole: {
      type: String,
      default: "",
    },

    recommendations: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;