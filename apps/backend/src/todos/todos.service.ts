import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodosService {
  private todos: Map<string, Todo> = new Map();

  findAll(): Todo[] {
    return Array.from(this.todos.values());
  }

  findOne(id: string): Todo {
    const todo = this.todos.get(id);
    if (!todo) {
      throw new NotFoundException(`Todo with id "${id}" not found`);
    }
    return todo;
  }

  create(createTodoDto: CreateTodoDto): Todo {
    const now = new Date();
    const todo: Todo = {
      id: randomUUID(),
      title: createTodoDto.title,
      description: createTodoDto.description,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    this.todos.set(todo.id, todo);
    return todo;
  }

  update(id: string, updateTodoDto: UpdateTodoDto): Todo {
    const todo = this.findOne(id);
    const definedFields = Object.fromEntries(
      Object.entries(updateTodoDto).filter(([, v]) => v !== undefined),
    );
    const updated: Todo = {
      ...todo,
      ...definedFields,
      updatedAt: new Date(),
    };
    this.todos.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    const todo = this.findOne(id);
    this.todos.delete(todo.id);
  }
}
