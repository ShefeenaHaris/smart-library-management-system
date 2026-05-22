import React, { useEffect, useState } from "react";
import axios from "axios";

function Books() {

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    barcode: "",
    title: "",
    author: "",
    total_quantity: "",
    available_quantity: ""
  });

  // 🔷 Fetch Books
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = () => {
    axios.get("http://127.0.0.1:8000/api/books/")
      .then(res => setBooks(res.data.data))
      .catch(err => console.log(err));
  };

  // 🔷 Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 🔷 Barcode Scan FIXED
  const handleBarcodeScan = (e) => {
    if (e.key === "Enter") {
      const value = e.target.value;

      setFormData(prev => ({
        ...prev,
        barcode: value
      }));

      e.target.value = "";
    }
  };

  // 🔷 Submit
  const handleSubmit = () => {

    if (!formData.barcode || !formData.title) {
      alert("Barcode & Title required!");
      return;
    }

    if (editMode) {
      axios.put(
        `http://127.0.0.1:8000/api/books/update/${formData.barcode}/`,
        formData
      )
      .then(() => {
        fetchBooks();
        resetForm();
      })
      .catch(err => alert(JSON.stringify(err.response.data)));

    } else {
      axios.post(
        "http://127.0.0.1:8000/api/books/add/",
        formData
      )
      .then(() => {
        fetchBooks();
        resetForm();
      })
      .catch(err => alert(JSON.stringify(err.response.data)));
    }
  };

  // 🔷 Delete
  const handleDelete = (barcode) => {
    if (window.confirm("Delete this book?")) {
      axios.delete(`http://127.0.0.1:8000/api/books/delete/${barcode}/`)
        .then(() => fetchBooks());
    }
  };

  // 🔷 Edit
  const handleEdit = (book) => {
    setFormData(book);
    setEditMode(true);
    setShowForm(true);
  };

  // 🔷 Reset
  const resetForm = () => {
    setFormData({
      barcode: "",
      title: "",
      author: "",
      total_quantity: "",
      available_quantity: ""
    });
    setEditMode(false);
    setShowForm(false);
  };

  // 🔷 Search
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(search.toLowerCase()) ||
    book.author.toLowerCase().includes(search.toLowerCase()) ||
    book.barcode.includes(search)
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">📚 Book Management</h1>

      <div className="flex justify-between mb-4">
        <input
          type="text"
          placeholder="Search..."
          className="border p-2 w-1/2 rounded"
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Book
        </button>
      </div>

      {/* TABLE */}
<div className="bg-white shadow-lg rounded-xl overflow-hidden">
  <table className="w-full text-sm text-left">

    {/* HEADER */}
    <thead className="bg-blue-600 text-white uppercase text-xs">
      <tr>
        <th className="px-6 py-3">Barcode</th>
        <th className="px-6 py-3">Title</th>
        <th className="px-6 py-3">Author</th>
        <th className="px-6 py-3 text-center">Total</th>
        <th className="px-6 py-3 text-center">Available</th>
        <th className="px-6 py-3 text-center">Actions</th>
      </tr>
    </thead>

    {/* BODY */}
    <tbody className="divide-y">

      {filteredBooks.length > 0 ? (
        filteredBooks.map((book) => (
          <tr
            key={book.barcode}
            className="hover:bg-gray-100 transition"
          >
            <td className="px-6 py-3 font-medium text-gray-700">
              {book.barcode}
            </td>

            <td className="px-6 py-3">{book.title}</td>

            <td className="px-6 py-3 text-gray-600">
              {book.author}
            </td>

            <td className="px-6 py-3 text-center font-semibold">
              {book.total_quantity}
            </td>

            <td className="px-6 py-3 text-center">
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                {book.available_quantity}
              </span>
            </td>

            {/* ACTION BUTTONS */}
            <td className="px-6 py-3 flex justify-center gap-2">

              {/* EDIT */}
              <button
                onClick={() => handleEdit(book)}
                className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-md text-xs font-semibold transition"
              >
                ✏️ Edit
              </button>

              {/* DELETE */}
              <button
                onClick={() => handleDelete(book.barcode)}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-semibold transition"
              >
                🗑 Delete
              </button>

            </td>

          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="6" className="text-center py-6 text-gray-500">
            No books found 📚
          </td>
        </tr>
      )}

    </tbody>
  </table>
</div>

{showForm && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">

    <div className="bg-white p-6 rounded-lg w-96 shadow-lg">

      <h2 className="text-lg font-bold mb-4">
        {editMode ? "Edit Book" : "Add Book"}
      </h2>

      {/* 🔷 Barcode */}
      <label className="block text-sm font-semibold">Barcode</label>
      <input
        type="text"
        name="barcode"
        value={formData.barcode}
        onChange={handleChange}
        onKeyDown={handleBarcodeScan}
        disabled={editMode}
        className="border p-2 w-full mb-3"
        placeholder="Scan or enter barcode"
      />

      {/* 🔷 Title */}
      <label className="block text-sm font-semibold">Book Title</label>
      <input
        name="title"
        value={formData.title}
        onChange={handleChange}
        className="border p-2 w-full mb-3"
      />

      {/* 🔷 Author */}
      <label className="block text-sm font-semibold">Author Name</label>
      <input
        name="author"
        value={formData.author}
        onChange={handleChange}
        className="border p-2 w-full mb-3"
      />

      {/* 🔷 Total Quantity */}
      <label className="block text-sm font-semibold">Total Quantity</label>
      <input
        type="number"
        name="total_quantity"
        value={formData.total_quantity}
        onChange={handleChange}
        className="border p-2 w-full mb-3"
      />

      {/* 🔷 Available Quantity */}
      <label className="block text-sm font-semibold">Available Quantity</label>
      <input
        type="number"
        name="available_quantity"
        value={formData.available_quantity}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      />

      {/* 🔷 Buttons */}
      <div className="flex justify-between">
        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {editMode ? "Update" : "Add"}
        </button>

        <button
          onClick={resetForm}
          className="bg-gray-400 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
      </div>

    </div>
  </div>
)}

    </div>
  );
}

export default Books;