import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AllBooks() {

  const [books, setBooks] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/student/all-books/")
      .then(res => setBooks(res.data.data || []))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">📚 Library Books</h1>

      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full text-center">

          <thead className="bg-blue-700 text-white">
            <tr>
              <th>Barcode</th>
              <th>Title</th>
              <th>Author</th>
              <th>Available</th>
            </tr>
          </thead>

          <tbody>
            {books.map((b, i) => (
              <tr key={i} className="border hover:bg-gray-50">

                <td>{b.barcode}</td>
                <td>{b.title}</td>
                <td>{b.author}</td>

                <td>
                  {b.available_quantity > 0 ? (
                    <span className="text-green-600 font-bold">
                      {b.available_quantity}
                    </span>
                  ) : (
                    <span className="text-red-600 font-bold">
                      Not Available
                    </span>
                  )}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

        {books.length === 0 && (
          <div className="p-4 text-center text-gray-500">
            No books found
          </div>
        )}

      </div>
    </div>
  );
}