import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Attendance() {

  const [logs, setLogs] = useState([]);
  const [barcode, setBarcode] = useState("");
  const [search, setSearch] = useState("");

  // 🔷 FETCH DATA
  const fetchLogs = () => {
    axios.get("http://127.0.0.1:8000/api/attendance/")
      .then(res => setLogs(res.data.data))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // 🔷 MARK ENTRY / EXIT
  const markAttendance = () => {
    if (!barcode) {
      alert("Enter barcode");
      return;
    }

    axios.post("http://127.0.0.1:8000/api/attendance/mark/", { barcode })
      .then(res => {
        alert(res.data.message);
        setBarcode("");
        fetchLogs();
      })
      .catch(err => {
        alert(err.response?.data?.message || "Error");
      });
  };

  // 🔷 SEARCH
  const handleSearch = () => {
    axios.get(`http://127.0.0.1:8000/api/attendance/search/?query=${search}`)
      .then(res => setLogs(res.data.data))
      .catch(err => console.log(err));
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">📅 Attendance System</h1>

      {/* 🔷 MARK ATTENDANCE */}
      <div className="bg-white p-4 rounded shadow mb-4 flex gap-2">

        <input
          placeholder="Scan Student Barcode..."
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          className="border p-2 w-1/2"
        />

        <button
          onClick={markAttendance}
          className="bg-green-600 text-white px-4 rounded"
        >
          Mark Entry / Exit
        </button>

      </div>

      {/* 🔷 SEARCH */}
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Search student..."
          className="border p-2 w-1/2"
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 rounded"
        >
          Search
        </button>
      </div>

      {/* 🔷 TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full text-center">

          <thead className="bg-blue-600 text-white">
            <tr>
              <th>Name</th>
              <th>Barcode</th>
              <th>Date</th>
              <th>Entry</th>
              <th>Exit</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {logs.map((log, i) => (
              <tr key={i} className="border hover:bg-gray-50">

                <td>{log.student_name}</td>
                <td>{log.barcode}</td>
                <td>{log.date}</td>

                <td>
  {log.entry_time
    ? new Date(log.entry_time).toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      })
    : "-"}
</td>

<td>
  {log.exit_time
    ? new Date(log.exit_time).toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      })
    : "-"}
</td>

                <td>
                  {log.exit_time
                    ? "Completed"
                    : "Inside Library"}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}