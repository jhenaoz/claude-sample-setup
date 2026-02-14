import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./hooks/useTodos', () => ({
  useTodos: () => ({
    todos: [],
    filter: 'all' as const,
    setFilter: jest.fn(),
    loading: false,
    error: null,
    addTodo: jest.fn(),
    toggleTodo: jest.fn(),
    updateTodo: jest.fn(),
    deleteTodo: jest.fn(),
  }),
}));

describe('App', () => {
  it('renders the heading', () => {
    render(<App />);
    expect(screen.getByText('TODO App')).toBeInTheDocument();
  });

  it('renders the subtitle', () => {
    render(<App />);
    expect(screen.getByText('Keep track of your tasks')).toBeInTheDocument();
  });
});
