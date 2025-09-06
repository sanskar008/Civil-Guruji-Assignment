import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiSave,
  FiArrowLeft,
  FiUser,
  FiBriefcase,
  FiMail,
} from "react-icons/fi";
import { leadAPI } from "../services/api";
import LoadingSpinner from "../components/UI/LoadingSpinner";

const LeadForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  // Load existing lead data for editing
  useEffect(() => {
    if (isEditing) {
      const fetchLead = async () => {
        try {
          const response = await leadAPI.getLead(id);
          reset(response.data.data);
        } catch (error) {
          toast.error("Failed to load lead data");
          navigate("/leads");
        } finally {
          setInitialLoading(false);
        }
      };
      fetchLead();
    }
  }, [id, isEditing, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (isEditing) {
        await leadAPI.updateLead(id, data);
        toast.success("Lead updated successfully!");
      } else {
        await leadAPI.createLead(data);
        toast.success("Lead created successfully!");
      }

      navigate("/leads");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.details?.[0] ||
        "An error occurred while saving the lead";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <LoadingSpinner text="Loading lead data..." />;
  }

  const leadSourceOptions = [
    "Website",
    "Social Media",
    "Referral",
    "Cold Call",
    "Event",
    "Advertisement",
    "Other",
  ];

  const statusOptions = [
    "New",
    "Contacted",
    "Qualified",
    "Proposal Sent",
    "Negotiation",
    "Closed Won",
    "Closed Lost",
  ];

  const interestOptions = [
    "Civil Engineering",
    "Construction Management",
    "Structural Design",
    "Project Planning",
    "Quality Control",
    "Other",
  ];

  const budgetOptions = [
    "< $10,000",
    "$10,000 - $50,000",
    "$50,000 - $100,000",
    "$100,000 - $500,000",
    "> $500,000",
    "Not Specified",
  ];

  const priorityOptions = ["Low", "Medium", "High", "Urgent"];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <button
            onClick={() => navigate("/leads")}
            className="flex items-center text-secondary-600 hover:text-secondary-900 transition-colors duration-200"
          >
            <FiArrowLeft className="h-5 w-5 mr-2" />
            Back to Leads
          </button>
        </div>

        <h1 className="text-3xl font-bold text-secondary-900">
          {isEditing ? "Edit Lead" : "Add New Lead"}
        </h1>
        <p className="text-secondary-600 mt-2">
          {isEditing
            ? "Update lead information"
            : "Capture a new lead for your sales pipeline"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Personal Information */}
        <div className="card">
          <div className="flex items-center mb-6">
            <FiUser className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-xl font-semibold text-secondary-900">
              Personal Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">First Name *</label>
              <input
                type="text"
                {...register("firstName", {
                  required: "First name is required",
                  maxLength: {
                    value: 50,
                    message: "First name cannot exceed 50 characters",
                  },
                })}
                className={`input-field ${
                  errors.firstName ? "border-red-500" : ""
                }`}
                placeholder="Enter first name"
              />
              {errors.firstName && (
                <p className="form-error">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                {...register("lastName", {
                  required: "Last name is required",
                  maxLength: {
                    value: 50,
                    message: "Last name cannot exceed 50 characters",
                  },
                })}
                className={`input-field ${
                  errors.lastName ? "border-red-500" : ""
                }`}
                placeholder="Enter last name"
              />
              {errors.lastName && (
                <p className="form-error">{errors.lastName.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="card">
          <div className="flex items-center mb-6">
            <FiMail className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-xl font-semibold text-secondary-900">
              Contact Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
                className={`input-field ${
                  errors.email ? "border-red-500" : ""
                }`}
                placeholder="Enter email address"
              />
              {errors.email && (
                <p className="form-error">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^[+]?[1-9][\d]{0,15}$/,
                    message: "Please enter a valid phone number",
                  },
                })}
                className={`input-field ${
                  errors.phone ? "border-red-500" : ""
                }`}
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <p className="form-error">{errors.phone.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Company Information */}
        <div className="card">
          <div className="flex items-center mb-6">
            <FiBriefcase className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-xl font-semibold text-secondary-900">
              Company Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                {...register("company", {
                  required: "Company name is required",
                  maxLength: {
                    value: 100,
                    message: "Company name cannot exceed 100 characters",
                  },
                })}
                className={`input-field ${
                  errors.company ? "border-red-500" : ""
                }`}
                placeholder="Enter company name"
              />
              {errors.company && (
                <p className="form-error">{errors.company.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Job Title</label>
              <input
                type="text"
                {...register("jobTitle", {
                  maxLength: {
                    value: 100,
                    message: "Job title cannot exceed 100 characters",
                  },
                })}
                className="input-field"
                placeholder="Enter job title"
              />
              {errors.jobTitle && (
                <p className="form-error">{errors.jobTitle.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Lead Details */}
        <div className="card">
          <h2 className="text-xl font-semibold text-secondary-900 mb-6">
            Lead Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="form-label">Lead Source *</label>
              <select
                {...register("leadSource", {
                  required: "Lead source is required",
                })}
                className={`input-field ${
                  errors.leadSource ? "border-red-500" : ""
                }`}
              >
                <option value="">Select lead source</option>
                {leadSourceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.leadSource && (
                <p className="form-error">{errors.leadSource.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Area of Interest *</label>
              <select
                {...register("interest", {
                  required: "Area of interest is required",
                })}
                className={`input-field ${
                  errors.interest ? "border-red-500" : ""
                }`}
              >
                <option value="">Select area of interest</option>
                {interestOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.interest && (
                <p className="form-error">{errors.interest.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Budget Range</label>
              <select {...register("budget")} className="input-field">
                <option value="">Select budget range</option>
                {budgetOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {isEditing && (
              <>
                <div>
                  <label className="form-label">Status</label>
                  <select {...register("status")} className="input-field">
                    {statusOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Priority</label>
                  <select {...register("priority")} className="input-field">
                    {priorityOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Assigned To</label>
                  <input
                    type="text"
                    {...register("assignedTo")}
                    className="input-field"
                    placeholder="Assign to team member"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Additional Information */}
        <div className="card">
          <h2 className="text-xl font-semibold text-secondary-900 mb-6">
            Additional Information
          </h2>

          <div className="space-y-6">
            <div>
              <label className="form-label">Message</label>
              <textarea
                {...register("message", {
                  maxLength: {
                    value: 500,
                    message: "Message cannot exceed 500 characters",
                  },
                })}
                rows={4}
                className={`input-field ${
                  errors.message ? "border-red-500" : ""
                }`}
                placeholder="Enter any additional message or requirements..."
              />
              {errors.message && (
                <p className="form-error">{errors.message.message}</p>
              )}
            </div>

            {isEditing && (
              <div>
                <label className="form-label">Notes</label>
                <textarea
                  {...register("notes", {
                    maxLength: {
                      value: 1000,
                      message: "Notes cannot exceed 1000 characters",
                    },
                  })}
                  rows={4}
                  className={`input-field ${
                    errors.notes ? "border-red-500" : ""
                  }`}
                  placeholder="Add internal notes about this lead..."
                />
                {errors.notes && (
                  <p className="form-error">{errors.notes.message}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-secondary-200">
          <button
            type="button"
            onClick={() => navigate("/leads")}
            className="btn-secondary"
            disabled={isSubmitting || loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary flex items-center"
            disabled={isSubmitting || loading}
          >
            {isSubmitting || loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                {isEditing ? "Updating..." : "Creating..."}
              </div>
            ) : (
              <>
                <FiSave className="h-4 w-4 mr-2" />
                {isEditing ? "Update Lead" : "Create Lead"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadForm;
