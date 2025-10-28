// src/components/ToppersTalk.js
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export default function ToppersTalk() {
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const scrollRef = useRef(null);

  // 🔹 Fetch videos from Firestore
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const snapshot = await getDocs(collection(db, "videos"));
        const videoData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setVideos(videoData);
      } catch (err) {
        console.error("❌ Failed to load videos:", err);
      }
    };
    fetchVideos();
  }, []);

  // 🔹 Scroll function
  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const width = el.clientWidth * 0.85;
    el.scrollBy({
      left: dir === "left" ? -width : width,
      behavior: "smooth",
    });
  };

  // 🔹 Extract YouTube videoId
  const getVideoId = (url) => {
    try {
      const urlObj = new URL(url);
      return urlObj.searchParams.get("v") || urlObj.pathname.split("/").pop();
    } catch {
      return "";
    }
  };

  return (
    <section className="relative py-20 mt-16 overflow-hidden text-white">
      {/* 🌌 Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#00111f] via-[#002244] to-[#000000] opacity-90"></div>
        <div className="stars"></div>
        <div className="stars2"></div>
        <div className="stars3"></div>
      </div>

      {/* Title */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center mb-14">
        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-cyan-300 to-blue-400 bg-clip-text text-transparent drop-shadow-lg">
          Toppers’ Talk
        </h2>
        <p className="mt-3 text-lg text-gray-400">
          Real strategies & insights from UPSC toppers.
        </p>
      </div>

      {/* 🎞️ Slider Section */}
      <div className="relative max-w-7xl mx-auto">
        {/* Left Arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-[#0090DE] to-[#00c4ff] p-3 rounded-full text-white shadow-lg z-20 hover:scale-110 transition-all"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Right Arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-[#0090DE] to-[#00c4ff] p-3 rounded-full text-white shadow-lg z-20 hover:scale-110 transition-all"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Video Cards */}
        <motion.div
          ref={scrollRef}
          className="flex gap-8 overflow-x-auto px-4 pb-4 snap-x snap-mandatory scrollbar-hide cursor-grab active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: -3000, right: 0 }}
        >
          {videos.map((video, i) => {
            const videoId = getVideoId(video.url);
            const thumbnail = videoId
              ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
              : "https://via.placeholder.com/320x200.png?text=No+Preview";

            return (
              <motion.div
                key={video.id || i}
                whileHover={{ scale: 1.07, y: -8 }}
                transition={{ type: "spring", stiffness: 250 }}
                onClick={() => setActiveVideo(video.url)}
                className="group relative w-[350px] flex-shrink-0 rounded-2xl overflow-hidden bg-gradient-to-b from-[#0A0A0A]/70 to-[#111]/90 border border-cyan-400/20 shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-md snap-start cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="relative overflow-hidden">
                  <motion.img
                    src={thumbnail}
                    alt={video.title}
                    className="w-full h-52 object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      whileHover={{ scale: 1.2 }}
                      className="bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full p-3 shadow-lg shadow-cyan-400/40"
                    >
                      <Play className="h-8 w-8 text-white" />
                    </motion.div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 text-center">
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent truncate">
                    {video.title}
                  </h3>
                  {video.speaker && (
                    <p className="text-sm text-gray-400 mt-1">
                      🎓 {video.speaker}
                    </p>
                  )}
                  {video.year && (
                    <p className="text-xs text-gray-500 mt-1">
                      Batch of {video.year}
                    </p>
                  )}
                </div>

                {/* Glow border */}
                <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-cyan-400/60 transition-all duration-500" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* 🎬 Popup Player */}
      {activeVideo && (
        <div className="fixed inset-0 bg-black/80 z-[999] flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl aspect-video rounded-2xl overflow-hidden shadow-2xl border border-cyan-400/30">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${getVideoId(activeVideo)}`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              onClick={() => setActiveVideo(null)}
              className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
