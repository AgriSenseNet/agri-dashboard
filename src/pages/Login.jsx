"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ========== DEMO/TEST CREDENTIALS ==========
const USE_TEST_CREDENTIALS = true; // Set to false to disable test mode
const TEST_CREDENTIALS = {
  email: "test@demo.com",
  password: "password123",
  mockToken: "demo-token-12345",
  mockRole: "admin"
};
// =========================================================================================

export default function Login() {

  const [email, setEmail] = useState(USE_TEST_CREDENTIALS ? TEST_CREDENTIALS.email : "");
  const [password, setPassword] = useState(USE_TEST_CREDENTIALS ? TEST_CREDENTIALS.password : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  //redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      navigate("/dashboard");
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // ========== TEST MODE  ==========
      if (USE_TEST_CREDENTIALS && email === TEST_CREDENTIALS.email && password === TEST_CREDENTIALS.password) {
        localStorage.setItem("token", TEST_CREDENTIALS.mockToken);
        localStorage.setItem("role", TEST_CREDENTIALS.mockRole);
        
        navigate("/");
        return;
      }
      // ==================================================================

      const res = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Login failed");
      }

      // store token
      localStorage.setItem("token", data.access_token);

      //  store role
      if (data.role) {
        localStorage.setItem("role", data.role);
      }

      // Redirect to dashboard
      navigate("/");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full">

      {/* LEFT */}
      <section className="w-full lg:w-1/2 flex flex-col p-8 lg:p-12">

        <div className="flex items-center gap-3 mb-auto">
          <div className="w-10 h-10 bg-green-600 flex items-center justify-center rounded-xl">
            <span className="material-symbols-outlined text-white">eco</span>
          </div>
          <span className="text-xl font-extrabold">Clinical Vitality</span>
        </div>

        <div className="w-full max-w-md mx-auto my-auto bg-white p-10 rounded-2xl shadow">

          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-sm text-gray-500 mb-8">
            Access your greenhouse laboratory metrics.
          </p>

          {/* ========== DEMO MODE BADGE - DELETE AFTER BACKEND IS READY ========== */}
          {USE_TEST_CREDENTIALS && (
            <div className="mb-6 p-3 bg-yellow-100 border border-yellow-400 rounded-lg text-sm">
              <span className="font-semibold text-yellow-800">🧪 Demo Mode Active</span>
              <p className="text-yellow-700 text-xs mt-1">
                Using test credentials: <code className="bg-yellow-50 px-1">{TEST_CREDENTIALS.email}</code>
              </p>
            </div>
          )}
          {/* ========================================================================= */}

          <form className="space-y-6" onSubmit={handleLogin}>

            <div>
              <label className="text-xs font-bold">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl px-4 py-3 mt-2 bg-gray-100"
                type="email"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl px-4 py-3 mt-2 bg-gray-100"
                type="password"
                required
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

        </div>
      </section>

      {/* RIGHT */}
      <section className="hidden lg:block w-1/2">
        <img
          className="w-full h-full object-cover"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBinQHpBJgFNJt2WRdsYu8Y9KT0Yt4GF5dy9v2DzhiYJSyKtaOXiZyrMSVu80g05ZKnOX5R_tPhZtSNW88XPyFTnTOlNtjNt0t4Rf9CW5d2RungV4qbYrKVRiJEzc3nJj1ms6Y8cL3YLeNOocyuQwHZ1tARhB88y2MTytXKo2nXQFuCOw7S6NfvVq9ly7SW_U7s-inKvwoJch5nZi3FqcqTifYAZZvGAQAdXtnJSnnkqB5GhqNL_fktZxOjWevaSRtRxn99KiQjqg"
          alt="greenhouse"
        />
      </section>

    </main>
  );
}