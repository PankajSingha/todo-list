// storage.js — Web Storage API persistence

import Todo, { setNextId } from "./todo.js";
import Project, { setNextProjectId } from "./project.js";

const STORAGE_KEY = "todo-app-data";

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Could not save to localStorage:", e);
  }
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    // Rehydrate plain objects back into class instances
    let maxTodoId = 0;
    let maxProjectId = 0;

    const projects = data.projects.map((pData) => {
      const project = new Project(pData.name);
      project.id = pData.id;
      if (pData.id > maxProjectId) maxProjectId = pData.id;

      project.todos = (pData.todos || []).map((tData) => {
        const todo = new Todo(
          tData.title,
          tData.description,
          tData.dueDate,
          tData.priority,
          tData.notes,
          tData.checklist || [],
        );
        todo.id = tData.id;
        todo.completed = tData.completed;
        todo.createdAt = tData.createdAt;
        if (tData.id > maxTodoId) maxTodoId = tData.id;
        return todo;
      });

      return project;
    });

    // Keep id counters ahead of any restored id
    setNextId(maxTodoId + 1);
    setNextProjectId(maxProjectId + 1);

    return { projects, activeProjectId: data.activeProjectId };
  } catch (e) {
    console.warn("Could not load from localStorage:", e);
    return null;
  }
}
