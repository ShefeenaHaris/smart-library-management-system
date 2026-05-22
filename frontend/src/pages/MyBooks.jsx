import React, { useEffect, useState } from "react";
import axios from "axios";

export default function MyBooks() {

  const username = localStorage.getItem("username");
  const [books, setBooks] = useState([]);

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/student/books/${username}/`)
      .then(res => setBooks(res.data.data || []))
      .catch(err => console.log(err));
  }, [username]);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">📚 My Books</h1>

      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full text-center">

          <thead className="bg-blue-700 text-white">
            <tr>
              <th>Book</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Returned</th>
              <th>Fine</th>
              <th>Status</th>
              <th>Notification</th>
            </tr>
          </thead>

          <tbody>
            {books.map((b, i) => (
              <tr key={i} className="border">

                <td>{b.title}</td>
                <td>{b.issue_date?.slice(0,10)}</td>
                <td>{b.due_date?.slice(0,10)}</td>
                <td>{b.return_date ? b.return_date.slice(0,10) : "-"}</td>
                <td>{b.fine}</td>

                <td>
                  {b.status === "Returned" ? "Returned" : "Issued"}
                </td>

                <td>
                  {b.notification === "Sent" ? "📧 Sent" : "Pending"}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}