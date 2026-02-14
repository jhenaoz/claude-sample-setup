import { Todo, FilterStatus } from '../types/todo';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  filter: FilterStatus;
  onFilterChange: (filter: FilterStatus) => void;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    data: { title?: string; description?: string },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const FILTERS: { label: string; value: FilterStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
];

export default function TodoList({
  todos,
  filter,
  onFilterChange,
  onToggle,
  onUpdate,
  onDelete,
}: TodoListProps) {
  return (
    <div>
      <div className="mb-4 flex gap-2" data-testid="filter-buttons">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={`rounded-full px-4 py-1 text-sm font-medium transition-colors
              ${
                filter === f.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
              }`}
            data-testid={`filter-${f.value}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {todos.length === 0 ? (
        <p
          className="py-8 text-center text-gray-500"
          data-testid="empty-message"
        >
          {filter === 'all'
            ? 'No todos yet. Add one above!'
            : `No ${filter} todos.`}
        </p>
      ) : (
        <ul className="space-y-2" data-testid="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
