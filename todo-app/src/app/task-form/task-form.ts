import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Task } from '../models/task.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm implements OnChanges {
  @Input() taskToEdit: Task | null = null;
  @Output() save = new EventEmitter<Partial<Task>>();
  @Output() cancel = new EventEmitter<void>();

  taskForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1)]],
      description: [''],
      dueDate: [''],
      priority: ['medium', Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['taskToEdit'] && this.taskToEdit) {
      this.taskForm.patchValue({
        title: this.taskToEdit.title,
        description: this.taskToEdit.description || '',
        dueDate: this.taskToEdit.dueDate ? this.taskToEdit.dueDate.toISOString().split('T')[0] : '',
        priority: this.taskToEdit.priority
      });
    } else if (changes['taskToEdit'] && !this.taskToEdit) {
      this.taskForm.reset({ priority: 'medium' });
    }
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;
      const taskData: Partial<Task> = {
        title: formValue.title,
        description: formValue.description || undefined,
        dueDate: formValue.dueDate ? new Date(formValue.dueDate) : undefined,
        priority: formValue.priority,
        completed: false
      };
      this.save.emit(taskData);
      if (!this.taskToEdit) {
        this.taskForm.reset({ priority: 'medium' });
      }
    }
  }

  onCancel(): void {
    this.cancel.emit();
    this.taskForm.reset({ priority: 'medium' });
  }
}
