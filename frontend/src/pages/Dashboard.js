import React, { useState, useEffect } from "react";
import {
  FiTrendingUp,
  FiUsers,
  FiUserCheck,
  FiDollarSign,
  FiPhone,
  FiMail,
} from "react-icons/fi";
import { leadAPI } from "../services/api";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import { formatDate } from "../utils/helpers";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch stats and recent leads in parallel
        const [statsResponse, leadsResponse] = await Promise.all([
          leadAPI.getStats(),
          leadAPI.getLeads({
            limit: 5,
            sortBy: "createdAt",
            sortOrder: "desc",
          }),
        ]);

        setStats(statsResponse.data.data);
        setRecentLeads(leadsResponse.data.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const statCards = [
    {
      title: "Total Leads",
      value: stats?.overview?.totalLeads || 0,
      icon: FiUsers,
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      title: "New Leads",
      value: stats?.overview?.newLeads || 0,
      icon: FiTrendingUp,
      color: "bg-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      title: "Qualified Leads",
      value: stats?.overview?.qualifiedLeads || 0,
      icon: FiUserCheck,
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      title: "Closed Won",
      value: stats?.overview?.closedWonLeads || 0,
      icon: FiDollarSign,
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-700",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-secondary-900 mb-2">
          Lead Management Dashboard
        </h1>
        <p className="text-secondary-600">
          Monitor your lead generation and conversion performance
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className={`card hover:shadow-md transition-all duration-300 ${stat.bgColor} border-0`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${stat.textColor}`}>
                    {stat.title}
                  </p>
                  <p className={`text-3xl font-bold ${stat.textColor} mt-2`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Breakdown */}
        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">
            Lead Status Breakdown
          </h3>
          <div className="space-y-3">
            {stats?.statusBreakdown?.map((item, index) => (
              <div key={item._id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: [
                        "#3b82f6",
                        "#eab308",
                        "#10b981",
                        "#8b5cf6",
                        "#f97316",
                        "#059669",
                        "#dc2626",
                      ][index % 7],
                    }}
                  />
                  <span className="text-sm text-secondary-700">{item._id}</span>
                </div>
                <span className="text-sm font-medium text-secondary-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Sources */}
        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">
            Lead Sources
          </h3>
          <div className="space-y-3">
            {stats?.sourceBreakdown?.map((item, index) => (
              <div key={item._id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: [
                        "#6366f1",
                        "#ec4899",
                        "#14b8a6",
                        "#f59e0b",
                        "#ef4444",
                        "#8b5cf6",
                        "#10b981",
                      ][index % 7],
                    }}
                  />
                  <span className="text-sm text-secondary-700">{item._id}</span>
                </div>
                <span className="text-sm font-medium text-secondary-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-secondary-900">
            Recent Leads
          </h3>
          <a
            href="/leads"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View All Leads →
          </a>
        </div>

        {recentLeads.length === 0 ? (
          <div className="text-center py-8">
            <FiUsers className="h-12 w-12 text-secondary-300 mx-auto mb-4" />
            <p className="text-secondary-500">
              No leads yet. Create your first lead!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-secondary-200">
                  <th className="pb-3 text-sm font-medium text-secondary-500">
                    Name
                  </th>
                  <th className="pb-3 text-sm font-medium text-secondary-500">
                    Company
                  </th>
                  <th className="pb-3 text-sm font-medium text-secondary-500">
                    Contact
                  </th>
                  <th className="pb-3 text-sm font-medium text-secondary-500">
                    Status
                  </th>
                  <th className="pb-3 text-sm font-medium text-secondary-500">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="space-y-2">
                {recentLeads.map((lead, index) => (
                  <tr
                    key={lead._id}
                    className="border-b border-secondary-100 hover:bg-secondary-50 transition-colors duration-150"
                  >
                    <td className="py-3">
                      <div>
                        <p className="font-medium text-secondary-900">
                          {lead.firstName} {lead.lastName}
                        </p>
                        <p className="text-sm text-secondary-500">
                          {lead.jobTitle}
                        </p>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="text-secondary-900">{lead.company}</span>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center space-x-2">
                          <FiMail className="h-4 w-4 text-secondary-400" />
                          <span className="text-sm text-secondary-600">
                            {lead.email}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FiPhone className="h-4 w-4 text-secondary-400" />
                          <span className="text-sm text-secondary-600">
                            {lead.phone}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`status-badge status-${lead.status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-secondary-600">
                        {formatDate(lead.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="/leads/new"
          className="card hover:shadow-md transition-all duration-300 bg-primary-50 border-primary-200 text-center group"
        >
          <div className="flex flex-col items-center">
            <div className="bg-primary-600 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform duration-200">
              <FiUsers className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-primary-900">Add New Lead</h4>
            <p className="text-sm text-primary-700">Capture a new lead</p>
          </div>
        </a>

        <a
          href="/leads?status=New"
          className="card hover:shadow-md transition-all duration-300 bg-green-50 border-green-200 text-center group"
        >
          <div className="flex flex-col items-center">
            <div className="bg-green-600 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform duration-200">
              <FiTrendingUp className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-green-900">New Leads</h4>
            <p className="text-sm text-green-700">View uncontacted leads</p>
          </div>
        </a>

        <a
          href="/leads?status=Qualified"
          className="card hover:shadow-md transition-all duration-300 bg-purple-50 border-purple-200 text-center group"
        >
          <div className="flex flex-col items-center">
            <div className="bg-purple-600 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform duration-200">
              <FiUserCheck className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-purple-900">Qualified Leads</h4>
            <p className="text-sm text-purple-700">
              Follow up on qualified leads
            </p>
          </div>
        </a>
      </div>
    </div>
  );
};

export default Dashboard;
