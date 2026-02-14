import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TodosService } from './todos.service';

describe('TodosService', () => {
  let service: TodosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TodosService],
    }).compile();
    service = module.get<TodosService>(TodosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a todo', () => {
      const todo = service.create({ title: 'Test' });
      expect(todo.title).toBe('Test');
      expect(todo.completed).toBe(false);
      expect(todo.id).toBeDefined();
    });

    it('should create a todo with description', () => {
      const todo = service.create({ title: 'Test', description: 'A desc' });
      expect(todo.description).toBe('A desc');
    });
  });

  describe('findAll', () => {
    it('should return empty array initially', () => {
      expect(service.findAll()).toEqual([]);
    });

    it('should return all todos', () => {
      service.create({ title: 'One' });
      service.create({ title: 'Two' });
      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException for non-existent id', () => {
      expect(() => service.findOne('nonexistent')).toThrow(NotFoundException);
    });

    it('should return a single todo', () => {
      const created = service.create({ title: 'Test' });
      const found = service.findOne(created.id);
      expect(found.id).toBe(created.id);
    });
  });

  describe('update', () => {
    it('should update a todo title', () => {
      const created = service.create({ title: 'Old' });
      const updated = service.update(created.id, { title: 'New' });
      expect(updated.title).toBe('New');
    });

    it('should toggle completed', () => {
      const created = service.create({ title: 'Test' });
      const updated = service.update(created.id, { completed: true });
      expect(updated.completed).toBe(true);
    });

    it('should preserve title and description when toggling completed', () => {
      const created = service.create({
        title: 'My Task',
        description: 'My Description',
      });
      const updated = service.update(created.id, { completed: true });
      expect(updated.completed).toBe(true);
      expect(updated.title).toBe('My Task');
      expect(updated.description).toBe('My Description');
    });
  });

  describe('remove', () => {
    it('should remove a todo', () => {
      const created = service.create({ title: 'Test' });
      service.remove(created.id);
      expect(service.findAll()).toHaveLength(0);
    });

    it('should throw NotFoundException for non-existent id', () => {
      expect(() => service.remove('nonexistent')).toThrow(NotFoundException);
    });
  });
});
