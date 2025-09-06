const express = require("express");
const router = express.Router();
const {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats,
} = require("../controllers/leadController");

// @route   GET /api/leads
// @desc    Get all leads with pagination, search, and filters
// @access  Public
router.get("/", getAllLeads);

// @route   GET /api/leads/stats
// @desc    Get lead statistics
// @access  Public
router.get("/stats", getLeadStats);

// @route   GET /api/leads/:id
// @desc    Get a single lead by ID
// @access  Public
router.get("/:id", getLeadById);

// @route   POST /api/leads
// @desc    Create a new lead
// @access  Public
router.post("/", createLead);

// @route   PUT /api/leads/:id
// @desc    Update a lead
// @access  Public
router.put("/:id", updateLead);

// @route   DELETE /api/leads/:id
// @desc    Delete a lead
// @access  Public
router.delete("/:id", deleteLead);

module.exports = router;
