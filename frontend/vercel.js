import process from "node:process";

const apiOrigin = process.env.KINDBITES_API_ORIGIN?.trim();
if (!apiOrigin) {
  throw new Error("Set KINDBITES_API_ORIGIN to the HTTPS origin of the KindBites API.");
}

const upstream = new URL(apiOrigin);
if (upstream.protocol !== "https:" || upstream.pathname !== "/" || upstream.search || upstream.hash || upstream.username || upstream.password) {
  throw new Error("KINDBITES_API_ORIGIN must be an HTTPS origin without a path, credentials, or query.");
}

export const config = {
  framework: "vite",
  outputDirectory: "dist",
  rewrites: [
    { source: "/api/:path*", destination: upstream.origin + "/api/:path*" },
    { source: "/((?!api(?:/|$)|assets(?:/|$)|.*[.][^/]+$).*)", destination: "/index.html" },
  ],
};
