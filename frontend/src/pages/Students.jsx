import React, { useEffect, useState } from "react";
import axios from "axios";

function Students() {

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    barcode: "",
    name: "",
    email: "",
    phone: "",   // ✅ FIXED
    password: "",
    student_id: "",
    department: "",
    year: ""
  });

  // 🔷 FETCH
  const fetchStudents = async () => {
    const res = await axios.get("http://127.0.0.1:8000/api/students/");
    setStudents(res.data.data || []);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // 🔷 INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 🔷 SUBMIT
  const handleSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(
          `http://127.0.0.1:8000/api/students/update/${formData.barcode}/`,
          formData
        );
        alert("Updated");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/students/add/",
          formData
        );
        alert("Added");
      }

      fetchStudents();
      resetForm();

    } catch (err) {
      alert(err.response?.data?.error || "Error");
    }
  };

  // 🔷 DELETE
  const handleDelete = async (barcode) => {
    await axios.delete(`http://127.0.0.1:8000/api/students/delete/${barcode}/`);
    fetchStudents();
  };

  // 🔷 EDIT
  const handleEdit = (s) => {
    setFormData({
      barcode: s.barcode,
      name: s.name,
      email: s.email,
      phone: s.phone || "",  // ✅ FIXED
      password: "",
      student_id: s.student_id,
      department: s.department,
      year: s.year
    });
    setEditMode(true);
    setShowForm(true);
  };

  // 🔷 RESET
  const resetForm = () => {
    setFormData({
      barcode: "",
      name: "",
      email: "",
      phone: "",
      password: "",
      student_id: "",
      department: "",
      year: ""
    });
    setEditMode(false);
    setShowForm(false);
  };

  // 🔷 FILTER
  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.barcode?.includes(search) ||
    s.department?.toLowerCase().includes(search)
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">Student Management</h1>

      {/* SEARCH */}
      <div className="flex justify-between mb-4">
        <input
          placeholder="Search..."
          className="border p-2 w-1/2 rounded"
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Student
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full text-center">

          <thead className="bg-blue-600 text-white">
            <tr>
              <th>Barcode</th>
              <th>Student ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th> {/* ✅ FIXED */}
              <th>Dept</th>
              <th>Year</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map(s => (
              <tr key={s.barcode} className="border hover:bg-gray-50">
                <td>{s.barcode}</td>
                <td>{s.student_id}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone}</td> {/* ✅ FIXED */}
                <td>{s.department}</td>
                <td>{s.year}</td>

                <td>
                  <button
                    onClick={() => handleEdit(s)}
                    className="bg-yellow-400 px-2 py-1 mr-2 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(s.barcode)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">

          <div className="bg-white p-6 rounded w-96">

            <h2 className="font-bold mb-3">
              {editMode ? "Edit Student" : "Add Student"}
            </h2>

            <input name="barcode" value={formData.barcode} onChange={handleChange} placeholder="Barcode" className="border p-2 w-full mb-2" disabled={editMode}/>
            <input name="student_id" value={formData.student_id} onChange={handleChange} placeholder="Student ID" className="border p-2 w-full mb-2"/>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="border p-2 w-full mb-2"/>
            <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="border p-2 w-full mb-2"/>

            {/* ✅ PHONE FIX */}
            <input 
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              className="border p-2 w-full mb-2"
            />

            {!editMode && (
              <input name="password" value={formData.password} onChange={handleChange} placeholder="Password" className="border p-2 w-full mb-2"/>
            )}

            <input name="department" value={formData.department} onChange={handleChange} placeholder="Department" className="border p-2 w-full mb-2"/>
            <input name="year" value={formData.year} onChange={handleChange} placeholder="Year" className="border p-2 w-full mb-2"/>

            <div className="flex justify-between mt-3">
              <button onClick={handleSubmit} className="bg-green-600 text-white px-4 py-2 rounded">
                Save
              </button>

              <button onClick={resetForm} className="bg-gray-500 text-white px-4 py-2 rounded">
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Students;