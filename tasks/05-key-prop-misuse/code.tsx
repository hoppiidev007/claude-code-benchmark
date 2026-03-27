import { useState } from "react";

interface TodoItem {
  text: string;
  completed: boolean;
}

export function TodoList() {
  const [todos, setTodos] = useState<TodoItem[]>([
    { text: "Buy groceries", completed: false },
    { text: "Walk the dog", completed: true },
    { text: "Write blog post", completed: false },
  ]);
  const [newTodo, setNewTodo] = useState("");
  const [sortBy, setSortBy] = useState<"default" | "completed">("default");

  const sortedTodos = [...todos].sort((a, b) => {
    if (sortBy === "completed") {
      return Number(a.completed) - Number(b.completed);
    }
    return 0;
  });

  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos([...todos, { text: newTodo, completed: false }]);
    setNewTodo("");
  };

  const toggleTodo = (index: number) => {
    const updated = [...todos];
    updated[index].completed = !updated[index].completed;
    setTodos(updated);
  };

  const deleteTodo = (index: number) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div>
        <input
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="Add a todo..."
        />
        <button onClick={addTodo}>Add</button>
      </div>

      <button onClick={() => setSortBy(sortBy === "default" ? "completed" : "default")}>
        Sort by: {sortBy}
      </button>

      <ul>
        {sortedTodos.map((todo, index) => (
          <li key={index}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(index)}
            />
            <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
              {todo.text}
            </span>
            <button onClick={() => deleteTodo(index)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
