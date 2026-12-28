
import { useEffect, useState } from "react";
import "./App.css";

const API = "/api";

function App() {
  const [orders, setOrders] = useState({});
  const [searchId, setSearchId] = useState("");
  const [form, setForm] = useState({
    content: "",
    weight: "",
    status: "Processing",
  });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Get all orders
  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API}/orders`);
      if (!response.ok) throw new Error("Failed to fetch orders");

      const data = await response.json();
      setOrders(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add or Update order
  const saveOrder = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        content: form.content,
        weight: Number(form.weight),
        status: form.status,
      };

      let response;

      if (editId !== null) {
        response = await fetch(
          `${API}/replace_order?order_no=${editId}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
      } else {
        response = await fetch(`${API}/new_order_reqbody`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Operation failed");
      }

      setMessage(
        editId !== null
          ? `Order #${editId} updated successfully`
          : `Order #${data.order_id} added successfully`
      );

      resetForm();
      await fetchOrders();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load order into form for editing
  const editOrder = (id, order) => {
    setEditId(Number(id));

    setForm({
      content: order.content,
      weight: order.weight,
      status: order.status,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);
    setForm({
      content: "",
      weight: "",
      status: "Processing",
    });
  };

  // Delete order
  const deleteOrder = async (id) => {
    if (!window.confirm(`Are you sure you want to delete order #${id}?`)) {
      return;
    }

    try {
      const response = await fetch(`${API}/order/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Delete failed");
      }

      setMessage(`Order #${id} deleted successfully`);

      if (editId === Number(id)) resetForm();

      await fetchOrders();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Search order
  const searchOrder = async () => {
    if (!searchId.trim()) {
      fetchOrders();
      return;
    }

    try {
      const response = await fetch(`${API}/status/${searchId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Order not found");
      }

      setOrders({ [searchId]: data });
      setMessage(`Showing order #${searchId}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Latest order
  const latestOrder = async () => {
    try {
      const response = await fetch(`${API}/status/latest`);
      const data = await response.json();

      if (!response.ok) throw new Error("Could not fetch latest order");

      const id = Math.max(...Object.keys(orders).map(Number));
      setOrders({ [id]: data });
      setMessage(`Showing latest order #${id}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const statusClass = (status) =>
    status?.toLowerCase().replaceAll(" ", "-") || "";

  return (
    <div className="app">
      <header>
        <div>
          <h1>Order Management</h1>
          <p>Manage, update and track your orders</p>
        </div>

        <button className="secondary" onClick={fetchOrders}>
          ↻ Refresh All
        </button>
      </header>

      {message && (
        <div className="message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {/* Add / Update Form */}
      <section className="panel">
        <h2>{editId !== null ? `Update Order #${editId}` : "Add New Order"}</h2>

        <form onSubmit={saveOrder} className="add-form">
          <input
            type="text"
            name="content"
            placeholder="Product name"
            value={form.content}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="weight"
            placeholder="Weight (kg)"
            min="0.01"
            step="0.01"
            value={form.weight}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="Processing">Processing</option>
            <option value="On Transit">On Transit</option>
            <option value="Delivered">Delivered</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editId !== null
                ? "Update Order"
                : "Add Order"}
          </button>

          {editId !== null && (
            <button
              type="button"
              className="secondary"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* Search */}
      <section className="panel">
        <h2>Find Orders</h2>

        <div className="search">
          <input
            type="number"
            placeholder="Enter Order ID"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
          />

          <button onClick={searchOrder}>Search</button>

          <button
            className="secondary"
            onClick={() => {
              setSearchId("");
              fetchOrders();
            }}
          >
            Show All
          </button>

          <button className="secondary" onClick={latestOrder}>
            Latest Order
          </button>
        </div>
      </section>

      {/* Orders Table */}
      <section className="panel">
        <h2>All Orders ({Object.keys(orders).length})</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product</th>
                <th>Status</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {Object.entries(orders).map(([id, order]) => (
                <tr key={id}>
                  <td>#{id}</td>
                  <td>{order.content}</td>
                  <td>
                    <span className={`status ${statusClass(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>{order.weight} kg</td>
                  <td>
                    <div className="actions">
                      <button
                        className="small"
                        onClick={() => editOrder(id, order)}
                      >
                        Edit
                      </button>

                      <button
                        className="small danger"
                        onClick={() => deleteOrder(id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {Object.keys(orders).length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;
