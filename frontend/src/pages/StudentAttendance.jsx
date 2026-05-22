import React, { useEffect, useState } from "react";
import axios from "axios";

export default function StudentAttendance() {

  const username = localStorage.getItem("username");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/student/attendance/${username}/`)
      .then(res => {
        setLogs(res.data.data || []);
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
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-2xl font-bold mb-6">📊 My Attendance</h1>

      <div className="bg-white shadow rounded-2xl overflow-hidden">

        <table className="w-full text-center">

          <thead className="bg-blue-700 text-white">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Entry Time</th>
              <th className="p-3">Exit Time</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {logs.map((log, i) => {

              let status = "Present";

              if (log.entry_time && !log.exit_time) {
                status = "In Library";
              } else if (log.entry_time && log.exit_time) {
                status = "Completed";
              }

              return (
                <tr key={i} className="border hover:bg-gray-50">

                  <td>{log.date}</td>
                  <td>{formatTime(log.entry_time)}</td>
                  <td>{log.exit_time ? formatTime(log.exit_time) : "-"}</td>

                  <td>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      status === "Completed"
                        ? "bg-green-100 text-green-600"
                        : status === "In Library"
                        ? "bg-yellow-100 text-yellow-600"
                        : "bg-blue-100 text-blue-600"
                    }`}>
                      {status}
                    </span>
                  </td>

                </tr>
              );
            })}
          </tbody>

        </table>

        {/* 🔥 EMPTY STATE */}
        {logs.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No attendance records found
          </div>
        )}

      </div>

    </div>
  );
}

// 🔥 TIME FORMAT FUNCTION
function formatTime(time) {
  if (!time) return "-";

  const t = new Date(time);
  return t.toLocaleTimeString();
}