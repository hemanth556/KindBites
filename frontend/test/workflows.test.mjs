import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError } from "axios";
import { store } from "../src/app/store.js";
import api from "../src/api/axios.js";
import { clearAuth, getMe, loginUser, registerUser, updateAuthUser } from "../src/features/auth/authSlice.js";
import { defaultRoleFor, destinationFor } from "../src/features/auth/roles.js";
import { donationsApi } from "../src/features/donations/donationsApi.js";
import donationService from "../src/services/donationService.js";
import authService from "../src/services/authService.js";

const donor = { id: "donor-1", name: "Donor", role: "DONOR" };
const ngo = { id: "ngo-1", name: "NGO", role: "NGO" };

function mockApi(t, handler) {
  const original = api.defaults.adapter;
  api.defaults.adapter = async (config) => {
    const response = { data: structuredClone(await handler(config)), status: 200, config, headers: {} };
    return response;
  };
  t.after(() => {
    api.defaults.adapter = original;
    store.dispatch(clearAuth());
  });
}

function fail(config, status, message) {
  throw new AxiosError(message, undefined, config, undefined, { status, data: { message }, config });
}

test("session restore is deduplicated, logout clears state, and failed checks can retry", async (t) => {
  let calls = 0;
  let unavailable = false;
  let user = donor;
  mockApi(t, (request) => {
    if (request.url === "/auth/logout") {
      user = null;
      return { success: true };
    }
    assert.equal(request.url, "/user/me");
    calls += 1;
    if (unavailable) fail(request, 503, "Service unavailable");
    if (!user) fail(request, 401, "Session expired");
    return { user };
  });

  const first = store.dispatch(getMe());
  const duplicate = store.dispatch(getMe());
  await Promise.all([first, duplicate]);
  assert.equal(calls, 1);
  assert.equal(store.getState().auth.user.role, "DONOR");

  await authService.logout();
  store.dispatch(clearAuth());
  assert.equal(await store.dispatch(getMe()).unwrap(), null);
  assert.equal(store.getState().auth.sessionStatus, "ready");

  unavailable = true;
  await store.dispatch(getMe());
  assert.equal(store.getState().auth.sessionStatus, "error");
  unavailable = false;
  assert.equal(await store.dispatch(getMe()).unwrap(), null);
});

test("login invalidates an older session check and registration uses the returned account", async (t) => {
  let finishCheck;
  mockApi(t, ({ url }) => {
    if (url === "/user/me") return new Promise((resolve) => { finishCheck = resolve; });
    if (url === "/auth/login") return { user: donor };
    if (url === "/auth/register") return { user: ngo };
    assert.fail("Unexpected request " + url);
  });

  const oldCheck = store.dispatch(getMe());
  await store.dispatch(loginUser({ email: "donor@example.test", role: "DONOR" })).unwrap();
  assert.equal(typeof finishCheck, "function");
  finishCheck({ user: ngo });
  await oldCheck;
  assert.equal(store.getState().auth.user.id, donor.id);

  await store.dispatch(registerUser({ email: "ngo@example.test", role: "NGO" })).unwrap();
  store.dispatch(updateAuthUser({ id: ngo.id, name: "Updated NGO" }));
  store.dispatch(updateAuthUser({ id: donor.id, name: "Stale update" }));
  assert.equal(store.getState().auth.user.name, "Updated NGO");
});

test("role navigation preserves only the authenticated role's deep links", () => {
  const pickup = { pathname: "/ngo/pickup", search: "?page=2", hash: "" };
  assert.deepEqual(destinationFor("NGO", pickup), pickup);
  assert.equal(destinationFor("VOLUNTEER", pickup), "/volunteer/dashboard");
  assert.equal(destinationFor("NGO", { pathname: "/ngo-other" }), "/ngo/dashboard");
  assert.equal(destinationFor("DONOR", { pathname: "//external.example" }), "/donor/dashboard");
  assert.equal(destinationFor("UNKNOWN"), "/login");
});

test("signup role hints resolve to a supported role and keep deep link defaults", () => {
  assert.equal(defaultRoleFor(undefined, "donor"), "DONOR");
  assert.equal(defaultRoleFor(undefined, "ngo"), "NGO");
  assert.equal(defaultRoleFor(undefined, "volunteer"), "VOLUNTEER");
  assert.equal(defaultRoleFor(undefined, "unsupported"), "DONOR");
  assert.equal(defaultRoleFor("/volunteer/join", "unsupported"), "VOLUNTEER");
  assert.equal(defaultRoleFor("/ngo/pickup", "volunteer"), "VOLUNTEER");
});

