// project.js — Project data model

let nextProjectId = 1;

export default class Project {
  constructor(name) {
    this.id = nextProjectId++;
    this.name = name;
    this.todos = [];
  }

  addTodo(todo) {
    this.todos.push(todo);
  }

  removeTodo(todoId) {
    this.todos = this.todos.filter((t) => t.id !== todoId);
  }

  getTodo(todoId) {
    return this.todos.find((t) => t.id === todoId);
  }
}

export function setNextProjectId(id) {
  nextProjectId = id;
}
