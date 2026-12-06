const dashboards = new Map([
  ["DONOR", "/donor/dashboard"],
  ["NGO", "/ngo/dashboard"],
  ["VOLUNTEER", "/volunteer/dashboard"],
]);

export function dashboardFor(role) {
  return dashboards.get(role);
}

export function destinationFor(role, from) {
  const dashboard = dashboardFor(role);
  if (!dashboard) return "/login";

  const prefix = dashboard.slice(0, dashboard.lastIndexOf("/"));
  if (from?.pathname === prefix || from?.pathname?.startsWith(prefix + "/")) {
    return { pathname: from.pathname, search: from.search, hash: from.hash };
  }
  return dashboard;
}
