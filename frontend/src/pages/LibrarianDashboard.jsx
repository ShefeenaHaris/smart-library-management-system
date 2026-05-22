

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function LibrarianDashboard() {
  const username = localStorage.getItem("username");
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_titles: 0,
    total_copies: 0,
    available_copies: 0,
    total_students: 0,
    issued_books: 0,
    returned_books: 0,
    overdue_books: 0
  });

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/dashboard/")
      .then(res => {
        setStats(res.data.data);
      })
      .catch(err => console.error(err));
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <div className="w-64 bg-blue-700 text-white flex flex-col">
        <h2 className="text-2xl font-bold p-4 border-b border-blue-500">
          Library Admin
        </h2>

        <nav className="flex flex-col p-4 space-y-3">
          <Link to="/librarian-dashboard" className="hover:bg-blue-600 p-2 rounded">Dashboard</Link>
          <Link to="/books" className="hover:bg-blue-600 p-2 rounded">Books</Link>
          <Link to="/students" className="hover:bg-blue-600 p-2 rounded">Students</Link>
          <Link to="/issue-return" className="hover:bg-blue-600 p-2 rounded">Issue & Return</Link>
          <Link to="/attendance" className="hover:bg-blue-600 p-2 rounded">Attendance</Link>
        </nav>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">

        {/* Navbar */}
        <div className="bg-white shadow p-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Dashboard</h1>

          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              Welcome, <b>{username}</b>
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="p-6 grid grid-cols-3 sm:grid-cols-1 lg:grid-cols-5 gap-6">

          <Card title="📚 Books" value={stats.total_titles} color="text-purple-600" />
          <Card title="📦 Total Copies" value={stats.total_copies} color="text-purple-600" />
          <Card title="✅ Available Copies" value={stats.available_copies} color="text-purple-600" />
          <Card title="👨‍🎓 Students" value={stats.total_students} color="text-purple-600" />
          <Card title="📕 Issued Books" value={stats.issued_books} color="text-purple-500" />
          <Card title="📗 Returned Books" value={stats.returned_books} color="text-purple-600" />
          <Card title="⚠️ Overdue Books" value={stats.overdue_books} color="text-purple-600" />

        </div>

        {/* Quote */}
        <div className="p-6">
          <div className="bg-white p-6 rounded-xl shadow text-center italic text-gray-600">
            "Embarking on the journey of reading fosters personal growth,
            nurturing a path towards excellence and the refinement of character."
          </div>
        </div>

      </div>
    </div>
  );
}

// Card Component
function Card({ title, value, color }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition text-center">
      <h2 className="text-gray-500 mb-2">{title}</h2>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default LibrarianDashboard;


// import React from "react";
// import { Link, useNavigate } from "react-router-dom";

// function LibrarianDashboard() {
//   const username = localStorage.getItem("username");
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   return (
//     <div className="flex min-h-screen bg-gray-100">

//       {/* 🔹 Sidebar */}
//       <div className="w-64 bg-blue-700 text-white flex flex-col">
//         <h2 className="text-2xl font-bold p-4 border-b border-blue-500">
//           Library Admin
//         </h2>

//         <nav className="flex flex-col p-4 space-y-3">
//           <Link to="/librarian-dashboard" className="hover:bg-blue-600 p-2 rounded">
//             Dashboard
//           </Link>

//           <Link to="/books" className="hover:bg-blue-600 p-2 rounded">
//             Books
//           </Link>

//           <Link to="/students" className="hover:bg-blue-600 p-2 rounded">
//             Students
//           </Link>

//           <Link to="/issue-return" className="hover:bg-blue-600 p-2 rounded">
//             Issue & Return
//           </Link>

//           <Link to="/attendance" className="hover:bg-blue-600 p-2 rounded">
//             Attendance
//           </Link>

//           <Link to="/settings" className="hover:bg-blue-600 p-2 rounded">
//             Settings
//           </Link>
//         </nav>
//       </div>

//       {/* 🔹 Main Content */}
//       <div className="flex-1 flex flex-col">

//         {/* 🔸 Top Navbar */}
//         <div className="bg-white shadow p-4 flex justify-between items-center">
//           <h1 className="text-xl font-semibold">Dashboard</h1>

//           <div className="flex items-center gap-4">
//             <span className="text-gray-600">
//               Welcome, <b>{username}</b>
//             </span>

//             <button
//               onClick={handleLogout}
//               className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600"
//             >
//               Logout
//             </button>
//           </div>
//         </div>

//         {/* 🔸 Dashboard Cards */}
//         <div className="p-6 grid grid-cols-3 sm:grid-cols-1 lg:grid-cols-5 gap-6">

//           <div className="bg-white p-8 rounded-3xl shadow hover:shadow-lg transition">
//             <h2 className="text-gray-500">Total Books</h2>
//             <p className="text-3xl font-bold text-blue-600">0</p>
//           </div>

//           <div className="bg-white p-8 rounded-3xl shadow hover:shadow-lg transition">
//             <h2 className="text-gray-500">Total Students</h2>
//             <p className="text-3xl font-bold text-green-600">0</p>
//           </div>

//           <div className="bg-white p-8 rounded-3xl shadow hover:shadow-lg transition">
//             <h2 className="text-gray-500">Issued Books</h2>
//             <p className="text-3xl font-bold text-yellow-500">0</p>
//           </div>

//           <div className="bg-white p-8 rounded-3xl shadow hover:shadow-lg transition">
//             <h2 className="text-gray-500">Returned Books</h2>
//             <p className="text-3xl font-bold text-purple-600">0</p>
//           </div>

//           <div className="bg-white p-8 rounded-3xl shadow hover:shadow-lg transition">
//             <h2 className="text-gray-500">Overdue Books</h2>
//             <p className="text-3xl font-bold text-red-600">0</p>
//           </div>

//         </div>

//         {/* 🔸 Quote Section */}
//         <div className="p-6">
//           <div className="bg-white p-6 rounded-xl shadow text-center italic text-gray-600">
//             "Embarking on the journey of reading fosters personal growth,
//             nurturing a path towards excellence and the refinement of character."
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }

// export default LibrarianDashboard;
