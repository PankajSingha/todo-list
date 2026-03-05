// dom.js — All DOM rendering and event wiring

import { format, parseISO, isValid } from "date-fns";
import * as App from "./app.js";

// ── Public: full render ─────────────────────────────────────────

export function render() {
  renderSidebar();
  renderTodoList();
}

// ── Sidebar (projects) ─────────────────────────────────────────

function renderSidebar() {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = "Projects";
  sidebar.appendChild(heading);

  const list = document.createElement("ul");
  list.classList.add("project-list");

  const projects = App.getProjects();
  const active = App.getActiveProject();

  projects.forEach((project) => {
    const li = document.createElement("li");
    li.classList.add("project-item");
    if (active && project.id === active.id) li.classList.add("active");

    const nameBtn = document.createElement("button");
    nameBtn.classList.add("project-name");
    nameBtn.textContent = project.name;
    nameBtn.addEventListener("click", () => {
      App.setActiveProject(project.id);
      render();
    });

    li.appendChild(nameBtn);

    // Don't allow deleting the last project
    if (projects.length > 1) {
      const delBtn = document.createElement("button");
      delBtn.classList.add("btn-icon", "btn-delete-project");
      delBtn.textContent = "✕";
      delBtn.title = "Delete project";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm(`Delete project "${project.name}" and all its todos?`)) {
          App.deleteProject(project.id);
          render();
        }
      });
      li.appendChild(delBtn);
    }

    list.appendChild(li);
  });

  sidebar.appendChild(list);

  // Add-project form
  const addDiv = document.createElement("div");
  addDiv.classList.add("add-project");

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "New project…";
  input.classList.add("input-project");

  const addBtn = document.createElement("button");
  addBtn.textContent = "+ Add";
  addBtn.classList.add("btn", "btn-small");
  addBtn.addEventListener("click", () => {
    const name = input.value.trim();
    if (!name) return;
    const p = App.createProject(name);
    App.setActiveProject(p.id);
    render();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBtn.click();
  });

  addDiv.appendChild(input);
  addDiv.appendChild(addBtn);
  sidebar.appendChild(addDiv);
}

// ── Todo list ───────────────────────────────────────────────────

function renderTodoList() {
  const main = document.getElementById("main");
  main.innerHTML = "";

  const project = App.getActiveProject();
  if (!project) {
    main.textContent = "No project selected.";
    return;
  }

  // Header
  const header = document.createElement("div");
  header.classList.add("main-header");

  const title = document.createElement("h2");
  title.textContent = project.name;

  const addBtn = document.createElement("button");
  addBtn.textContent = "+ New Todo";
  addBtn.classList.add("btn", "btn-primary");
  addBtn.addEventListener("click", () => openTodoForm(project.id));

  header.appendChild(title);
  header.appendChild(addBtn);
  main.appendChild(header);

  // Todo cards
  if (project.todos.length === 0) {
    const empty = document.createElement("p");
    empty.classList.add("empty-msg");
    empty.textContent = "No todos yet — add one!";
    main.appendChild(empty);
    return;
  }

  const listEl = document.createElement("ul");
  listEl.classList.add("todo-list");

  project.todos.forEach((todo) => {
    listEl.appendChild(createTodoCard(project.id, todo));
  });

  main.appendChild(listEl);
}

// ── Single todo card ────────────────────────────────────────────

function createTodoCard(projectId, todo) {
  const li = document.createElement("li");
  li.classList.add("todo-card", `priority-${todo.priority}`);
  if (todo.completed) li.classList.add("completed");

  // Summary row
  const summary = document.createElement("div");
  summary.classList.add("todo-summary");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () => {
    App.toggleTodoComplete(projectId, todo.id);
    render();
  });

  const titleSpan = document.createElement("span");
  titleSpan.classList.add("todo-title");
  titleSpan.textContent = todo.title;

  const dateSpan = document.createElement("span");
  dateSpan.classList.add("todo-date");
  dateSpan.textContent = formatDate(todo.dueDate);

  const priorityBadge = document.createElement("span");
  priorityBadge.classList.add("badge", `badge-${todo.priority}`);
  priorityBadge.textContent = todo.priority;

  const actions = document.createElement("span");
  actions.classList.add("todo-actions");

  const expandBtn = document.createElement("button");
  expandBtn.classList.add("btn-icon");
  expandBtn.textContent = "▾";
  expandBtn.title = "Expand / collapse";

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("btn-icon", "btn-danger");
  deleteBtn.textContent = "🗑";
  deleteBtn.title = "Delete todo";
  deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    App.deleteTodo(projectId, todo.id);
    render();
  });

  actions.appendChild(expandBtn);
  actions.appendChild(deleteBtn);

  summary.appendChild(checkbox);
  summary.appendChild(titleSpan);
  summary.appendChild(dateSpan);
  summary.appendChild(priorityBadge);
  summary.appendChild(actions);
  li.appendChild(summary);

  // Details panel (hidden by default)
  const details = document.createElement("div");
  details.classList.add("todo-details", "hidden");

  details.appendChild(buildDetailsContent(projectId, todo));

  expandBtn.addEventListener("click", () => {
    details.classList.toggle("hidden");
    expandBtn.textContent = details.classList.contains("hidden") ? "▾" : "▴";
  });

  li.appendChild(details);
  return li;
}

// ── Details (view + inline edit) ────────────────────────────────

