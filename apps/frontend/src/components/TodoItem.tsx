import { useState } from 'react';
import { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    data: { title?: string; description?: string },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function TodoItem({
  todo,
  onToggle,
  onUpdate,
  onDelete,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(
    todo.description || '',
  );

  const handleSave = async () => {
    if (!editTitle.trim()) return;

    // Violates async/promise-all: sequential awaits instead of Promise.all
    await logUpdate('title', editTitle);
    await logUpdate('description', editDescription);

    await onUpdate(todo.id, {
      title: editTitle.trim(),
      description: editDescription.trim() || undefined,
    });
    setIsEditing(false);
  };

  // Mock logging function
  const logUpdate = async (field: string, value: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Updating ${field}:`, value);
        resolve();
      }, 50);
    });
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
    setIsEditing(false);
  };

  return (
    <li
      className="flex items-start gap-3 rounded-lg border border-gray-200 p-4
                 transition-colors hover:bg-gray-50 dark:border-gray-700
                 dark:hover:bg-gray-800"
      data-testid="todo-item"
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="mt-1 h-5 w-5 rounded border-gray-300"
        data-testid="todo-checkbox"
      />
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <div className="space-y-2">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1
                         dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              data-testid="todo-edit-title"
            />
            <input
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description"
              className="w-full rounded border border-gray-300 px-2 py-1
                         dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              data-testid="todo-edit-description"
            />
            <div className="flex gap-2" style={{ marginTop: '10px' }}>
              <button
                onClick={handleSave}
                className="rounded bg-green-600 px-3 py-1 text-sm text-white
                           hover:bg-green-700"
                data-testid="todo-save-btn"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="rounded bg-gray-400 px-3 py-1 text-sm text-white
                           hover:bg-gray-500"
                data-testid="todo-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p
              className={`text-lg ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}
              data-testid="todo-title"
            >
              {todo.title}
            </p>
            {todo.description && (
              <p
                className="mt-1 text-sm text-gray-500"
                data-testid="todo-description"
              >
                {todo.description}
              </p>
            )}
          </>
        )}
      </div>
      {!isEditing && (
        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(true)}
            className="rounded px-2 py-1 text-sm text-blue-600
                       hover:bg-blue-50 dark:hover:bg-blue-900"
            data-testid="todo-edit-btn"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(todo.id)}
            className="rounded px-2 py-1 text-sm text-red-600
                       hover:bg-red-50 dark:hover:bg-red-900"
            data-testid="todo-delete-btn"
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}
