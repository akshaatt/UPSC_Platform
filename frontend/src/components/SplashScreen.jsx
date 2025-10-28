// src/components/SplashScreen.jsx — Cinematic Video Background + Logo + Title + Tagline
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import mapVideo from "../assets/india_political_map_clean.mp4"; // 🎥 your video file

export default function SplashScreen({
  onFinish = () => {},
  title = "SATYAPATH",
  tagline = "Your one stop destination for all UPSC Affairs",
}) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState("intro");
  const timers = useRef([]);

  const logoDuration = 2500;
  const introDuration = 4000;
  const holdDuration = 1000;
  const exitDuration = 2800;

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];

    timers.current.push(setTimeout(() => setPhase("hold"), introDuration));
    timers.current.push(setTimeout(() => setPhase("exit"), introDuration + holdDuration));
    timers.current.push(
      setTimeout(() => {
        setVisible(false);
        onFinish?.();
      }, introDuration + holdDuration + exitDuration + 200)
    );

    return () => timers.current.forEach(clearTimeout);
  }, []);

  const letterVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.9 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: i * 0.07 + 2.2, duration: 0.4, ease: [0.25, 1, 0.5, 1] },
    }),
  };

  const [particles, setParticles] = useState([]);
  useEffect(() => {
    if (phase === "exit") {
      setParticles(
        Array.from({ length: 35 }).map(() => ({
          id: Math.random(),
          dx: (Math.random() - 0.5) * 250,
          dy: (Math.random() - 0.5) * 250,
          size: 2 + Math.random() * 2,
          duration: 1 + Math.random() * 0.7,
          delay: Math.random() * 0.4,
        }))
      );
    }
  }, [phase]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ backgroundColor: "black" }}
        >
          {/* 🎥 Background Video */}
          <video
            src={mapVideo}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />

          {/* 🔵 Overlay Gradient */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-[#00111a88] via-[#000000aa] to-[#000000ff]"
            animate={{ opacity: [0.7, 0.9, 0.7] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* ⚡ Animated Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{ zIndex: 5 }}
          >
            
          </motion.div>

          {/* 🔠 Title */}
          <div
            style={{
              zIndex: 5,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 8,
              marginTop: 20,
            }}
          >
            {title.split("").map((ch, i) => (
              <motion.span
                key={i}
                custom={i}
                variants={letterVariants}
                initial="hidden"
                animate={phase === "exit" ? "hidden" : "visible"}
                style={{
                  fontSize: "clamp(40px, 6vw, 90px)",
                  fontWeight: 800,
                  background:
                    "linear-gradient(90deg, #60a5fa 0%, #3b82f6 45%, #1d4ed8 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  textShadow: "0 0 40px rgba(59,130,246,0.5)",
                }}
              >
                {ch}
              </motion.span>
            ))}
          </div>

          {/* 🪶 Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={
              phase === "exit"
                ? { opacity: 0, y: -8, transition: { duration: 0.8 } }
                : { opacity: 1, y: 0, transition: { duration: 0.8, delay: 3 } }
            }
            style={{
              marginTop: 18,
              color: "rgba(190,210,255,0.85)",
              fontSize: "clamp(14px, 1.4vw, 18px)",
              textAlign: "center",
              zIndex: 10,
            }}
          >
            {tagline}
          </motion.p>

          {/* ✨ Exit Particles */}
          {phase === "exit" &&
            particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: p.dx,
                  y: p.dy,
                  opacity: 0,
                  scale: 0.5,
                  transition: {
                    duration: p.duration,
                    delay: p.delay,
                    ease: "easeOut",
                  },
                }}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  background: "rgba(59,130,246,0.9)",
                  filter: "blur(1.5px)",
                  zIndex: 3,
                }}
              />
            ))}

          {/* 🌓 Fade Out Overlay */}
          {phase === "exit" && (
            <motion.div
              style={{
                position: "absolute",
                inset: 0,
                background: "#000",
                zIndex: 999,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.4, 1] }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
