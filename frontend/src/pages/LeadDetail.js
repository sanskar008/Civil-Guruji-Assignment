import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiEdit3,
  FiTrash2,
  FiMail,
  FiPhone,
  FiBriefcase,
  FiUser,
  FiCalendar,
  FiTag,
  FiDollarSign,
  FiMessageSquare,
  FiFileText,
  FiClock,
  FiTarget,
} from "react-icons/fi";
import { leadAPI } from "../services/api";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import Modal from "../components/UI/Modal";
import {
  formatDateTime,
  getStatusColor,
  getPriorityColor,
} from "../utils/helpers";

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const response = await leadAPI.getLead(id);
        setLead(response.data.data);
      } catch (error) {
        toast.error("Failed to load lead details");
        navigate("/leads");
      } finally {
        setLoading(false);
      }
    };

    fetchLead();
  }, [id, navigate]);

  const handleDelete = async () => {
    try {
      await leadAPI.deleteLead(id);
      toast.success("Lead deleted successfully");
      navigate("/leads");
    } catch (error) {
      toast.error("Failed to delete lead");
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading lead details..." />;
  }

  if (!lead) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-secondary-900">
          Lead not found
        </h2>
        <p className="text-secondary-600 mt-2">
          The lead you're looking for doesn't exist.
        </p>
        <Link to="/leads" className="btn-primary mt-4 inline-flex items-center">
          <FiArrowLeft className="h-4 w-4 mr-2" />
          Back to Leads
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate("/leads")}
            className="flex items-center text-secondary-600 hover:text-secondary-900 transition-colors duration-200"
          >
            <FiArrowLeft className="h-5 w-5 mr-2" />
            Back to Leads
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to={`/leads/${id}/edit`}
            className="btn-outline flex items-center"
          >
            <FiEdit3 className="h-4 w-4 mr-2" />
            Edit Lead
          </Link>

          <button
            onClick={() => setDeleteModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
          >
            <FiTrash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Lead Overview */}
      <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-primary-600 p-3 rounded-full">
                <FiUser className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-secondary-900">
                  {lead.firstName} {lead.lastName}
                </h1>
                <p className="text-secondary-600">
                  {lead.jobTitle} at {lead.company}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <FiMail className="h-5 w-5 text-secondary-500" />
                <a
                  href={`mailto:${lead.email}`}
                  className="text-secondary-700 hover:text-primary-600 transition-colors duration-200"
                >
                  {lead.email}
                </a>
              </div>

              <div className="flex items-center space-x-3">
                <FiPhone className="h-5 w-5 text-secondary-500" />
                <a
                  href={`tel:${lead.phone}`}
                  className="text-secondary-700 hover:text-primary-600 transition-colors duration-200"
                >
                  {lead.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-4 md:mt-0 md:ml-6 flex flex-col items-end space-y-2">
            <span className={`status-badge ${getStatusColor(lead.status)}`}>
              {lead.status}
            </span>
            <span className={`status-badge ${getPriorityColor(lead.priority)}`}>
              {lead.priority} Priority
            </span>
          </div>
        </div>
      </div>

      {/* Lead Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FiBriefcase className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Company Information
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-secondary-500">
                Company Name
              </label>
              <p className="text-secondary-900">{lead.company}</p>
            </div>

            {lead.jobTitle && (
              <div>
                <label className="text-sm font-medium text-secondary-500">
                  Job Title
                </label>
                <p className="text-secondary-900">{lead.jobTitle}</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-secondary-500">
                Area of Interest
              </label>
              <p className="text-secondary-900">{lead.interest}</p>
            </div>

            {lead.budget && lead.budget !== "Not Specified" && (
              <div>
                <label className="text-sm font-medium text-secondary-500">
                  Budget Range
                </label>
                <div className="flex items-center space-x-2">
                  <FiDollarSign className="h-4 w-4 text-green-600" />
                  <p className="text-secondary-900">{lead.budget}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lead Details */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FiTarget className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Lead Details
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-secondary-500">
                Lead Source
              </label>
              <p className="text-secondary-900">{lead.leadSource}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-secondary-500">
                Status
              </label>
              <p className="text-secondary-900">{lead.status}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-secondary-500">
                Priority
              </label>
              <p className="text-secondary-900">{lead.priority}</p>
            </div>

            {lead.assignedTo && (
              <div>
                <label className="text-sm font-medium text-secondary-500">
                  Assigned To
                </label>
                <p className="text-secondary-900">{lead.assignedTo}</p>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FiClock className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Timeline
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-secondary-500">
                Created
              </label>
              <div className="flex items-center space-x-2">
                <FiCalendar className="h-4 w-4 text-secondary-400" />
                <p className="text-secondary-900">
                  {formatDateTime(lead.createdAt)}
                </p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-secondary-500">
                Last Updated
              </label>
              <div className="flex items-center space-x-2">
                <FiCalendar className="h-4 w-4 text-secondary-400" />
                <p className="text-secondary-900">
                  {formatDateTime(lead.updatedAt)}
                </p>
              </div>
            </div>

            {lead.lastContactDate && (
              <div>
                <label className="text-sm font-medium text-secondary-500">
                  Last Contact
                </label>
                <div className="flex items-center space-x-2">
                  <FiCalendar className="h-4 w-4 text-secondary-400" />
                  <p className="text-secondary-900">
                    {formatDateTime(lead.lastContactDate)}
                  </p>
                </div>
              </div>
            )}

            {lead.nextFollowUp && (
              <div>
                <label className="text-sm font-medium text-secondary-500">
                  Next Follow-up
                </label>
                <div className="flex items-center space-x-2">
                  <FiCalendar className="h-4 w-4 text-orange-500" />
                  <p className="text-secondary-900">
                    {formatDateTime(lead.nextFollowUp)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FiFileText className="h-5 w-5 text-primary-600 mr-3" />
            <h2 className="text-lg font-semibold text-secondary-900">
              Additional Information
            </h2>
          </div>

          <div className="space-y-4">
            {lead.message && (
              <div>
                <label className="text-sm font-medium text-secondary-500 flex items-center">
                  <FiMessageSquare className="h-4 w-4 mr-2" />
                  Message
                </label>
                <div className="bg-secondary-50 p-3 rounded-lg mt-1">
                  <p className="text-secondary-700 whitespace-pre-wrap">
                    {lead.message}
                  </p>
                </div>
              </div>
            )}

            {lead.notes && (
              <div>
                <label className="text-sm font-medium text-secondary-500 flex items-center">
                  <FiFileText className="h-4 w-4 mr-2" />
                  Internal Notes
                </label>
                <div className="bg-yellow-50 p-3 rounded-lg mt-1 border border-yellow-200">
                  <p className="text-secondary-700 whitespace-pre-wrap">
                    {lead.notes}
                  </p>
                </div>
              </div>
            )}

            {lead.tags && lead.tags.length > 0 && (
              <div>
                <label className="text-sm font-medium text-secondary-500 flex items-center">
                  <FiTag className="h-4 w-4 mr-2" />
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {lead.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {!lead.message &&
              !lead.notes &&
              (!lead.tags || lead.tags.length === 0) && (
                <p className="text-secondary-500 italic">
                  No additional information available.
                </p>
              )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card bg-secondary-50 border-secondary-200">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">
          Quick Actions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href={`mailto:${lead.email}?subject=Follow up on your interest in ${lead.interest}`}
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-secondary-200 hover:border-primary-300 hover:shadow-md transition-all duration-200"
          >
            <div className="bg-blue-100 p-2 rounded-lg">
              <FiMail className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-secondary-900">Send Email</p>
              <p className="text-sm text-secondary-500">Compose email</p>
            </div>
          </a>

          <a
            href={`tel:${lead.phone}`}
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-secondary-200 hover:border-primary-300 hover:shadow-md transition-all duration-200"
          >
            <div className="bg-green-100 p-2 rounded-lg">
              <FiPhone className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-secondary-900">Call Lead</p>
              <p className="text-sm text-secondary-500">Make a call</p>
            </div>
          </a>

          <Link
            to={`/leads/${id}/edit`}
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-secondary-200 hover:border-primary-300 hover:shadow-md transition-all duration-200"
          >
            <div className="bg-purple-100 p-2 rounded-lg">
              <FiEdit3 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium text-secondary-900">Update Lead</p>
              <p className="text-sm text-secondary-500">Edit information</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Lead"
        size="small"
      >
        <div>
          <p className="text-secondary-600 mb-6">
            Are you sure you want to delete the lead for{" "}
            <span className="font-semibold">
              {lead.firstName} {lead.lastName}
            </span>{" "}
            from {lead.company}? This action cannot be undone.
          </p>

          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setDeleteModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              Delete Lead
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LeadDetail;
