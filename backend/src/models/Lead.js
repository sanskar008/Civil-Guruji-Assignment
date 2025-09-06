const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxlength: [50, "First name cannot exceed 50 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      maxlength: [50, "Last name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[\+]?[1-9][\d]{0,15}$/, "Please enter a valid phone number"],
    },
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    jobTitle: {
      type: String,
      trim: true,
      maxlength: [100, "Job title cannot exceed 100 characters"],
    },
    leadSource: {
      type: String,
      required: [true, "Lead source is required"],
      enum: {
        values: [
          "Website",
          "Social Media",
          "Referral",
          "Cold Call",
          "Event",
          "Advertisement",
          "Other",
        ],
        message: "{VALUE} is not a valid lead source",
      },
    },
    status: {
      type: String,
      default: "New",
      enum: {
        values: [
          "New",
          "Contacted",
          "Qualified",
          "Proposal Sent",
          "Negotiation",
          "Closed Won",
          "Closed Lost",
        ],
        message: "{VALUE} is not a valid status",
      },
    },
    interest: {
      type: String,
      required: [true, "Area of interest is required"],
      enum: {
        values: [
          "Civil Engineering",
          "Construction Management",
          "Structural Design",
          "Project Planning",
          "Quality Control",
          "Other",
        ],
        message: "{VALUE} is not a valid interest area",
      },
    },
    budget: {
      type: String,
      enum: {
        values: [
          "< $10,000",
          "$10,000 - $50,000",
          "$50,000 - $100,000",
          "$100,000 - $500,000",
          "> $500,000",
          "Not Specified",
        ],
        message: "{VALUE} is not a valid budget range",
      },
      default: "Not Specified",
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, "Message cannot exceed 500 characters"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    assignedTo: {
      type: String,
      trim: true,
      maxlength: [50, "Assigned to cannot exceed 50 characters"],
    },
    lastContactDate: {
      type: Date,
    },
    nextFollowUp: {
      type: Date,
    },
    priority: {
      type: String,
      enum: {
        values: ["Low", "Medium", "High", "Urgent"],
        message: "{VALUE} is not a valid priority level",
      },
      default: "Medium",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for full name
leadSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Index for search functionality
leadSchema.index({
  firstName: "text",
  lastName: "text",
  email: "text",
  company: "text",
  jobTitle: "text",
});

// Index for performance
leadSchema.index({ email: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ leadSource: 1 });
leadSchema.index({ createdAt: -1 });

// Pre-save middleware to set lastContactDate
leadSchema.pre("save", function (next) {
  if (this.isModified("status") && this.status !== "New") {
    this.lastContactDate = new Date();
  }
  next();
});

module.exports = mongoose.model("Lead", leadSchema);
