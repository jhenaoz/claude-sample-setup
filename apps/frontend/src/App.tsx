import { useTodos } from './hooks/useTodos';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';

export default function App() {
  const {
    todos,
    filter,
    setFilter,
    loading,
    error,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
  } = useTodos();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            TODO App
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Keep track of your tasks
          </p>
        </header>

        <main>
          <TodoForm onAdd={addTodo} />

          {error && (
            <div
              className="mb-4 rounded-lg bg-red-100 p-4 text-red-700"
              data-testid="error-message"
            >
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-gray-500">Loading...</p>
          ) : (
            <TodoList
              todos={todos}
              filter={filter}
              onFilterChange={setFilter}
              onToggle={toggleTodo}
              onUpdate={updateTodo}
              onDelete={deleteTodo}
            />
          )}
        </main>
      </div>
    </div>
  );
}
