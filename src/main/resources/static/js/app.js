/* Employee Management System - simple vanilla JS front end */

const $ = (sel) => document.querySelector(sel);
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

/* ---------- State ---------- */
let token = sessionStorage.getItem("token");
let role = null;
let username = null;
let currentTab = null;

function parseJwt(t) {
  try {
    const payload = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function setSession(t) {
  token = t;
  if (t) {
    sessionStorage.setItem("token", t);
    const claims = parseJwt(t) || {};
    role = claims.role || null;
    username = claims.sub || null;
  } else {
    sessionStorage.removeItem("token");
    role = null;
    username = null;
  }
}

/* ---------- API helper ---------- */
async function refreshToken() {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" });
    if (!res.ok) return false;
    const data = await res.json();
    setSession(data.token);
    return true;
  } catch {
    return false;
  }
}

async function api(path, { method = "GET", body, retry = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(path, {
    method,
    headers,
    credentials: "same-origin",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Access token expired -> try the refresh cookie once
  if ((res.status === 401 || res.status === 403) && token && retry) {
    if (await refreshToken()) return api(path, { method, body, retry: false });
    logout();
    throw new Error("Session expired. Please sign in again.");
  }

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    let msg = typeof data === "string" && data ? data : data && (data.message || data.error);
    if (res.status === 403) msg = "You don't have permission to do that.";
    throw new Error(msg || `Request failed (${res.status}). Please check your input.`);
  }
  return data;
}

/* ---------- UI helpers ---------- */
let toastTimer;
function toast(msg, bad = false) {
  const el = $("#toast");
  el.textContent = msg;
  el.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = "toast"), 3000);
}

/**
 * Opens the shared dialog with a small form.
 * fields: [{ name, label, type, options:[{value,label}], required, minlength, value }]
 */
function openForm(title, fields, onSubmit) {
  const dlg = $("#dialog");
  $("#dialog-title").textContent = title;
  $("#dialog-error").textContent = "";

  $("#dialog-fields").innerHTML = fields.map((f) => {
    const common = `name="${f.name}" ${f.required ? "required" : ""} ${f.minlength ? `minlength="${f.minlength}"` : ""}`;
    let input;
    if (f.type === "select") {
      input = `<select ${common}>${f.options.map((o) =>
        `<option value="${esc(o.value)}" ${String(o.value) === String(f.value ?? "") ? "selected" : ""}>${esc(o.label)}</option>`
      ).join("")}</select>`;
    } else if (f.type === "textarea") {
      input = `<textarea ${common} rows="3">${esc(f.value ?? "")}</textarea>`;
    } else {
      input = `<input type="${f.type || "text"}" ${common} value="${esc(f.value ?? "")}">`;
    }
    return `<label>${esc(f.label)}${input}</label>`;
  }).join("");

  const form = $("#dialog-form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      await onSubmit(values);
      dlg.close();
    } catch (err) {
      $("#dialog-error").textContent = err.message;
    }
  };
  $("#dialog-cancel").onclick = () => dlg.close();
  dlg.showModal();
}

