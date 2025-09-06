const Lead = require("../models/Lead");
const Joi = require("joi");

// Validation schema
const leadValidationSchema = Joi.object({
  firstName: Joi.string().trim().max(50).required().messages({
    "string.empty": "First name is required",
    "string.max": "First name cannot exceed 50 characters",
  }),
  lastName: Joi.string().trim().max(50).required().messages({
    "string.empty": "Last name is required",
    "string.max": "Last name cannot exceed 50 characters",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Please enter a valid email address",
    "string.empty": "Email is required",
  }),
  phone: Joi.string()
    .pattern(/^[\+]?[1-9][\d]{0,15}$/)
    .required()
    .messages({
      "string.pattern.base": "Please enter a valid phone number",
      "string.empty": "Phone number is required",
    }),
  company: Joi.string().trim().max(100).required().messages({
    "string.empty": "Company name is required",
    "string.max": "Company name cannot exceed 100 characters",
  }),
  jobTitle: Joi.string().trim().max(100).optional(),
  leadSource: Joi.string()
    .valid(
      "Website",
      "Social Media",
      "Referral",
      "Cold Call",
      "Event",
      "Advertisement",
      "Other"
    )
    .required(),
  status: Joi.string()
    .valid(
      "New",
      "Contacted",
      "Qualified",
      "Proposal Sent",
      "Negotiation",
      "Closed Won",
      "Closed Lost"
    )
    .optional(),
  interest: Joi.string()
    .valid(
      "Civil Engineering",
      "Construction Management",
      "Structural Design",
      "Project Planning",
      "Quality Control",
      "Other"
    )
    .required(),
  budget: Joi.string()
    .valid(
      "< $10,000",
      "$10,000 - $50,000",
      "$50,000 - $100,000",
      "$100,000 - $500,000",
      "> $500,000",
      "Not Specified"
    )
    .optional(),
  message: Joi.string().trim().max(500).optional(),
  notes: Joi.string().trim().max(1000).optional(),
  assignedTo: Joi.string().trim().max(50).optional(),
  priority: Joi.string().valid("Low", "Medium", "High", "Urgent").optional(),
  tags: Joi.array().items(Joi.string().trim()).optional(),
});

// Get all leads with pagination, search, and filters
const getAllLeads = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      leadSource = "",
      interest = "",
      priority = "",
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Build query object
    const query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { jobTitle: { $regex: search, $options: "i" } },
      ];
    }

    // Filters
    if (status) query.status = status;
    if (leadSource) query.leadSource = leadSource;
    if (interest) query.interest = interest;
    if (priority) query.priority = priority;

    // Sort object
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Execute query with pagination
    const leads = await Lead.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const total = await Lead.countDocuments(query);

    res.json({
      success: true,
      data: leads,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalLeads: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching leads:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching leads",
      error: error.message,
    });
  }
};

// Get a single lead by ID
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    res.json({
      success: true,
      data: lead,
    });
  } catch (error) {
    console.error("Error fetching lead:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching lead",
      error: error.message,
    });
  }
};

// Create a new lead
const createLead = async (req, res) => {
  try {
    // Validate input
    const { error, value } = leadValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        details: error.details.map((detail) => detail.message),
      });
    }

    // Check if email already exists
    const existingLead = await Lead.findOne({ email: value.email });
    if (existingLead) {
      return res.status(409).json({
        success: false,
        message: "A lead with this email already exists",
      });
    }

    // Create new lead
    const lead = new Lead(value);
    await lead.save();

    res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Error creating lead:", error);
    res.status(500).json({
      success: false,
      message: "Error creating lead",
      error: error.message,
    });
  }
};

// Update a lead
const updateLead = async (req, res) => {
  try {
    // Validate input
    const { error, value } = leadValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        details: error.details.map((detail) => detail.message),
      });
    }

    // Check if email already exists (excluding current lead)
    if (value.email) {
      const existingLead = await Lead.findOne({
        email: value.email,
        _id: { $ne: req.params.id },
      });
      if (existingLead) {
        return res.status(409).json({
          success: false,
          message: "A lead with this email already exists",
        });
      }
    }

    const lead = await Lead.findByIdAndUpdate(req.params.id, value, {
      new: true,
      runValidators: true,
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    res.json({
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Error updating lead:", error);
    res.status(500).json({
      success: false,
      message: "Error updating lead",
      error: error.message,
    });
  }
};

// Delete a lead
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    res.json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting lead:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting lead",
      error: error.message,
    });
  }
};

// Get lead statistics
const getLeadStats = async (req, res) => {
  try {
    const stats = await Lead.aggregate([
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          newLeads: { $sum: { $cond: [{ $eq: ["$status", "New"] }, 1, 0] } },
          contactedLeads: {
            $sum: { $cond: [{ $eq: ["$status", "Contacted"] }, 1, 0] },
          },
          qualifiedLeads: {
            $sum: { $cond: [{ $eq: ["$status", "Qualified"] }, 1, 0] },
          },
          closedWonLeads: {
            $sum: { $cond: [{ $eq: ["$status", "Closed Won"] }, 1, 0] },
          },
          closedLostLeads: {
            $sum: { $cond: [{ $eq: ["$status", "Closed Lost"] }, 1, 0] },
          },
        },
      },
    ]);

    const statusBreakdown = await Lead.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const sourceBreakdown = await Lead.aggregate([
      {
        $group: {
          _id: "$leadSource",
          count: { $sum: 1 },
        },
      },
    ]);

    const interestBreakdown = await Lead.aggregate([
      {
        $group: {
          _id: "$interest",
          count: { $sum: 1 },
        },
      },
    ]);

    // Recent leads (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentLeads = await Lead.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalLeads: 0,
          newLeads: 0,
          contactedLeads: 0,
          qualifiedLeads: 0,
          closedWonLeads: 0,
          closedLostLeads: 0,
        },
        statusBreakdown,
        sourceBreakdown,
        interestBreakdown,
        recentLeads,
      },
    });
  } catch (error) {
    console.error("Error fetching lead statistics:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching lead statistics",
      error: error.message,
    });
  }
};

module.exports = {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats,
};
