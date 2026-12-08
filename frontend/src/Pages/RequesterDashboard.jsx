import { useRequesterDashboardQuery } from "../features/donations/donationsApi";

import { useSelector } from "react-redux";
import {
  Package,
  Clock,
  CheckCircle,
  Users,
  MapPin,
  ArrowRight,
  CalendarDays,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

const initialStats = [
  {
    title: "Total Pickups",
    key: "totalPickups",
    value: 0,
    description: "Food pickups completed",
    icon: Package,
  },
  {
    title: "Pending Requests",
    key: "pendingRequests",
    value: 0,
    description: "Waiting for donor approval",
    icon: Clock,
  },
  {
    title: "Approved Pickups",
    key: "approvedPickups",
    value: 0,
    description: "Ready for collection",
    icon: CheckCircle,
  },
  {
    title: "People Served",
    key: "peopleServed",
    value: 0,
    description: "People helped so far",
    icon: Users,
  },
];

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  NOT_COLLECTED: "bg-red-100 text-red-700",
};

const statusLabels = {
  PENDING: "Pending",
  APPROVED: "Ready for Pickup",
  COMPLETED: "Completed",
  NOT_COLLECTED: "Not Collected",
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function RequesterDashboard({ role = "volunteer" }) {
  const user = useSelector((state) => state.auth.user);
  const { currentData, isFetching: loading, error: queryError, refetch: fetchDashboard } = useRequesterDashboardQuery();
  const error = queryError && (queryError.data?.message || "Unable to load dashboard data.");
  const stats = initialStats.map((item) => ({
    ...item,
    value: Number(currentData?.stats?.[item.key] ?? 0),
  }));
  const recentActivity = currentData?.recentActivity || [];
  const name = user?.profile?.organization_name || user?.name;
  const basePath = "/" + role;
  const volunteer = role === "volunteer";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="kb-dashboard-banner">
        <div>
          <h1>
            {role === "ngo" ? "NGO Dashboard" : "Volunteer Dashboard"}
          </h1>
          <p>
            {name ? "Welcome back, " + name + "!" : "Your food collection and distribution activity."}
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="kb-button"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            onClick={fetchDashboard}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="kb-dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="kb-stat"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="kb-stat-value mt-2">
                    {loading ? (
                      <span className="inline-block h-9 w-16 animate-pulse rounded bg-gray-100" />
                    ) : (
                      item.value.toLocaleString("en-IN")
                    )}
                  </h2>
                </div>

                <div className="kb-stat-icon">
                  <Icon size={20} aria-hidden="true" />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="kb-quick-action p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              {volunteer ? "Your assigned pickups" : "Find food to collect"}
            </h2>

            <p className="mt-1 text-sm text-green-100">
              {volunteer ? "Review and respond to pickups assigned by an NGO." : "Browse available donations and request a pickup."}
            </p>
          </div>

          <Link
            to={basePath + (volunteer ? "/assignments" : "/browse")}
            className="kb-button"
          >
            {volunteer ? "My Assignments" : "Browse Donations"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="font-semibold text-gray-800">
              Recent Activity
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Your latest pickup requests
            </p>
          </div>

          <Link
            to={basePath + "/requests"}
            className="flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="animate-pulse space-y-3 p-5">
                <div className="h-4 w-40 rounded bg-gray-100" />
                <div className="h-3 w-32 rounded bg-gray-100" />
                <div className="h-3 w-64 rounded bg-gray-100" />
              </div>
            ))
          ) : recentActivity.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Package
                size={35}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-3 font-medium text-gray-700">
                No pickup activity yet
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                Browse available donations and create your first pickup
                request.
              </p>

              <Link
                to={basePath + "/browse"}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-600 hover:text-green-700"
              >
                Browse Donations <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            recentActivity.map((activity) => {
              const status = String(activity.status || "").toUpperCase();

              return (
                <div
                  key={activity.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-800">
                      {activity.food || "Food donation"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Donor: {activity.donor || "Unknown donor"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Package size={14} />
                        {Number(activity.servings || 0)} servings
                      </span>

                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {activity.location || "Location unavailable"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {formatDate(activity.date)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${
                      statusStyles[status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {statusLabels[status] || activity.status || "Unknown"}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