test("authenticated API requests going from active to 401 clear the private query cache", async (t) => {
  let expired = false;
  mockApi(t, (request) => {
    if (request.url === "/auth/login") return { user: donor };
    if (expired) fail(request, 401, "Session expired");
    return { data: { donations: [{ id: "donation-1" }] } };
  });
  await store.dispatch(loginUser({})).unwrap();
  const endpoint = donationsApi.endpoints.myDonations;
  const args = { page: 1 };
  const query = store.dispatch(endpoint.initiate(args));
  await query.unwrap();
  assert.equal(endpoint.select(args)(store.getState()).data.donations.length, 1);

  expired = true;
  await query.refetch();
  assert.equal(store.getState().auth.user, null);
  assert.equal(endpoint.select(args)(store.getState()).data, undefined);
  query.unsubscribe();
});

test("donation lifecycle mutations update subscribed queries and keep outcomes distinct", { timeout: 5000 }, async (t) => {
  const requests = [];
  let donation = null;
  let listCalls = 0;
  const history = [];
  mockApi(t, ({ method, url, data, params }) => {
    if (url === "/auth/login") return { user: donor };
    if (url === "/donations" && method === "post") {
      assert.equal(data.get("title"), "Rice");
      donation = { id: "donation-1", title: "Rice", status: "AVAILABLE" };
      return { success: true, data: donation };
    }
    if (url === "/pickup-requests/donor") {
      listCalls += 1;
      const matches = requests.filter((request) => !params.status || params.status === request.status);
      return { data: { requests: matches, pagination: { totalRecords: matches.length } } };
    }
    if (url === "/pickup-requests" && method === "post") {
      const input = JSON.parse(data);
      assert.equal(input.donation_id, donation.id);
      const request = { id: String(requests.length + 1), quantity: input.quantity, status: "PENDING" };
      requests.push(request);
      return { success: true, data: request };
    }
    if (url.startsWith("/pickup-requests/") && method === "patch") {
      const [, , id, action] = url.split("/");
      const request = requests.find((item) => item.id === id);
      request.status = {
        status: data ? JSON.parse(data).status : undefined,
        complete: "COMPLETED",
        cancel: "CANCELLED",
        "not-collected": "NOT_COLLECTED",
      }[action];
      return { success: true, data: request };
    }
    if (url === "/distributions/1/updates" && method === "post") {
      assert.equal(requests[0].status, "COMPLETED");
      history.push(JSON.parse(data));
      return { success: true };
    }
    if (url === "/distributions/history") return { data: { records: history } };
    assert.fail("Unexpected request " + method + " " + url);
  });

  await store.dispatch(loginUser({})).unwrap();
  const formData = new FormData();
  formData.append("title", "Rice");
  await donationService.createDonation(formData);

  const endpoint = donationsApi.endpoints.donorRequests;
  const args = { page: 1 };
  const listQuery = store.dispatch(endpoint.initiate(args));
  const historyQuery = store.dispatch(donationsApi.endpoints.distributionHistory.initiate({ page: 1 }));
  await Promise.all([listQuery.unwrap(), historyQuery.unwrap()]);
  const createRequest = () => donationService.createPickupRequest({ donation_id: donation.id, quantity: 3 });

  const { data: first } = await createRequest();
  await donationService.updatePickupRequestStatus(first.id, "APPROVED");
  await donationService.completePickupRequest(first.id);
  await donationService.recordDistribution(first.id, { quantity: 3, peopleServed: 2 });

  const { data: rejected } = await createRequest();
  await donationService.updatePickupRequestStatus(rejected.id, "REJECTED");
  const { data: cancelled } = await createRequest();
  await donationService.cancelPickupRequest(cancelled.id);
  const { data: missed } = await createRequest();
  await donationService.updatePickupRequestStatus(missed.id, "APPROVED");
  await donationService.reportPickupNotCollected(missed.id, "Pickup window elapsed");

  for (;;) {
    const running = store.dispatch(donationsApi.util.getRunningQueriesThunk());
    if (!running.length) break;
    await Promise.all(running);
  }
  const statusList = endpoint.select(args)(store.getState()).data.requests.map(({ status }) => status);
  assert.deepEqual(statusList, ["COMPLETED", "REJECTED", "CANCELLED", "NOT_COLLECTED"]);
  assert.equal(donationsApi.endpoints.distributionHistory.select({ page: 1 })(store.getState()).data.records[0].quantity, 3);
  assert.ok(listCalls > 1, "mutations refetch subscribed data");
  listQuery.unsubscribe();
  historyQuery.unsubscribe();
});