function table(headers, rows, emptyMsg) {
  if (!rows.length) return `<div class="card empty">${esc(emptyMsg)}</div>`;
  return `<div class="card table-wrap"><table>
    <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}

const pageHead = (title, toolbar = "") =>
  `<div class="page-head"><h2>${esc(title)}</h2><div class="toolbar">${toolbar}</div></div>`;

/* ---------- Auth ---------- */
async function login(e) {
  e.preventDefault();
  $("#login-error").textContent = "";
  const form = e.target;
  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: { username: form.username.value.trim(), password: form.password.value },
    });
    setSession(data.token);
    form.reset();
    showApp();
  } catch (err) {
    $("#login-error").textContent = err.message || "Login failed";
  }
}

function logout() {
  setSession(null);
  showLogin();
}

/* ---------- Shell ---------- */
const TABS = {
  ADMIN: [
    { id: "employees", label: "Employees", render: renderEmployees },
    { id: "departments", label: "Departments", render: renderDepartments },
    { id: "leaves", label: "Leave Requests", render: renderAllLeaves },
  ],
  EMPLOYEE: [
    { id: "profile", label: "My Profile", render: renderProfile },
    { id: "myleaves", label: "My Leaves", render: renderMyLeaves },
  ],
};

function showLogin() {
  $("#app-view").classList.add("hidden");
  $("#login-view").classList.remove("hidden");
}

function showApp() {
  $("#login-view").classList.add("hidden");
  $("#app-view").classList.remove("hidden");
  $("#user-label").textContent = `${username} (${role})`;

  const tabs = TABS[role] || [];
  $("#nav").innerHTML = tabs
    .map((t) => `<button data-tab="${t.id}">${esc(t.label)}</button>`)
    .join("");
  $("#nav").onclick = (e) => {
    const btn = e.target.closest("button[data-tab]");
    if (btn) openTab(btn.dataset.tab);
  };
  if (tabs.length) openTab(tabs[0].id);
  else $("#content").innerHTML = `<div class="card empty">Unknown role.</div>`;
}

async function openTab(id) {
  currentTab = id;
  document.querySelectorAll("#nav button").forEach((b) =>
    b.classList.toggle("active", b.dataset.tab === id)
  );
  const tab = TABS[role].find((t) => t.id === id);
  $("#content").innerHTML = `<div class="card empty">Loading…</div>`;
  try {
    await tab.render();
  } catch (err) {
    $("#content").innerHTML = `<div class="card empty error">${esc(err.message)}</div>`;
  }
}

const reload = () => openTab(currentTab);

/* ---------- Admin: Employees ---------- */
let employeesCache = [];
let deptsCache = [];
let empDeptMap = {}; // employee id -> department (Employee JSON omits dept, so derive it)

const deptEmployees = (d) => d.emp || d.employeeList || [];

async function loadEmployeeData() {
  [employeesCache, deptsCache] = await Promise.all([
    api("/api/employee/getting"),
    api("/api/department/get"),
  ]);
  empDeptMap = {};
  deptsCache.forEach((d) =>
    deptEmployees(d).forEach((e) => (empDeptMap[e.id] = d))
  );
}

async function renderEmployees() {
  await loadEmployeeData();
  $("#content").innerHTML =
    pageHead(
      "Employees",
      `<input id="emp-search" placeholder="Search name or email">
       <select id="emp-dept-filter">
         <option value="">All departments</option>
         ${deptsCache.map((d) => `<option value="${d.departmentId}">${esc(d.departmentName)}</option>`).join("")}
       </select>
       <button class="btn primary" id="emp-add">+ Add employee</button>`
    ) + `<div id="emp-table"></div>`;

  const draw = () => {
    const q = $("#emp-search").value.toLowerCase();
    const deptId = $("#emp-dept-filter").value;
    const rows = employeesCache
      .filter((e) =>
        (!q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)) &&
        (!deptId || String(empDeptMap[e.id]?.departmentId) === deptId)
      )
      .map((e) => `<tr>
          <td>${e.id}</td>
          <td>${esc(e.name)}</td>
          <td>${esc(e.email)}</td>
          <td>${esc(empDeptMap[e.id]?.departmentName || "—")}</td>
          <td>${esc(e.user?.username || "—")}</td>
          <td><span class="badge">${esc(e.user?.role || "—")}</span></td>
          <td class="actions">
            <button class="btn small" data-edit="${e.id}">Edit</button>
            <button class="btn small danger" data-del="${e.id}">Delete</button>
          </td></tr>`);
    $("#emp-table").innerHTML = table(
      ["ID", "Name", "Email", "Department", "Username", "Role", ""],
      rows,
      "No employees found."
    );
  };
  draw();

  $("#emp-search").oninput = draw;
  $("#emp-dept-filter").onchange = draw;
  $("#emp-add").onclick = () => employeeForm();
  $("#emp-table").onclick = (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) employeeForm(employeesCache.find((x) => x.id == edit.dataset.edit));
    if (del) deleteEmployee(del.dataset.del);
  };
}

function employeeForm(emp) {
  if (!deptsCache.length) {
    toast("Create a department first.", true);
    return;
  }
  const deptOptions = deptsCache.map((d) => ({ value: d.departmentId, label: d.departmentName }));
  const deptValue = emp ? empDeptMap[emp.id]?.departmentId : deptOptions[0].value;

  const fields = [
    { name: "name", label: "Name", required: true, value: emp?.name },
    { name: "email", label: "Email", type: "email", required: true, value: emp?.email },
    { name: "departmentId", label: "Department", type: "select", options: deptOptions, value: deptValue },
  ];
  if (!emp) {
    fields.push(
      { name: "username", label: "Username (4-30 chars)", required: true, minlength: 4 },
      { name: "password", label: "Password (min 8 chars)", type: "password", required: true, minlength: 8 }
    );
  }

  openForm(emp ? "Edit employee" : "Add employee", fields, async (v) => {
    if (emp) {
      await api(`/api/employee/update/${emp.id}?departmentId=${encodeURIComponent(v.departmentId)}`, {
        method: "PUT",
        body: { name: v.name, email: v.email },
      });
      toast("Employee updated");
    } else {
      await api("/api/employee/add", {
        method: "POST",
        body: { ...v, departmentId: Number(v.departmentId) },
      });
      toast("Employee added");
    }
    reload();
  });
}

async function deleteEmployee(id) {
  if (!confirm("Delete this employee?")) return;
  try {
    await api(`/api/employee/delete/${id}`, { method: "DELETE" });
    toast("Employee deleted");
    reload();
  } catch (err) {
    toast(err.message, true);
  }
}

/* ---------- Admin: Departments ---------- */
async function renderDepartments() {
  deptsCache = await api("/api/department/get");
  $("#content").innerHTML =
    pageHead("Departments", `<button class="btn primary" id="dept-add">+ Add department</button>`) +
    table(
      ["ID", "Name", "Employees", ""],
      deptsCache.map((d) => `<tr>
        <td>${d.departmentId}</td>
        <td>${esc(d.departmentName)}</td>
        <td>${deptEmployees(d).length}</td>
        <td class="actions">
          <button class="btn small" data-edit="${d.departmentId}">Rename</button>
          <button class="btn small danger" data-del="${d.departmentId}">Delete</button>
        </td></tr>`),
      "No departments yet."
    );

  $("#dept-add").onclick = () => departmentForm();
  $("#content").onclick = (e) => {
    const edit = e.target.closest("[data-edit]");
    const del = e.target.closest("[data-del]");
    if (edit) departmentForm(deptsCache.find((d) => d.departmentId == edit.dataset.edit));
    if (del) deleteDepartment(del.dataset.del);
  };
}

function departmentForm(dept) {
  openForm(
    dept ? "Rename department" : "Add department",
    [{ name: "departmentName", label: "Department name", required: true, value: dept?.departmentName }],
    async (v) => {
      if (dept) {
        await api(`/api/department/update/${dept.departmentId}`, { method: "PUT", body: v });
        toast("Department updated");
      } else {
        await api("/api/department/add", { method: "POST", body: v });
        toast("Department added");
      }
      reload();
    }
  );
}

async function deleteDepartment(id) {
  if (!confirm("Delete this department?")) return;
  try {
    await api(`/api/department/delete/${id}`, { method: "DELETE" });
    toast("Department deleted");
    reload();
  } catch (err) {
    toast("Could not delete (it may still have employees).", true);
  }
}

/* ---------- Admin: Leave requests ---------- */
let leaveFilter = "ALL";

const leaveRow = (l, actions) => `<tr>
  ${role === "ADMIN" ? `<td>${esc(l.employee?.name)}</td>` : ""}
  <td>${esc(l.leaveType)}</td>
  <td>${esc(l.startDate)} → ${esc(l.endDate)}</td>
  <td>${esc(l.reason)}</td>
  <td><span class="badge ${esc(l.status)}">${esc(l.status)}</span></td>
  <td>${esc(l.adminRemark || "—")}</td>
  <td class="actions">${actions}</td></tr>`;

async function renderAllLeaves() {
  const leaves = await api(leaveFilter === "PENDING" ? "/api/leave/pending" : "/api/leave/all");
  $("#content").innerHTML =
    pageHead(
      "Leave requests",
      `<select id="leave-filter">
         <option value="ALL" ${leaveFilter === "ALL" ? "selected" : ""}>All requests</option>
         <option value="PENDING" ${leaveFilter === "PENDING" ? "selected" : ""}>Pending only</option>
       </select>`
    ) +
    table(
      ["Employee", "Type", "Dates", "Reason", "Status", "Remark", ""],
      leaves.map((l) =>
        leaveRow(
          l,
          l.status === "PENDING"
            ? `<button class="btn small success" data-approve="${l.id}">Approve</button>
               <button class="btn small danger" data-reject="${l.id}">Reject</button>`
            : ""
        )
      ),
      "No leave requests."
    );

  $("#leave-filter").onchange = (e) => {
    leaveFilter = e.target.value;
    reload();
  };
  $("#content").onclick = (e) => {
    const a = e.target.closest("[data-approve]");
    const r = e.target.closest("[data-reject]");
    if (a) decideLeave("approve", a.dataset.approve, false);
    if (r) decideLeave("reject", r.dataset.reject, true);
  };
}

function decideLeave(action, id, remarkRequired) {
  openForm(
    action === "approve" ? "Approve leave" : "Reject leave",
    [{ name: "remark", label: remarkRequired ? "Remark (required)" : "Remark (optional)", type: "textarea", required: remarkRequired }],
    async (v) => {
      await api(`/api/leave/${action}/${id}?remark=${encodeURIComponent(v.remark || "")}`, { method: "PUT" });
      toast(action === "approve" ? "Leave approved" : "Leave rejected");
      reload();
    }
  );
}

/* ---------- Employee: Profile ---------- */
async function renderProfile() {
  const p = await api("/api/employee/my-profile");
  $("#content").innerHTML =
    pageHead("My profile") +
    `<div class="card"><dl class="profile">
      <dt>Name</dt><dd>${esc(p.name)}</dd>
      <dt>Email</dt><dd>${esc(p.email)}</dd>
      <dt>Username</dt><dd>${esc(p.user?.username || username)}</dd>
      <dt>Role</dt><dd>${esc(p.user?.role || role)}</dd>
    </dl></div>`;
}

/* ---------- Employee: Leaves ---------- */
async function renderMyLeaves() {
  const leaves = await api("/api/leave/my-requests");
  $("#content").innerHTML =
    pageHead("My leaves", `<button class="btn primary" id="leave-apply">+ Apply for leave</button>`) +
    table(
      ["Type", "Dates", "Reason", "Status", "Admin remark", ""],
      leaves.map((l) =>
        leaveRow(l, l.status === "PENDING" ? `<button class="btn small danger" data-cancel="${l.id}">Cancel</button>` : "")
      ),
      "You haven't applied for any leave yet."
    );

  $("#leave-apply").onclick = applyLeaveForm;
  $("#content").onclick = async (e) => {
    const c = e.target.closest("[data-cancel]");
    if (!c || !confirm("Cancel this leave request?")) return;
    try {
      await api(`/api/leave/cancel/${c.dataset.cancel}`, { method: "PUT" });
      toast("Leave cancelled");
      reload();
    } catch (err) {
      toast(err.message, true);
    }
  };
}

function applyLeaveForm() {
  const today = new Date().toISOString().slice(0, 10);
  openForm(
    "Apply for leave",
    [
      {
        name: "leaveType", label: "Leave type", type: "select",
        options: ["CASUAL", "SICK", "EARNED"].map((t) => ({ value: t, label: t })),
      },
      { name: "startDate", label: "Start date", type: "date", required: true, value: today },
      { name: "endDate", label: "End date", type: "date", required: true, value: today },
      { name: "reason", label: "Reason", type: "textarea", required: true },
    ],
    async (v) => {
      if (v.endDate < v.startDate) throw new Error("End date cannot be before start date.");
      await api("/api/leave/apply", { method: "POST", body: v });
      toast("Leave request submitted");
      reload();
    }
  );
}

/* ---------- Init ---------- */
$("#login-form").addEventListener("submit", login);
$("#logout-btn").addEventListener("click", logout);

(async function init() {
  if (token) setSession(token);
  // Try to restore a session from the existing token or the refresh cookie
  if (!token || !role) {
    if (await refreshToken()) return showApp();
    return showLogin();
  }
  showApp();
})();
