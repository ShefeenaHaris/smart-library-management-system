import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Profile() {

  const username = localStorage.getItem("username");

  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);

  // 🔐 Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/student/dashboard/${username}/`)
      .then(res => {
        setProfile(res.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.log(err);
        setLoading(false);
      });
  }, [username]);

  // 🔥 CHANGE PASSWORD FUNCTION
  const handleChangePassword = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/student/change-password/",
        {
          username,
          current_password: currentPassword,
          new_password: newPassword
        }
      );

      alert(res.data.message);
      setCurrentPassword("");
      setNewPassword("");

    } catch (err) {
      alert(err.response?.data?.error || "Error changing password");
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-xl">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-2xl font-bold mb-6">👤 My Profile</h1>

      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6">

        {/* 🔷 Profile Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

          <Detail label="Name" value={profile.name} />
          <Detail label="Email" value={profile.email} />
          <Detail label="Phone" value={profile.phone} />
          <Detail label="Student ID" value={profile.student_id} />
          <Detail label="Department" value={profile.department} />
          <Detail label="Year" value={profile.year} />

        </div>

        {/* 🔐 PASSWORD SECTION */}
        <div className="border-t pt-6">

          <h2 className="text-xl font-semibold mb-4">🔐 Change Password</h2>

          <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="border p-2 w-full mb-3 rounded"
          />

          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="border p-2 w-full mb-3 rounded"
          />

          <button
            onClick={handleChangePassword}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Update Password
          </button>

        </div>

      </div>
    </div>
  );
}

// 🔥 Reusable Component
function Detail({ label, value }) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-lg font-semibold">{value || "-"}</p>
    </div>
  );
}