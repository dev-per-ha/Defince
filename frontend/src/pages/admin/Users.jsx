import React, { useEffect, useState } from "react";
import API from "../../services/api";

import {
  Users as UsersIcon,
  UserCheck,
  Mail,
  CheckCircle,
  Clock,
  TrendingUp,
  Search,
  ChevronLeft,
  ChevronRight,
  Building2,
  GraduationCap,
  UserX,
  FileText,
} from "lucide-react";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(null);

  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();

    const savedState = localStorage.getItem("sidebarCollapsed");

    if (savedState !== null) {
      setSidebarCollapsed(savedState === "true");
    }

    const handleSidebarToggle = (event) => {
      setSidebarCollapsed(event.detail?.collapsed || false);
    };

    window.addEventListener("sidebarToggle", handleSidebarToggle);

    return () =>
      window.removeEventListener("sidebarToggle", handleSidebarToggle);
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    setActionLoading(`delete-${id}`);

    try {
      await API.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const approveUser = async (id) => {
    setActionLoading(`approve-${id}`);

    try {
      await API.put(`/admin/users/${id}`, {
        status: "approved",
      });

      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  // FILTER USERS
  const filtered =
    filter === "all" ? users : users.filter((u) => u.role === filter);

  // SEARCH
  const searchedUsers = searchTerm
    ? filtered.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filtered;

  // PAGINATION
  const totalPages = Math.ceil(searchedUsers.length / itemsPerPage);

  const paginatedUsers = searchedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // STATS
  const stats = {
    total: users.length,
    students: users.filter((u) => u.role === "student").length,
    companies: users.filter((u) => u.role === "company").length,
    universities: users.filter((u) => u.role === "university").length,
    advisors: users.filter((u) => u.role === "advisor").length,
    supervisors: users.filter((u) => u.role === "supervisor").length,
    pending: users.filter((u) => u.status !== "approved").length,
    approved: users.filter((u) => u.status === "approved").length,
  };

  // ROLE BADGE
  const getRoleBadge = (role) => {
    const configs = {
      student: {
        bg: "bg-[#00c4cf]/15",
        text: "text-[#00c4cf]",
        border: "border-[#00c4cf]/20",
        icon: <UsersIcon size={10} />,
      },

      company: {
        bg: "bg-[#fec20f]/15",
        text: "text-[#fec20f]",
        border: "border-[#fec20f]/20",
        icon: <Building2 size={10} />,
      },

      university: {
        bg: "bg-white/10",
        text: "text-white/70",
        border: "border-white/10",
        icon: <GraduationCap size={10} />,
      },

      advisor: {
        bg: "bg-purple-500/15",
        text: "text-purple-300",
        border: "border-purple-500/20",
        icon: <UserCheck size={10} />,
      },

      supervisor: {
        bg: "bg-emerald-500/15",
        text: "text-emerald-300",
        border: "border-emerald-500/20",
        icon: <UserCheck size={10} />,
      },
    };

    return (
      configs[role] || {
        bg: "bg-gray-500/15",
        text: "text-gray-300",
        border: "border-gray-500/20",
        icon: <UsersIcon size={10} />,
      }
    );
  };

  return (
    <div
      className={`
        min-h-screen bg-gradient-to-br from-[#1a1c4e] to-[#232558]
        transition-all duration-300
        ${sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"}
      `}
    >
      <div className="p-3 sm:p-4 md:p-5 lg:p-6">
        <div className="w-full rounded-3xl border border-white/10 bg-[#232558]/50 backdrop-blur-sm overflow-hidden shadow-2xl">
          {/* HEADER */}
          <div className="p-4 md:p-5 lg:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-[#00a8b5] to-[#00848c]">
                  <UsersIcon size={20} className="text-white" />
                </div>

                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-white">
                    User Management
                  </h1>

                  <p className="text-white/40 text-sm">
                    Manage all users in the platform
                  </p>
                </div>
              </div>

              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2">
                  <TrendingUp size={15} className="text-[#00c4cf]" />

                  <span className="text-white/70 text-sm">
                    {stats.total} Total Users
                  </span>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
              <StatCard
                title="Total"
                value={stats.total}
                icon={<UsersIcon size={12} />}
              />

              <StatCard
                title="Students"
                value={stats.students}
                icon={<UsersIcon size={12} />}
              />

              <StatCard
                title="Companies"
                value={stats.companies}
                icon={<Building2 size={12} />}
              />

              <StatCard
                title="Universities"
                value={stats.universities}
                icon={<GraduationCap size={12} />}
              />

              <StatCard
                title="Advisors"
                value={stats.advisors}
                icon={<UserCheck size={12} />}
              />

              <StatCard
                title="Supervisors"
                value={stats.supervisors}
                icon={<UserCheck size={12} />}
              />

              <StatCard
                title="Pending"
                value={stats.pending}
                icon={<Clock size={12} />}
              />

              <StatCard
                title="Approved"
                value={stats.approved}
                icon={<CheckCircle size={12} />}
              />
            </div>

            {/* SEARCH + FILTER */}
            <div className="flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
              {/* SEARCH */}
              <div className="relative w-full xl:max-w-sm">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                />

                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-[#00c4cf]/40"
                />
              </div>

              {/* FILTERS */}
              <div className="flex flex-wrap gap-2">
                {[
                  "all",
                  "student",
                  "company",
                  "university",
                  "advisor",
                  "supervisor",
                ].map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setFilter(r);
                      setCurrentPage(1);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                      filter === r
                        ? "bg-gradient-to-r from-[#00a8b5] to-[#00848c] text-white"
                        : "bg-white/5 text-white/60 hover:bg-white/10"
                    }`}
                  >
                    {r === "all" ? "All Users" : r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ================= DESKTOP TABLE ================= */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full min-w-[950px] text-sm">
              <thead className="bg-white/5 border-y border-white/10">
                <tr>
                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    User
                  </th>

                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    Email
                  </th>

                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    Role
                  </th>

                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    File
                  </th>

                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    Status
                  </th>

                  <th className="px-4 py-3 text-left text-white/50 uppercase text-[11px]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-white/40">
                      No users found
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => {
                    const roleBadge = getRoleBadge(u.role);

                    const isLoading =
                      actionLoading === `approve-${u._id}` ||
                      actionLoading === `delete-${u._id}`;

                    return (
                      <tr
                        key={u._id}
                        className="border-b border-white/5 hover:bg-white/[0.04]"
                      >
                        {/* USER */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00a8b5]/30 to-[#fec20f]/20 flex items-center justify-center">
                              <span className="text-white font-bold">
                                {u.name?.[0]?.toUpperCase() || "U"}
                              </span>
                            </div>

                            <div>
                              <p className="text-white font-medium">
                                {u.name}
                              </p>

                              <p className="text-white/40 text-xs">
                                ID: {u._id?.slice(0, 8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* EMAIL */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <Mail size={13} className="text-white/40" />

                            <span className="text-white/70 break-all">
                              {u.email}
                            </span>
                          </div>
                        </td>

                        {/* ROLE */}
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}
                          >
                            {roleBadge.icon}
                            {u.role}
                          </span>
                        </td>

                       {/* FILE */}
<td className="px-4 py-4">
  {u.file || u.cv || u.document ? (
    <a
      href={`http://localhost:5000/${
        u.file || u.cv || u.document
      }`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white text-xs transition-all"
    >
      <FileText size={12} />
      View File
    </a>
  ) : (
    <span className="text-white/30 text-xs">
      No File
    </span>
  )}
</td>

                        {/* STATUS */}
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium ${
                              u.status === "approved"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                                : "bg-orange-500/15 text-orange-300 border border-orange-500/20"
                            }`}
                          >
                            {u.status === "approved" ? (
                              <CheckCircle size={10} />
                            ) : (
                              <Clock size={10} />
                            )}

                            {u.status}
                          </span>
                        </td>

                        {/* ACTIONS */}
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            {u.status !== "approved" && (
                              <button
                                onClick={() => approveUser(u._id)}
                                disabled={isLoading}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-xs transition-all"
                              >
                                Approve
                              </button>
                            )}

                            <button
                              onClick={() => deleteUser(u._id)}
                              disabled={isLoading}
                              className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white text-xs transition-all"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ================= MOBILE CARDS ================= */}
          <div className="lg:hidden p-4 space-y-4">
            {paginatedUsers.length === 0 ? (
              <div className="text-center text-white/40 py-10">
                No users found
              </div>
            ) : (
              paginatedUsers.map((u) => {
                const roleBadge = getRoleBadge(u.role);

                return (
                  <div
                    key={u._id}
                    className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4"
                  >
                    {/* TOP */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00a8b5]/30 to-[#fec20f]/20 flex items-center justify-center">
                        <span className="text-white font-bold">
                          {u.name?.[0]?.toUpperCase() || "U"}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-white font-semibold truncate">
                          {u.name}
                        </h3>

                        <p className="text-white/50 text-sm break-all">
                          {u.email}
                        </p>
                      </div>
                    </div>

                    {/* ROLE + STATUS */}
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium border ${roleBadge.bg} ${roleBadge.text} ${roleBadge.border}`}
                      >
                        {roleBadge.icon}
                        {u.role}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-medium ${
                          u.status === "approved"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20"
                            : "bg-orange-500/15 text-orange-300 border border-orange-500/20"
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>

                    {/* FILE */}
<div>
  {u.file || u.cv || u.document ? (
    <a
      href={`http://localhost:5000/${
        u.file || u.cv || u.document
      }`}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white text-sm transition-all"
    >
      <FileText size={14} />
      View Uploaded File
    </a>
  ) : (
    <div className="text-white/30 text-sm">
      No uploaded file
    </div>
  )}
</div>

                    {/* ACTIONS */}
                    <div className="flex gap-2">
                      {u.status !== "approved" && (
                        <button
                          onClick={() => approveUser(u._id)}
                          className="flex-1 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-sm transition-all"
                        >
                          Approve
                        </button>
                      )}

                      <button
                        onClick={() => deleteUser(u._id)}
                        className="flex-1 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white text-sm transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 p-4 border-t border-white/10 bg-white/5">
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30"
              >
                <ChevronLeft size={14} className="text-white/60" />
              </button>

              <div className="flex items-center gap-1">
                {Array.from(
                  { length: Math.min(5, totalPages) },
                  (_, i) => {
                    let pageNum;

                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-lg text-xs font-medium ${
                          currentPage === pageNum
                            ? "bg-gradient-to-r from-[#00a8b5] to-[#00848c] text-white"
                            : "text-white/50 hover:bg-white/10"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(totalPages, prev + 1)
                  )
                }
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30"
              >
                <ChevronRight size={14} className="text-white/60" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ================= STAT CARD ================= */

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="group bg-white/5 border border-white/10 rounded-2xl p-3 text-center hover:bg-white/10 transition-all duration-300">
      <div className="flex items-center justify-center gap-1.5 mb-1">
        <div className="text-white/40">{icon}</div>

        <p className="text-xl font-bold text-white">
          {value?.toLocaleString() || 0}
        </p>
      </div>

      <p className="text-[9px] uppercase tracking-wider text-white/40 font-medium">
        {title}
      </p>
    </div>
  );
};

export default Users;