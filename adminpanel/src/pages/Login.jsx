import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { ADMIN_CREDENTIALS } from "../lib/credentials.js";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", phone: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const ok =
      form.username.trim() === ADMIN_CREDENTIALS.username &&
      form.password === ADMIN_CREDENTIALS.password &&
      form.phone.trim() === ADMIN_CREDENTIALS.phone;

    if (!ok) {
      setError("Invalid credentials");
      setTimeout(() => setError(""), 2000);
      return;
    }

    try {
      const userCred = await signInWithEmailAndPassword(
        auth,
        "satyapathupsc@gmail.com",
        "Mnaghmaob25@"
      );
      localStorage.setItem("admin_auth", "true");
      nav("/dashboard", { replace: true });
    } catch {
      setError("Firebase login failed");
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-black overflow-hidden text-white">
      {/* 🌧️ Matrix Binary Rain Background */}
      <MatrixRain />

      {/* 💫 Ambient neon waves */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,255,255,0.08),transparent_70%),radial-gradient(circle_at_80%_80%,rgba(0,100,255,0.08),transparent_70%)]"
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      />

      {/* ✨ Floating particles */}
      {[...Array(25)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-cyan-400/30 rounded-full blur-[2px]"
          style={{
            width: Math.random() * 5 + 2,
            height: Math.random() * 5 + 2,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15 * Math.random(), 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 6 + Math.random() * 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* 🔹 Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1 }}
        whileHover={{ rotateY: 4, rotateX: -3, scale: 1.03 }}
        className="relative z-20 w-full max-w-md p-10 rounded-3xl border border-cyan-400/20 bg-black/70 backdrop-blur-2xl shadow-[0_0_60px_rgba(0,255,255,0.08)]"
      >
        {/* 🌀 Neon pulse aura */}
        <motion.div
          className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 blur-2xl opacity-20"
          animate={{ opacity: [0.15, 0.5, 0.15] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative text-center text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-3 tracking-wider"
        >
          SATYAPATH
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-400 text-sm mb-10"
        >
          Admin Authentication Gateway
        </motion.p>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <InputField
            icon={<User size={18} />}
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={onChange}
          />
          <InputField
            icon={<Lock size={18} />}
            name="password"
            type={showPass ? "text" : "password"}
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="text-cyan-400"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          <InputField
            icon={<Phone size={18} />}
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={onChange}
          />

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="text-center text-sm text-red-400"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 40px rgba(0,255,255,0.4)",
            }}
            whileTap={{ scale: 0.97 }}
            className="relative w-full py-3 rounded-xl font-semibold text-white overflow-hidden"
          >
            <motion.span
              className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"
              animate={{ backgroundPositionX: ["0%", "200%", "0%"] }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              style={{ backgroundSize: "200% 100%" }}
            />
            <span className="relative z-10">ACCESS PORTAL</span>
          </motion.button>
        </form>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-10 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent"
        />
        <p className="text-center text-xs text-gray-500 mt-4">
          © 2025 Satyapath • Admin Gateway
        </p>
      </motion.div>
    </div>
  );
}

/* 🔹 Input Field */
function InputField({ icon, rightIcon, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative group"
    >
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400">
        {icon}
      </div>
      <input
        {...props}
        className="w-full bg-black/50 border border-cyan-500/30 rounded-xl pl-10 pr-10 py-3 text-white placeholder-gray-400
                   focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,255,255,0.25)] transition-all duration-300"
      />
      {rightIcon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400">
          {rightIcon}
        </div>
      )}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-cyan-400 to-blue-500 scale-x-0 origin-left group-focus-within:scale-x-100 transition-transform duration-300"
      />
    </motion.div>
  );
}

/* 🌧️ Glowing Matrix Rain Background */
function MatrixRain() {
  const [digits, setDigits] = useState([]);
  useEffect(() => {
    setDigits(Array.from({ length: 25 }, () => generateRandomDigits(100)));
    const interval = setInterval(() => {
      setDigits(Array.from({ length: 25 }, () => generateRandomDigits(100)));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-transparent select-none pointer-events-none">
      {digits.map((col, i) => (
        <motion.div
          key={i}
          className="matrix-col absolute font-mono text-[13px] sm:text-[15px] text-cyan-400 tracking-widest whitespace-pre leading-4"
          style={{
            left: `${i * 4}%`,
            top: `${-Math.random() * 100}%`,
            textShadow: "0 0 8px rgba(0,255,255,0.7)",
          }}
          animate={{
            y: ["-100%", "120%"],
            opacity: [0.1, 0.8, 0.2],
            color: [
              "rgba(0,255,255,0.9)",
              "rgba(0,200,255,0.9)",
              "rgba(0,255,200,0.9)",
            ],
          }}
          transition={{
            duration: 8 + Math.random() * 6,
            repeat: Infinity,
            ease: "linear",
            delay: Math.random() * 4,
          }}
        >
          {col}
        </motion.div>
      ))}
    </div>
  );
}

/* helper for random binary rain */
function generateRandomDigits(length = 80) {
  const chars = "01";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("\n");
}