function buildDetailsContent(projectId, todo) {
  const frag = document.createDocumentFragment();

  // Editable fields
  const fields = [
    { label: "Description", key: "description", tag: "textarea" },
    { label: "Due Date", key: "dueDate", type: "date" },
    { label: "Priority", key: "priority", type: "select", options: ["low", "medium", "high"] },
    { label: "Notes", key: "notes", tag: "textarea" },
  ];

  fields.forEach(({ label, key, tag, type, options }) => {
    const row = document.createElement("div");
    row.classList.add("detail-row");

    const lbl = document.createElement("label");
    lbl.textContent = label;
    row.appendChild(lbl);

    let input;
    if (tag === "textarea") {
      input = document.createElement("textarea");
      input.value = todo[key] || "";
    } else if (type === "select") {
      input = document.createElement("select");
      options.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt.charAt(0).toUpperCase() + opt.slice(1);
        if (todo[key] === opt) o.selected = true;
        input.appendChild(o);
      });
    } else {
      input = document.createElement("input");
      input.type = type || "text";
      input.value = todo[key] || "";
    }

    input.addEventListener("change", () => {
      App.updateTodo(projectId, todo.id, { [key]: input.value });
      render();
    });

    row.appendChild(input);
    frag.appendChild(row);
  });

  // Checklist
  const clSection = document.createElement("div");
  clSection.classList.add("checklist-section");

  const clHeading = document.createElement("h4");
  clHeading.textContent = "Checklist";
  clSection.appendChild(clHeading);

  (todo.checklist || []).forEach((item, idx) => {
    const clRow = document.createElement("div");
    clRow.classList.add("checklist-row");

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = item.done;
    cb.addEventListener("change", () => {
      App.toggleChecklistItem(projectId, todo.id, idx);
      render();
    });

    const span = document.createElement("span");
    span.textContent = item.text;
    if (item.done) span.classList.add("done");

    const removeBtn = document.createElement("button");
    removeBtn.classList.add("btn-icon", "btn-danger");
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", () => {
      App.removeChecklistItem(projectId, todo.id, idx);
      render();
    });

    clRow.appendChild(cb);
    clRow.appendChild(span);
    clRow.appendChild(removeBtn);
    clSection.appendChild(clRow);
  });

  // Add checklist item
  const addRow = document.createElement("div");
  addRow.classList.add("checklist-add");

  const clInput = document.createElement("input");
  clInput.type = "text";
  clInput.placeholder = "Add item…";

  const clAddBtn = document.createElement("button");
  clAddBtn.textContent = "+";
  clAddBtn.classList.add("btn", "btn-small");
  clAddBtn.addEventListener("click", () => {
    const text = clInput.value.trim();
    if (!text) return;
    App.addChecklistItem(projectId, todo.id, text);
    render();
  });

  clInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") clAddBtn.click();
  });

  addRow.appendChild(clInput);
  addRow.appendChild(clAddBtn);
  clSection.appendChild(addRow);

  frag.appendChild(clSection);
  return frag;
}

// ── New-todo modal form ─────────────────────────────────────────

function openTodoForm(projectId) {
  // Remove any existing modal
  const existing = document.querySelector(".modal-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.classList.add("modal-overlay");

  const modal = document.createElement("div");
  modal.classList.add("modal");

  const heading = document.createElement("h3");
  heading.textContent = "New Todo";
  modal.appendChild(heading);

  const form = document.createElement("form");

  const fieldsConfig = [
    { label: "Title *", name: "title", type: "text", required: true },
    { label: "Description", name: "description", tag: "textarea" },
    { label: "Due Date", name: "dueDate", type: "date" },
    { label: "Priority", name: "priority", type: "select", options: ["low", "medium", "high"] },
    { label: "Notes", name: "notes", tag: "textarea" },
  ];

  fieldsConfig.forEach(({ label, name, type, tag, required, options }) => {
    const group = document.createElement("div");
    group.classList.add("form-group");

    const lbl = document.createElement("label");
    lbl.textContent = label;
    group.appendChild(lbl);

    let input;
    if (tag === "textarea") {
      input = document.createElement("textarea");
      input.name = name;
    } else if (type === "select") {
      input = document.createElement("select");
      input.name = name;
      options.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt.charAt(0).toUpperCase() + opt.slice(1);
        input.appendChild(o);
      });
    } else {
      input = document.createElement("input");
      input.type = type;
      input.name = name;
    }

    if (required) input.required = true;
    group.appendChild(input);
    form.appendChild(group);
  });

  const btnRow = document.createElement("div");
  btnRow.classList.add("form-actions");

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.textContent = "Add Todo";
  submitBtn.classList.add("btn", "btn-primary");

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Cancel";
  cancelBtn.classList.add("btn");
  cancelBtn.addEventListener("click", () => overlay.remove());

  btnRow.appendChild(cancelBtn);
  btnRow.appendChild(submitBtn);
  form.appendChild(btnRow);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.title.trim()) return;
    App.addTodo(projectId, data);
    overlay.remove();
    render();
  });

  modal.appendChild(form);
  overlay.appendChild(modal);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.body.appendChild(overlay);
}

// ── Helpers ─────────────────────────────────────────────────────

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = parseISO(dateStr);
    return isValid(d) ? format(d, "MMM d, yyyy") : dateStr;
  } catch {
    return dateStr;
  }
}
