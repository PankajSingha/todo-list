// todo.js — Todo data model (class-based)

let nextId = 1;

export default class Todo {
  constructor(title, description = "", dueDate = "", priority = "low", notes = "", checklist = []) {
    this.id = nextId++;
    this.title = title;
    this.description = description;
    this.dueDate = dueDate;
    this.priority = priority; // "low" | "medium" | "high"
    this.notes = notes;
    this.checklist = checklist; // [{ text: string, done: boolean }]
    this.completed = false;
    this.createdAt = new Date().toISOString();
  }

  toggleComplete() {
    this.completed = !this.completed;
  }

  setPriority(priority) {
    this.priority = priority;
  }

  update({ title, description, dueDate, priority, notes }) {
    if (title !== undefined) this.title = title;
    if (description !== undefined) this.description = description;
    if (dueDate !== undefined) this.dueDate = dueDate;
    if (priority !== undefined) this.priority = priority;
    if (notes !== undefined) this.notes = notes;
  }

  addChecklistItem(text) {
    this.checklist.push({ text, done: false });
  }

  toggleChecklistItem(index) {
    if (this.checklist[index]) {
      this.checklist[index].done = !this.checklist[index].done;
    }
  }

  removeChecklistItem(index) {
    this.checklist.splice(index, 1);
  }
}

// Used when restoring from localStorage — keeps id counter in sync
export function setNextId(id) {
  nextId = id;
}
