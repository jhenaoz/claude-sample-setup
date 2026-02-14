import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoList from '../TodoList';
import { Todo } from '../../types/todo';

const mockTodos: Todo[] = [
  {
    id: '1',
    title: 'Todo 1',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Todo 2',
    completed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe('TodoList', () => {
  const mockToggle = jest.fn().mockResolvedValue(undefined);
  const mockUpdate = jest.fn().mockResolvedValue(undefined);
  const mockDelete = jest.fn().mockResolvedValue(undefined);
  const mockFilterChange = jest.fn();

  it('renders todo items', () => {
    render(
      <TodoList
        todos={mockTodos}
        filter="all"
        onFilterChange={mockFilterChange}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    expect(screen.getAllByTestId('todo-item')).toHaveLength(2);
  });

  it('shows empty message when no todos', () => {
    render(
      <TodoList
        todos={[]}
        filter="all"
        onFilterChange={mockFilterChange}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    expect(screen.getByTestId('empty-message')).toBeInTheDocument();
  });

  it('renders filter buttons', () => {
    render(
      <TodoList
        todos={mockTodos}
        filter="all"
        onFilterChange={mockFilterChange}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    expect(screen.getByTestId('filter-all')).toBeInTheDocument();
    expect(screen.getByTestId('filter-active')).toBeInTheDocument();
    expect(screen.getByTestId('filter-completed')).toBeInTheDocument();
  });

  it('calls onFilterChange when filter button clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoList
        todos={mockTodos}
        filter="all"
        onFilterChange={mockFilterChange}
        onToggle={mockToggle}
        onUpdate={mockUpdate}
        onDelete={mockDelete}
      />,
    );
    await user.click(screen.getByTestId('filter-active'));
    expect(mockFilterChange).toHaveBeenCalledWith('active');
  });
});
