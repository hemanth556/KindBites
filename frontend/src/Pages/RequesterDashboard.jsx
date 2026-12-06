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
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Pending Requests",
    key: "pendingRequests",
    value: 0,
    description: "Waiting for donor approval",
    icon: Clock,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Approved Pickups",
    key: "approvedPickups",
    value: 0,
    description: "Ready for collection",
    icon: CheckCircle,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "People Served",
    key: "peopleServed",
    value: 0,
    description: "People helped so far",
    icon: Users,
    color: "bg-purple-100 text-purple-600",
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

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {role === "ngo" ? "NGO Dashboard" : "Volunteer Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {name ? "Welcome back, " + name + "!" : "Your food collection and distribution activity."}
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-800">
                    {loading ? (
                      <span className="inline-block h-9 w-16 animate-pulse rounded bg-gray-100" />
                    ) : (
                      item.value.toLocaleString("en-IN")
                    )}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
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
      <div className="rounded-xl bg-green-600 p-6 text-white">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              Ready to make a difference?
            </h2>

            <p className="mt-1 text-sm text-green-100">
              Find available food donations and help someone today.
            </p>
          </div>

          <Link
            to={basePath + "/browse"}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
          >
            Browse Donations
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
