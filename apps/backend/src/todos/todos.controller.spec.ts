import { Test, TestingModule } from '@nestjs/testing';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

describe('TodosController', () => {
  let controller: TodosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [TodosService],
    }).compile();
    controller = module.get<TodosController>(TodosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an empty array', () => {
      expect(controller.findAll()).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create and return a todo', () => {
      const result = controller.create({ title: 'Test Todo' });
      expect(result.title).toBe('Test Todo');
      expect(result.completed).toBe(false);
    });
  });

  describe('update', () => {
    it('should update and return a todo', () => {
      const created = controller.create({ title: 'Original' });
      const updated = controller.update(created.id, { title: 'Updated' });
      expect(updated.title).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should remove a todo', () => {
      const created = controller.create({ title: 'To Delete' });
      controller.remove(created.id);
      expect(controller.findAll()).toHaveLength(0);
    });
  });
});
