import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {

  const username = localStorage.getItem("username");
  const navigate = useNavigate();

  const [data, setData] = useState({
    issued_books: 0,
    overdue_books: 0,
    total_fine: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/student/dashboard/${username}/`)
      .then(res => {
        setData({
          issued_books: res.data.data?.books_taken || 0,
          overdue_books: res.data.data?.overdue_books || 0,
          total_fine: res.data.data?.total_fine || 0
        });
        setLoading(false);
      })
      .catch(err => {
        console.log(err);
        setLoading(false);
      });
  }, [username]);

  if (loading) {
    return <div className="p-6 text-center text-xl">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* 🔷 Sidebar */}
      <div className="w-64 bg-blue-800 text-white flex flex-col">
        <h2 className="text-2xl font-bold p-4 border-b border-blue-600">
          Student Panel
        </h2>

        <nav className="flex flex-col p-4 space-y-3">
          <button onClick={() => navigate("/student-dashboard")} className="bg-blue-600 p-2 rounded">Dashboard</button>
          <button onClick={() => navigate("/my-books")} className="hover:bg-blue-600 p-2 rounded">My Books</button>
          <button onClick={() => navigate("/profile")} className="hover:bg-blue-600 p-2 rounded">Profile</button>
          <button onClick={() => navigate("/attendance-student")} className="hover:bg-blue-600 p-2 rounded">Attendance</button>
        </nav>
      </div>

      {/* 🔷 Main */}
      <div className="flex-1 flex flex-col">

        {/* 🔷 Navbar */}
        <div className="bg-white shadow p-4 flex justify-between">
          <h1 className="text-xl font-semibold">Dashboard</h1>

          <span className="text-gray-600">
            Welcome, <b>{username}</b>
          </span>
        </div>

        {/* 🔷 Cards */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">

          <Card title="Books Issued" value={data.issued_books} color="text-blue-600" />
          <Card title="Overdue Books" value={data.overdue_books} color="text-red-600" />
          <Card title="Total Fine" value={`₹ ${data.total_fine}`} color="text-yellow-600" />

          <div
            onClick={() => navigate("/all-books")}
            className="bg-white p-6 rounded-2xl shadow hover:shadow-lg cursor-pointer text-center"
          >
            <h2 className="text-gray-500">View Books</h2>
            <p className="text-blue-600 font-bold">Open →</p>
          </div>

        </div>

      </div>
    </div>
  );
}

// 🔥 Card Component
function Card({ title, value, color }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
      <h2 className="text-gray-500">{title}</h2>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}