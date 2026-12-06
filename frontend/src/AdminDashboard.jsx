
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");


  const fetchMenuItems = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    setError("");

    const { error } = await supabase
      .from("menu_items")
      .insert([
        {
          name,
          category,
          price: Number(price),
          description,
          available: true,
        },
      ]);

    if (error) {
      setError(error.message);
      return;
    }

    setName("");
    setCategory("");
    setPrice("");
    setDescription("");

    await fetchMenuItems();
    alert("Menu item added successfully!");
  };


  const handleToggleAvailability = async (item) => {
  const { error } = await supabase
    .from("menu_items")
    .update({ available: !item.available })
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  await fetchMenuItems();
};

const startEditing = (item) => {
  setEditingId(item.id);
  setEditName(item.name);
  setEditCategory(item.category);
  setEditPrice(item.price);
  setEditDescription(item.description || "");
};

const handleUpdateItem = async (e) => {
  e.preventDefault();
  setError("");

  const { error } = await supabase
    .from("menu_items")
    .update({
      name: editName,
      category: editCategory,
      price: Number(editPrice),
      description: editDescription,
    })
    .eq("id", editingId);

  if (error) {
    setError(error.message);
    return;
  }

  setEditingId(null);
  await fetchMenuItems();
  alert("Menu item updated successfully!");
};

const handleDeleteItem = async (item) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${item.name}?`
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", item.id);

  if (error) {
    setError(error.message);
    return;
  }

  await fetchMenuItems();
  alert("Menu item deleted successfully!");
};
  
  return (
    <div className="admin-dashboard">
      <h1>JACK n GRILL Admin</h1>

      <h2>Add New Menu Item</h2>

      <form onSubmit={handleAddItem}>
        <input
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          min="0.01"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit">Add Menu Item</button>
      </form>

      {error && <p className="login-error">{error}</p>}

      <h2>Menu Management</h2>

      {loading && <p>Loading menu items...</p>}

      {!loading && (
        <>
          <p>Total menu items: {items.length}</p>

          {items.map((item) => (
            <div key={item.id} className="admin-menu-item">
              <h3>{item.name}</h3>
              <p>Category: {item.category}</p>
              <p>Price: ₹{item.price}</p>
             <p>
  Status: {item.available ? "Available" : "Unavailable"}
</p>

<button onClick={() => handleToggleAvailability(item)}>
  {item.available ? "Mark Unavailable" : "Mark Available"}
</button>

<button onClick={() => startEditing(item)}>
  Edit
</button>

<button
  onClick={() => handleDeleteItem(item)}
  style={{ backgroundColor: "#b83232" }}
>
  Delete
</button>

{editingId === item.id && (
  <form onSubmit={handleUpdateItem}>
    <input
      value={editName}
      onChange={(e) => setEditName(e.target.value)}
      placeholder="Item name"
      required
    />

    <input
      value={editCategory}
      onChange={(e) => setEditCategory(e.target.value)}
      placeholder="Category"
      required
    />

    <input
      type="number"
      min="0.01"
      step="0.01"
      value={editPrice}
      onChange={(e) => setEditPrice(e.target.value)}
      placeholder="Price"
      required
    />

    <textarea
      value={editDescription}
      onChange={(e) => setEditDescription(e.target.value)}
      placeholder="Description"
    />

    <button type="submit">Save Changes</button>

    <button type="button" onClick={() => setEditingId(null)}>
      Cancel
    </button>
  </form>
)}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
