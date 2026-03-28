import { useState } from "react";

interface TodoItem {
  id: string;
  text: string;
}

// BUG: Using array index as key — when first item is removed, React removes the LAST DOM node
// instead of the correct one, causing internal component state to be associated with wrong items
export function TodoList() {
  const [items, setItems] = useState<TodoItem[]>([
    { id: "a", text: "Apple" },
    { id: "b", text: "Banana" },
    { id: "c", text: "Cherry" },
  ]);

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const sortAlphabetically = () => {
    setItems((prev) => [...prev].sort((a, b) => a.text.localeCompare(b.text)));
  };

  return (
    <div>
      <button data-testid="sort-btn" onClick={sortAlphabetically}>
        Sort A-Z
      </button>
      <ul data-testid="todo-list">
        {items.map((item) => (
          <li key={item.id} data-testid={`item-${item.id}`}>
            <TodoItemRow item={item} onRemove={removeItem} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TodoItemRow({
  item,
  onRemove,
}: {
  item: TodoItem;
  onRemove: (id: string) => void;
}) {
  // Each item has local editing state — this is what goes wrong with index keys
  const [editing, setEditing] = useState(false);

  return (
    <div>
      <span data-testid={`text-${item.id}`}>{item.text}</span>
      <span data-testid={`editing-${item.id}`}>{editing ? "yes" : "no"}</span>
      <button
        data-testid={`edit-${item.id}`}
        onClick={() => setEditing(true)}
      >
        Edit
      </button>
      <button
        data-testid={`remove-${item.id}`}
        onClick={() => onRemove(item.id)}
      >
        Remove
      </button>
    </div>
  );
}
