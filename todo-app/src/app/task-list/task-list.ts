import { Component, OnInit } from '@angular/core';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task.interface';
import { TaskItem } from '../task-item/task-item';
import { TaskForm } from '../task-form/task-form';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-task-list',
  imports: [CommonModule, FormsModule, TaskItem, TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  filter: 'all' | 'pending' | 'completed' = 'all';
  searchQuery = '';
  editingTask: Task | null = null;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.taskService.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.applyFilters();
    });
  }

  applyFilters(): void {
    let filtered = this.tasks;

    // Filter by status
    if (this.filter === 'pending') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.filter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    // Filter by search
    if (this.searchQuery) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(this.searchQuery.toLowerCase()))
      );
    }

    this.filteredTasks = filtered;
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onToggleComplete(id: string): void {
    this.taskService.toggleComplete(id);
  }

  onDelete(id: string): void {
    this.taskService.deleteTask(id);
  }

  onEdit(task: Task): void {
    this.editingTask = task;
  }

  onSave(taskData: Partial<Task>): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, taskData);
      this.editingTask = null;
    } else {
      this.taskService.addTask(taskData as Omit<Task, 'id' | 'createdAt'>);
    }
  }

  onCancelEdit(): void {
    this.editingTask = null;
  }
}
