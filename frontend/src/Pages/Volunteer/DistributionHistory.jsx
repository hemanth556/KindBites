import ModalPresence from "../../Components/Common/ModalPresence";
import { useDistributionHistoryQuery } from "../../features/donations/donationsApi";
import { useEffect, useState } from "react";
import {
  History,
  Users,
  Package,
  Search,
  MapPin,
  CheckCircle,
  Eye,
  X,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const statusStyles = {
  DISTRIBUTED: "bg-green-100 text-green-700",
  PARTIALLY_DISTRIBUTED: "bg-yellow-100 text-yellow-700",
  NOT_DISTRIBUTED: "bg-gray-100 text-gray-700",
};

const statusLabels = {
  DISTRIBUTED: "Completed",
  PARTIALLY_DISTRIBUTED: "Partially Distributed",
  NOT_DISTRIBUTED: "Not Distributed",
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function DistributionHistory() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);


  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const query = useDistributionHistoryQuery({
    page,
    limit,
    search: debouncedSearch,
    status: filter === "All" ? undefined : filter,
  });
  const records = query.currentData?.records || [];
  const pagination = query.currentData?.pagination || { currentPage: page, limit, totalRecords: 0, totalPages: 0 };
  const summary = query.currentData?.summary || { totalRecords: 0, totalServings: 0, totalPeople: 0, completedRecords: 0 };
  const loading = query.isFetching;
  const error = query.error && (query.error.data?.message || "Unable to load distribution history.");

  const stats = [
      {
        title: "Distribution Records",
        value: summary.totalRecords,
        icon: History,
        color: "bg-blue-100 text-blue-600",
      },
      {
        title: "Servings Distributed",
        value: summary.totalServings,
        icon: Package,
        color: "bg-green-100 text-green-600",
      },
      {
        title: "People Served (Recorded)",
        value: summary.totalPeople,
        icon: Users,
        color: "bg-purple-100 text-purple-600",
      },
      {
        title: "Completed Distributions",
        value: summary.completedRecords,
        icon: CheckCircle,
        color: "bg-orange-100 text-orange-600",
      },
    ];

  const handleFilterChange = (value) => {
    setFilter(value);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = setPage;
  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Distribution History
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Track your completed food distributions and the impact you've made.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-800">
                    {stat.value.toLocaleString("en-IN")}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Impact Banner */}
      <div className="rounded-xl bg-green-600 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white/20 p-3">
            <Utensils size={25} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Your contribution matters!
            </h2>

            <p className="mt-1 text-sm text-green-100">
              You've recorded {summary.totalPeople.toLocaleString("en-IN")} people
              served through food distribution. Keep making a difference.
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search food, donor or location..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-green-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "All", value: "All" },
              { label: "Completed", value: "DISTRIBUTED" },
              {
                label: "Partially Distributed",
                value: "PARTIALLY_DISTRIBUTED",
              },
              {
                label: "Not Distributed",
                value: "NOT_DISTRIBUTED",
              },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => handleFilterChange(item.value)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  filter === item.value
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800">
            Distribution Records
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            A record of your food distribution activities
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Food Details</th>
                <th className="px-5 py-4 font-medium">Servings</th>
                <th className="px-5 py-4 font-medium">People Served</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-gray-500">
                    Loading distribution records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center">
                    <History
                      className="mx-auto text-gray-300"
                      size={40}
                    />

                    <p className="mt-3 font-medium text-gray-700">
                      No distribution records found
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {record.food}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {record.donor}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                        <MapPin size={12} />
                        {record.location}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {record.distributed} / {record.collected}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {record.peopleServed ?? "Not recorded"}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">
                        {formatDate(record.distributionDate)}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatTime(record.distributionDate)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                          statusStyles[record.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {statusLabels[record.status] || record.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:border-green-500 hover:text-green-600"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && !error && records.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>Rows per page:</span>

              <select
                value={pagination.limit}
                onChange={handleLimitChange}
                className="rounded-lg border border-gray-200 px-2 py-1.5 outline-none focus:border-green-500"
              >
                {[10, 20, 50].map((limit) => (
                  <option key={limit} value={limit}>
                    {limit}
                  </option>
                ))}
              </select>

              <span>
                {pagination.totalRecords === 0
                  ? "0 records"
                  : `${(pagination.currentPage - 1) * pagination.limit + 1}–${Math.min(
                      pagination.currentPage * pagination.limit,
                      pagination.totalRecords
                    )} of ${pagination.totalRecords}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  handlePageChange(pagination.currentPage - 1)
                }
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm text-gray-600">
                Page {pagination.currentPage} of{" "}
                {Math.max(pagination.totalPages, 1)}
              </span>

              <button
                disabled={
                  pagination.currentPage >= pagination.totalPages
                }
                onClick={() =>
                  handlePageChange(pagination.currentPage + 1)
                }
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      <ModalPresence>{selectedRecord && (
        <div className="kb-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="kb-modal-panel w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Distribution Details
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {selectedRecord.food}
                </p>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <Detail label="Donor" value={selectedRecord.donor} />

              <Detail
                label="Location"
                value={selectedRecord.location}
              />

              <Detail
                label="Collected Servings"
                value={selectedRecord.collected}
              />

              <Detail
                label="Distributed Servings"
                value={selectedRecord.distributed}
              />

              <Detail
                label="People Served"
                value={selectedRecord.peopleServed ?? "Not recorded"}
              />

              <Detail
                label="Distribution Date"
                value={formatDate(selectedRecord.distributionDate)}
              />

              <Detail
                label="Distribution Time"
                value={formatTime(selectedRecord.distributionDate)}
              />

              <Detail
                label="Recorded By"
                value={selectedRecord.recordedBy}
              />

              <Detail
                label="Status"
                value={
                  statusLabels[selectedRecord.status] ||
                  selectedRecord.status
                }
              />
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-700">
                Distribution Notes
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {selectedRecord.notes || "No notes added."}
              </p>
            </div>

            <button
              onClick={() => setSelectedRecord(null)}
              className="mt-5 w-full rounded-lg bg-green-600 py-3 text-sm font-medium text-white hover:bg-green-700"
            >
              Close
            </button>
          </div>
        </div>
      )}</ModalPresence>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>

      <p className="mt-1 break-words text-sm font-medium text-gray-800">
        {value ?? "—"}
      </p>
    </div>
  );
}