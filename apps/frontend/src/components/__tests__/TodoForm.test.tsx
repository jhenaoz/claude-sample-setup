import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from '../TodoForm';

describe('TodoForm', () => {
  const mockOnAdd = jest.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    mockOnAdd.mockClear();
  });

  it('renders input and button', () => {
    render(<TodoForm onAdd={mockOnAdd} />);
    expect(screen.getByTestId('todo-title-input')).toBeInTheDocument();
    expect(screen.getByTestId('todo-submit-btn')).toBeInTheDocument();
  });

  it('calls onAdd with title when submitted', async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    await user.type(screen.getByTestId('todo-title-input'), 'New Todo');
    await user.click(screen.getByTestId('todo-submit-btn'));

    expect(mockOnAdd).toHaveBeenCalledWith('New Todo', undefined);
  });

  it('does not call onAdd with empty title', async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    await user.click(screen.getByTestId('todo-submit-btn'));

    expect(mockOnAdd).not.toHaveBeenCalled();
  });

  it('clears inputs after submission', async () => {
    const user = userEvent.setup();
    render(<TodoForm onAdd={mockOnAdd} />);

    const titleInput = screen.getByTestId(
      'todo-title-input',
    ) as HTMLInputElement;
    await user.type(titleInput, 'New Todo');
    await user.click(screen.getByTestId('todo-submit-btn'));

    expect(titleInput.value).toBe('');
  });
});
