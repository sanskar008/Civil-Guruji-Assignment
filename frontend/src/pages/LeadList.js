import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiDownload,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiMail,
  FiPhone,
  FiX,
} from "react-icons/fi";
import { leadAPI } from "../services/api";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import Pagination from "../components/UI/Pagination";
import Modal from "../components/UI/Modal";
import {
  formatDate,
  getStatusColor,
  getPriorityColor,
  exportToCSV,
  debounce,
} from "../utils/helpers";

const LeadList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, lead: null });

  // Filter states
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || ""
  );
  const [sourceFilter, setSourceFilter] = useState(
    searchParams.get("source") || ""
  );
  const [interestFilter, setInterestFilter] = useState(
    searchParams.get("interest") || ""
  );
  const [priorityFilter, setPriorityFilter] = useState(
    searchParams.get("priority") || ""
  );

  // Pagination states
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page")) || 1
  );
  const [itemsPerPage, setItemsPerPage] = useState(
    parseInt(searchParams.get("limit")) || 10
  );
  const [sortBy, setSortBy] = useState(
    searchParams.get("sortBy") || "createdAt"
  );
  const [sortOrder, setSortOrder] = useState(
    searchParams.get("sortOrder") || "desc"
  );

  // Debounced search
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        setCurrentPage(1);
        fetchLeads();
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const fetchLeads = async () => {
    try {
      setLoading(true);

      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        status: statusFilter,
        leadSource: sourceFilter,
        interest: interestFilter,
        priority: priorityFilter,
        sortBy,
        sortOrder,
      };

      // Update URL params
      const newSearchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value) newSearchParams.set(key, value.toString());
      });
      setSearchParams(newSearchParams);

      const response = await leadAPI.getLeads(params);
      setLeads(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error("Failed to fetch leads");
      console.error("Error fetching leads:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentPage,
    itemsPerPage,
    statusFilter,
    sourceFilter,
    interestFilter,
    priorityFilter,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    if (searchTerm !== (searchParams.get("search") || "")) {
      debouncedSearch(searchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, debouncedSearch]);

  const handleDelete = async (lead) => {
    try {
      await leadAPI.deleteLead(lead._id);
      toast.success("Lead deleted successfully");
      setDeleteModal({ isOpen: false, lead: null });
      fetchLeads();
    } catch (error) {
      toast.error("Failed to delete lead");
    }
  };

  const handleExport = async () => {
    try {
      // Fetch all leads for export
      const response = await leadAPI.getLeads({
        limit: 1000,
        search: searchTerm,
        status: statusFilter,
        leadSource: sourceFilter,
        interest: interestFilter,
        priority: priorityFilter,
      });

      exportToCSV(
        response.data.data,
        `leads-${new Date().toISOString().split("T")[0]}.csv`
      );
      toast.success("Leads exported successfully");
    } catch (error) {
      toast.error("Failed to export leads");
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setSourceFilter("");
    setInterestFilter("");
    setPriorityFilter("");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm ||
    statusFilter ||
    sourceFilter ||
    interestFilter ||
    priorityFilter;

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  if (loading && currentPage === 1) {
    return <LoadingSpinner text="Loading leads..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">
            Lead Management
          </h1>
          <p className="text-secondary-600 mt-1">
            Manage and track your sales leads
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            className="btn-outline flex items-center"
            disabled={leads.length === 0}
          >
            <FiDownload className="h-4 w-4 mr-2" />
            Export
          </button>

          <Link to="/leads/new" className="btn-primary flex items-center">
            <FiPlus className="h-4 w-4 mr-2" />
            Add Lead
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Proposal Sent">Proposal Sent</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Closed Won">Closed Won</option>
              <option value="Closed Lost">Closed Lost</option>
            </select>
          </div>

          {/* Source Filter */}
          <div>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Sources</option>
              <option value="Website">Website</option>
              <option value="Social Media">Social Media</option>
              <option value="Referral">Referral</option>
              <option value="Cold Call">Cold Call</option>
              <option value="Event">Event</option>
              <option value="Advertisement">Advertisement</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Interest Filter */}
          <div>
            <select
              value={interestFilter}
              onChange={(e) => setInterestFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Interests</option>
              <option value="Civil Engineering">Civil Engineering</option>
              <option value="Construction Management">
                Construction Management
              </option>
              <option value="Structural Design">Structural Design</option>
              <option value="Project Planning">Project Planning</option>
              <option value="Quality Control">Quality Control</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-secondary-200">
            <div className="flex items-center space-x-2">
              <FiFilter className="h-4 w-4 text-secondary-500" />
              <span className="text-sm text-secondary-600">
                Active filters:
              </span>
              {searchTerm && (
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs">
                  Search: {searchTerm}
                </span>
              )}
              {statusFilter && (
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs">
                  Status: {statusFilter}
                </span>
              )}
              {sourceFilter && (
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs">
                  Source: {sourceFilter}
                </span>
              )}
              {interestFilter && (
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs">
                  Interest: {interestFilter}
                </span>
              )}
              {priorityFilter && (
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs">
                  Priority: {priorityFilter}
                </span>
              )}
            </div>

            <button
              onClick={clearFilters}
              className="flex items-center text-secondary-500 hover:text-secondary-700 text-sm"
            >
              <FiX className="h-4 w-4 mr-1" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="card p-0">
        {loading ? (
          <div className="p-8">
            <LoadingSpinner size="small" text="Loading leads..." />
          </div>
        ) : leads.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-secondary-300 mb-4">
              <FiSearch className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-secondary-900 mb-2">
              No leads found
            </h3>
            <p className="text-secondary-500 mb-6">
              {hasActiveFilters
                ? "Try adjusting your search criteria or filters."
                : "Get started by adding your first lead."}
            </p>
            {!hasActiveFilters && (
              <Link
                to="/leads/new"
                className="btn-primary inline-flex items-center"
              >
                <FiPlus className="h-4 w-4 mr-2" />
                Add Your First Lead
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="table-container">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("firstName")}
                    >
                      <div className="flex items-center">
                        Name
                        {sortBy === "firstName" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("company")}
                    >
                      <div className="flex items-center">
                        Company
                        {sortBy === "company" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th className="table-header-cell">Contact</th>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("status")}
                    >
                      <div className="flex items-center">
                        Status
                        {sortBy === "status" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("leadSource")}
                    >
                      <div className="flex items-center">
                        Source
                        {sortBy === "leadSource" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("priority")}
                    >
                      <div className="flex items-center">
                        Priority
                        {sortBy === "priority" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th
                      className="table-header-cell cursor-pointer hover:bg-secondary-100"
                      onClick={() => handleSort("createdAt")}
                    >
                      <div className="flex items-center">
                        Created
                        {sortBy === "createdAt" && (
                          <span className="ml-1 text-primary-600">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </div>
                    </th>
                    <th className="table-header-cell">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="table-row">
                      <td className="table-cell">
                        <div>
                          <Link
                            to={`/leads/${lead._id}`}
                            className="font-medium text-secondary-900 hover:text-primary-600"
                          >
                            {lead.firstName} {lead.lastName}
                          </Link>
                          {lead.jobTitle && (
                            <div className="text-sm text-secondary-500">
                              {lead.jobTitle}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="font-medium text-secondary-900">
                          {lead.company}
                        </div>
                        <div className="text-sm text-secondary-500">
                          {lead.interest}
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="space-y-1">
                          <div className="flex items-center text-sm text-secondary-600">
                            <FiMail className="h-3 w-3 mr-2" />
                            <a
                              href={`mailto:${lead.email}`}
                              className="hover:text-primary-600"
                            >
                              {lead.email}
                            </a>
                          </div>
                          <div className="flex items-center text-sm text-secondary-600">
                            <FiPhone className="h-3 w-3 mr-2" />
                            <a
                              href={`tel:${lead.phone}`}
                              className="hover:text-primary-600"
                            >
                              {lead.phone}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span
                          className={`status-badge ${getStatusColor(
                            lead.status
                          )}`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="text-sm text-secondary-600">
                          {lead.leadSource}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span
                          className={`status-badge ${getPriorityColor(
                            lead.priority
                          )}`}
                        >
                          {lead.priority}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="text-sm text-secondary-600">
                          {formatDate(lead.createdAt)}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/leads/${lead._id}`}
                            className="p-1 text-secondary-500 hover:text-primary-600 transition-colors duration-200"
                            title="View details"
                          >
                            <FiEye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/leads/${lead._id}/edit`}
                            className="p-1 text-secondary-500 hover:text-primary-600 transition-colors duration-200"
                            title="Edit lead"
                          >
                            <FiEdit3 className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() =>
                              setDeleteModal({ isOpen: true, lead })
                            }
                            className="p-1 text-secondary-500 hover:text-red-600 transition-colors duration-200"
                            title="Delete lead"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalLeads}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={(newLimit) => {
                setItemsPerPage(newLimit);
                setCurrentPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, lead: null })}
        title="Delete Lead"
        size="small"
      >
        {deleteModal.lead && (
          <div>
            <p className="text-secondary-600 mb-6">
              Are you sure you want to delete the lead for{" "}
              <span className="font-semibold">
                {deleteModal.lead.firstName} {deleteModal.lead.lastName}
              </span>{" "}
              from {deleteModal.lead.company}? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, lead: null })}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal.lead)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
              >
                Delete Lead
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LeadList;
