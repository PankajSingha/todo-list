// app.js — Application logic (no DOM code)

import Todo from "./todo.js";
import Project from "./project.js";
import { saveData, loadData } from "./storage.js";

let projects = [];
let activeProjectId = null;

// ── Initialisation ──────────────────────────────────────────────

export function init() {
  const data = loadData();
  if (data) {
    projects = data.projects;
    activeProjectId = data.activeProjectId;
  }

  // Guarantee at least one default project
  if (projects.length === 0) {
    const defaultProject = createProject("Default");
    activeProjectId = defaultProject.id;
  }
}

// ── Projects ────────────────────────────────────────────────────

export function getProjects() {
  return projects;
}

export function getActiveProject() {
  return projects.find((p) => p.id === activeProjectId) || projects[0];
}

export function setActiveProject(projectId) {
  activeProjectId = projectId;
  persist();
}

export function createProject(name) {
  const project = new Project(name);
  projects.push(project);
  persist();
  return project;
}

export function deleteProject(projectId) {
  projects = projects.filter((p) => p.id !== projectId);
  if (activeProjectId === projectId) {
    activeProjectId = projects.length > 0 ? projects[0].id : null;
  }
  persist();
}

export function renameProject(projectId, newName) {
  const project = projects.find((p) => p.id === projectId);
  if (project) {
    project.name = newName;
    persist();
  }
}

// ── Todos ───────────────────────────────────────────────────────

export function addTodo(projectId, { title, description, dueDate, priority, notes }) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  const todo = new Todo(title, description, dueDate, priority, notes);
  project.addTodo(todo);
  persist();
  return todo;
}

export function deleteTodo(projectId, todoId) {
  const project = projects.find((p) => p.id === projectId);
  if (project) {
    project.removeTodo(todoId);
    persist();
  }
}

export function toggleTodoComplete(projectId, todoId) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) return;
  const todo = project.getTodo(todoId);
  if (todo) {
    todo.completed = !todo.completed;
    persist();
  }
}

export function updateTodo(projectId, todoId, updates) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) return;
  const todo = project.getTodo(todoId);
  if (todo) {
    Object.assign(todo, updates);
    persist();
  }
}

export function getTodo(projectId, todoId) {
  const project = projects.find((p) => p.id === projectId);
  return project ? project.getTodo(todoId) : null;
}

// ── Checklist helpers ───────────────────────────────────────────

export function addChecklistItem(projectId, todoId, text) {
  const todo = getTodo(projectId, todoId);
  if (todo) {
    if (!todo.checklist) todo.checklist = [];
    todo.checklist.push({ text, done: false });
    persist();
  }
}

export function toggleChecklistItem(projectId, todoId, index) {
  const todo = getTodo(projectId, todoId);
  if (todo && todo.checklist[index]) {
    todo.checklist[index].done = !todo.checklist[index].done;
    persist();
  }
}

export function removeChecklistItem(projectId, todoId, index) {
  const todo = getTodo(projectId, todoId);
  if (todo) {
    todo.checklist.splice(index, 1);
    persist();
  }
}

// ── Persistence ─────────────────────────────────────────────────

function persist() {
  saveData({ projects, activeProjectId });
}
