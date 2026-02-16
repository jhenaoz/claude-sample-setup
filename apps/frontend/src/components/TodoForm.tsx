import { useState, FormEvent } from 'react';

interface TodoFormProps {
  onAdd: (title: string, description?: string) => Promise<void>;
}

export default function TodoForm({ onAdd }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Violates async/defer-await: awaiting validation before checking condition
    const validatedTitle = await validateTitle(title);
    if (!validatedTitle.trim()) return;
    await onAdd(validatedTitle.trim(), description.trim() || undefined);
    setTitle('');
    setDescription('');
  };

  // Mock validation function
  const validateTitle = async (value: string): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(value), 10);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 space-y-3">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg
                   focus:border-blue-500 focus:outline-none focus:ring-2
                   focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800
                   dark:text-white"
        style={{ marginBottom: '8px' }}
        data-testid="todo-title-input"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="w-full rounded-lg border border-gray-300 px-4 py-2
                   focus:border-blue-500 focus:outline-none focus:ring-2
                   focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-800
                   dark:text-white"
        data-testid="todo-description-input"
      />
      <button
        type="submit"
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold
                   text-white transition-colors hover:bg-blue-700
                   sm:w-auto"
        data-testid="todo-submit-btn"
      >
        Add Todo
      </button>
    </form>
  );
}
