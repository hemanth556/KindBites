import assert from "node:assert/strict";
import test from "node:test";
import { configureStore } from "@reduxjs/toolkit";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { createServer } from "vite";

test("role navbars render the profile name and fall back when it is missing", async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
  });
  t.after(() => vite.close());

  const roles = [
    ["Donors/DonorNavbar", "DONOR", { business_name: "Community Kitchen" }, "Community Kitchen", "Donor"],
    ["NGO/NGONavbar", "NGO", { organization_name: "Food Network" }, "Food Network", "NGO"],
    ["Volunteer/VolunteerNavbar", "VOLUNTEER", { city: "Bengaluru" }, "Bengaluru", "Volunteer"],
  ];

  for (const [path, role, profile, label, fallback] of roles) {
    const { default: Navbar } = await vite.ssrLoadModule("/src/Components/" + path + ".jsx");
    const render = (user) => {
      const store = configureStore({ reducer: () => ({ auth: { user } }) });
      return renderToStaticMarkup(
        createElement(Provider, { store }, createElement(Navbar, { title: "Dashboard" })),
      );
    };

    assert.ok(render({ role, name: "Test User", profile }).includes(">" + label + "</"));
    assert.ok(render({ role, name: "Test User" }).includes(">Test User</"));
    assert.ok(render(null).includes(">" + fallback + "</"));
  }
});
