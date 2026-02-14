import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItem from '../TodoItem';
import { Todo } from '../../types/todo';

const mockTodo: Todo = {
  id: '1',
  title: 'Test Todo',
  description: 'Test description',
  completed: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('TodoItem', () => {
  const mockToggle = jest.fn().mockResolvedValue(undefined);
  const mockUpdate = jest.fn().mockResolvedValue(undefined);
  const mockDelete = jest.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders todo title and description', () => {
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    expect(screen.getByTestId('todo-title')).toHaveTextContent('Test Todo');
    expect(screen.getByTestId('todo-description')).toHaveTextContent(
      'Test description',
    );
  });

  it('calls onToggle when checkbox clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    await user.click(screen.getByTestId('todo-checkbox'));
    expect(mockToggle).toHaveBeenCalledWith('1');
  });

  it('calls onDelete when delete button clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    await user.click(screen.getByTestId('todo-delete-btn'));
    expect(mockDelete).toHaveBeenCalledWith('1');
  });

  it('enters edit mode when edit button clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    await user.click(screen.getByTestId('todo-edit-btn'));
    expect(screen.getByTestId('todo-edit-title')).toBeInTheDocument();
  });

  it('applies line-through for completed todos and keeps text visible', () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(
      <TodoItem
        todo={completedTodo}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    const title = screen.getByTestId('todo-title');
    expect(title).toHaveClass('line-through');
    expect(title).toHaveTextContent('Test Todo');
    expect(screen.getByTestId('todo-description')).toHaveTextContent(
      'Test description',
    );
  });
});
