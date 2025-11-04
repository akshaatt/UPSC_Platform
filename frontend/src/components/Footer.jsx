import React from "react";
import { motion } from "framer-motion";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Linkedin,
  Mail,
  Phone,
} from "lucide-react";

export default function Footer({ onContactClick }) {
  return (
    <footer className="relative overflow-hidden bg-[#05080d] text-gray-300 mt-24 border-t border-gray-800">
      {/* 🔵 Ambient Gradient Light */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.1),transparent_70%)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      />

      {/* ✨ Background Centered Watermark Logo */}
      <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
        <motion.div
          animate={{ opacity: [0.05, 1.0, 0.05] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          {/* soft glow under logo */}
          <div className="absolute inset-0 w-[560px] h-[560px] rounded-full blur-[160px] bg-cyan-500/10"></div>
          <img
            src="/logo.png"
            alt="Satyapath watermark"
            className="w-[340px] opacity-[0.1] select-none"
          />
        </motion.div>
      </div>

      {/* 🌌 Main Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 py-20 grid grid-cols-1 md:grid-cols-3 gap-12">

        {/* Brand Info + Logo */}
        <div className="flex flex-col items-start">
          <div className="relative flex items-center gap-3 mb-5">
            <img
              src="/logo.png"
              alt="Satyapath Logo"
              className="w-14 h-14 rounded-full object-contain"
            />
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 tracking-wide">
              SATYAPATH
            </h1>
          </div>

          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            The one-stop UPSC platform where guidance meets excellence.
            From study rooms to mentorship — your success, our mission.
          </p>

          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(0,212,255,0.5)" }}
            whileTap={{ scale: 0.95 }}
            onClick={onContactClick}
            className="mt-8 px-7 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold tracking-wide shadow-md"
          >
            Contact Us
          </motion.button>
        </div>

        {/* Newsletter */}
        <div className="flex flex-col items-start justify-center">
          <h3 className="text-lg font-semibold text-white mb-3">Stay Updated</h3>
          <p className="text-gray-400 text-sm mb-3 max-w-sm">
            Get UPSC updates, free resources & topper tips directly in your inbox.
          </p>
          <div className="flex items-center bg-gray-900/70 border border-gray-800/50 rounded-full overflow-hidden backdrop-blur-md">
            <input
              type="email"
              placeholder="Enter your email"
              className="px-4 py-3 bg-transparent focus:outline-none text-sm text-gray-200 flex-grow"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-white font-medium text-sm rounded-r-full"
            >
              Subscribe
            </motion.button>
          </div>
        </div>

        {/* Contact & Social */}
        <div className="flex flex-col justify-between md:items-end">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="text-cyan-400" size={18} />
              <span>contact@satyapath.in</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="text-cyan-400" size={18} />
              <span>+91 98765 43210</span>
            </div>
          </div>

          <div className="flex space-x-4 mt-8">
            {[Facebook, Twitter, Instagram, Youtube, Linkedin].map((Icon, i) => (
              <motion.a
                key={i}
                whileHover={{
                  scale: 1.25,
                  rotate: 10,
                  backgroundColor: "rgba(0,212,255,0.15)",
                }}
                className="p-3 bg-gray-800/50 rounded-full hover:text-cyan-400 transition backdrop-blur-md cursor-pointer"
              >
                <Icon size={20} />
              </motion.a>
            ))}
          </div>
        </div>
      </div>

      {/* ✨ Divider */}
      <motion.div
        className="w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Bottom Bar */}
      <div className="relative z-10 py-6 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()}{" "}
        <span className="text-cyan-400 font-medium">Satyapath</span> · All Rights Reserved | 
        Built with ❤️ for UPSC Aspirants
      </div>
    </footer>
  );
}
