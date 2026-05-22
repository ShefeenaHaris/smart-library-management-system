import React, { useState } from "react";
import axios from "axios";
import bg from "../assets/library_image.jpg";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://127.0.0.1:8000/api/login/",
        {
          username,
          password,
        }
      );

      if (response.data.status === "success") {
        const role = response.data.role;

        // Save data
        localStorage.setItem("role", role);
        localStorage.setItem("username", response.data.username);

        // Redirect based on role
        if (role === "librarian") {
          window.location.href = "/librarian-dashboard";
        } else {
          window.location.href = "/student-dashboard";
        }
      } else {
        setError("Invalid username or password ❌");
      }
    } catch (err) {
      console.error(err);

      if (err.response) {
        setError("Invalid credentials ❌");
      } else if (err.request) {
        setError("Backend not running ❌");
      } else {
        setError("Something went wrong ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  // Enter key support
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div
      className="h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="bg-white/90 p-8 rounded-2xl shadow-xl w-96 backdrop-blur-md">
        
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Library Login
        </h2>

        {/* Error Message */}
        {error && (
          <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
        )}

        <input
          type="text"
          placeholder="Username"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKeyPress}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyPress}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

      </div>
    </div>
  );
}

