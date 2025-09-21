"use client"
import { useState, useEffect } from "react";

type Item = {
  _id: string;
  name: string;
  email: string;
};

export default function CrudForm() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  // Fetch items from DB
  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      if (Array.isArray(data)) {
        setItems(data);
      }
    } catch (err) {
      // handle error
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    try {
      let res, data;
      if (editId) {
        // Edit existing item
        res = await fetch('/api/items', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ _id: editId, name, email })
        });
        data = await res.json();
      } else {
        // Add new item
        res = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email })
        });
        data = await res.json();
      }
      if (res.ok && data.success) {
        setName("");
        setEmail("");
        setEditId(null);
        fetchItems(); // Refresh items from DB
      } else {
        alert(data.error || 'Failed to save item');
      }
    } catch (err) {
      alert('Error connecting to server');
    }
  };

  //Delete item from DB
  const handleDelete = async (_id: string) => {
    try {
      const res = await fetch('/api/items', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchItems();
      } else {
        alert(data.error || 'Failed to delete item');
      }
    } catch (err) {
      alert('Error connecting to server');
    }
  };

  //Edit item (local only)
  const handleEdit = (item: Item) => {
    setName(item.name);
    setEmail(item.email);
    setEditId(item._id);
  };

  return (
    <div className="flex flex-col items-center p-40 p-6">
      <h1 className="text-2xl font-bold mb-6">CRUD Form </h1>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white shadow-md rounded-2xl p-6 mb-6"
      >
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Name</label>
          <input
            type="text"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter name"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Email</label>
          <input
            type="email"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-400 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg"
        >
          {editId !== null ? "UPDATE" : "ADD"}
        </button>
      </form>

      {/* Data Table */}
      <div className="w-full max-w-md">
        {items.length === 0 ? (
          <p className="text-gray-500 text-center">No items yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item._id}
                className="flex justify-between items-center bg-gray-100 p-3 rounded-lg shadow-sm"
              >
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-gray-600">{item.email}</p>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="px-3 py-1 bg-blue-400 hover:bg-blue-600 text-white rounded-lg"
                  >
                    EDIT
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg"
                  >
                    DELETE
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

