import React, { useEffect, useState } from "react";
import { auth, db, DEFAULT_AVATAR } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  onSnapshot,
  collection,
  getDocs,
  updateDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCrown,
  FaPhoneAlt,
  FaHome,
  FaUpload,
  FaCheckCircle,
  FaFire,
  FaEnvelope,
  FaClipboardList,
  FaBookOpen,
  FaPenFancy,
  FaChartBar,
} from "react-icons/fa";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

/* ----------------------------
   Helpers for Plan & Duration
----------------------------- */
const PLAN_DURATION = {
  safalta: 30,
  shikhar: 150,
  samarpan: 365,
};

function calcExpiry(startDate, plan) {
  if (!startDate || !plan || !startDate.toDate) return null;
  const d = new Date(startDate.toDate());
  d.setDate(d.getDate() + (PLAN_DURATION[plan] || 0));
  return d;
}

/* ----------------------------
   Image Compression Helper
----------------------------- */
async function compressImage(file, maxSizeKB = 300) {
  const img = document.createElement("img");
  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onload = (e) => {
      img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(800 / img.width, 800 / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob.size / 1024 > maxSizeKB) {
              reject("Image too large even after compression.");
            } else {
              resolve(new File([blob], file.name, { type: "image/jpeg" }));
            }
          },
          "image/jpeg",
          0.8
        );
      };
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/* ----------------------------
   Streak Calendar Component
----------------------------- */
function getLastNDays(n = 60) {
  const days = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days.push({ key, date: d });
  }
  return days;
}

function StreakCalendar({ uid }) {
  const [logins, setLogins] = useState([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!uid) return;

    (async () => {
      const snap = await getDocs(collection(db, "users", uid, "loginDays"));
      const days = snap.docs.map((d) => d.id);
      setLogins(days);

      const todayKey = new Date().toISOString().split("T")[0];
      let s = 0;
      for (let i = 0; ; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split("T")[0];
        if (days.includes(key)) s++;
        else break;
      }
      setStreak(s);
    })();
  }, [uid]);

  const days = getLastNDays(60);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="mt-10 rounded-2xl p-6 bg-[#0b0b0e] border border-blue-900/40 shadow-[0_0_25px_rgba(0,191,255,0.1)]"
    >
      <motion.h3
        className="text-lg font-semibold text-blue-400 mb-4 flex items-center justify-center gap-2"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <FaFire className="text-orange-400 animate-pulse" /> Login Streak:{" "}
        <span className="text-emerald-400 font-bold">{streak} days</span>
      </motion.h3>

      <div className="grid grid-cols-10 gap-1 justify-center max-w-lg mx-auto">
        {days.map(({ key, date }) => {
          const active = logins.includes(key);
          const color = active
            ? "bg-gradient-to-br from-emerald-400 to-blue-500 shadow-[0_0_10px_rgba(0,255,200,0.5)]"
            : "bg-[#18181b] hover:bg-[#1f1f24]";
          return (
            <motion.div
              key={key}
              title={`${date.toDateString()} - ${
                active ? "Logged in" : "Inactive"
              }`}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.random() * 0.3 }}
              whileHover={{
                scale: 1.3,
                boxShadow: active
                  ? "0 0 15px rgba(0,255,150,0.8)"
                  : "0 0 10px rgba(0,191,255,0.4)",
              }}
              className={`w-5 h-5 rounded-md transition-all ${color}`}
            ></motion.div>
          );
        })}
      </div>
      <p className="text-center text-sm text-gray-400 mt-3">
        (Last 60 days login history)
      </p>
    </motion.div>
  );
}

/* ----------------------------
   Main Profile Component
----------------------------- */
export default function Profile() {
  const [userData, setUserData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showSavedPopup, setShowSavedPopup] = useState(false);

  const [prelimsResults, setPrelimsResults] = useState([]);
  const [csatResults, setCsatResults] = useState([]);
  const [mainsData, setMainsData] = useState([]);

  /* ----------------------------
     Load user & test data
  ----------------------------- */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        const ref = doc(db, "users", u.uid);
        const unsubDoc = onSnapshot(ref, (snap) => {
          if (snap.exists()) setUserData({ uid: u.uid, ...snap.data() });
        });

        const todayKey = new Date().toISOString().split("T")[0];
        await setDoc(
          doc(db, "users", u.uid, "loginDays", todayKey),
          { timestamp: serverTimestamp() },
          { merge: true }
        );

        // Prelims Results
        onSnapshot(doc(db, "prelimsResults", u.uid), (snap) => {
          if (snap.exists()) setPrelimsResults(snap.data().results || []);
        });

        // CSAT Results
        onSnapshot(doc(db, "csatResults", u.uid), (snap) => {
          if (snap.exists()) setCsatResults(snap.data().results || []);
        });

        // Mains submissions
        getDocs(collection(db, "users", u.uid, "mainsSubmissions")).then(
          (snap) =>
            setMainsData(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        );

        return () => unsubDoc();
      } else setUserData(null);
    });
    return () => unsub();
  }, []);

  /* ----------------------------
     Upload Profile Picture
  ----------------------------- */
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || !userData?.uid) return;
    try {
      const compressed = await compressImage(selectedFile);
      const storage = getStorage();
      const fileRef = ref(storage, `profilePictures/${userData.uid}/profile.jpg`);
      await uploadBytes(fileRef, compressed);
      const downloadURL = await getDownloadURL(fileRef);
      await updateDoc(doc(db, "users", userData.uid), { photoURL: downloadURL });
      setPreview(downloadURL);
      setShowSavedPopup(true);
      setTimeout(() => setShowSavedPopup(false), 2000);
    } catch (error) {
      alert("Upload failed, try again!");
    }
  };

  /* ----------------------------
     Render
  ----------------------------- */
  const plan = userData?.plan;
  const planStart = userData?.planStart;
  const expiryDate = calcExpiry(planStart, plan);
  const avatarSrc = preview || userData?.photoURL || DEFAULT_AVATAR;

  if (!userData)
    return (
      <div className="pt-24 flex justify-center items-center min-h-screen bg-black text-gray-400">
        <p>Please login to view profile.</p>
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="min-h-screen bg-[#0A0A0A] text-gray-200 pt-24 pb-20 px-6 flex justify-center"
    >
      <div className="max-w-6xl w-full bg-[#101014]/80 border border-blue-900/30 rounded-3xl p-8 backdrop-blur-md shadow-[0_0_40px_rgba(0,191,255,0.08)] flex flex-col md:flex-row gap-10">
        {/* LEFT SECTION */}
        <div className="flex flex-col items-center md:w-1/3">
          <motion.div whileHover={{ scale: 1.05 }}>
            <motion.img
              src={avatarSrc}
              alt="Profile"
              className="w-60 h-60 rounded-xl border-4 border-blue-500 object-cover shadow-[0_0_45px_rgba(0,191,255,0.4)]"
            />
          </motion.div>

          <h1 className="mt-5 text-3xl font-bold text-blue-400 text-center">
            {userData.displayName || userData.name || "User"}
          </h1>
          <p className="text-gray-400 text-center">{userData.email}</p>

          {plan && (
            <div className="mt-3 inline-flex items-center gap-2 bg-blue-900/30 text-blue-300 border border-blue-700/30 px-4 py-1 rounded-lg text-sm font-semibold">
              <FaCrown className="text-yellow-400" />
              {plan.charAt(0).toUpperCase() + plan.slice(1)} Plan
            </div>
          )}

          {/* Upload Section */}
          <div className="mt-6 flex flex-col items-center">
            <label className="cursor-pointer bg-blue-600/30 hover:bg-blue-600/50 text-white px-4 py-2 rounded-lg transition">
              <FaUpload className="inline mr-2" /> Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {selectedFile && (
              <button
                onClick={handleUpload}
                className="mt-2 bg-emerald-500 text-white px-4 py-1 rounded-md hover:bg-emerald-600 transition"
              >
                Upload
              </button>
            )}
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex-1 space-y-8">
          {/* PROFILE INFO */}
          <div>
            <h2 className="text-xl font-semibold text-blue-400 mb-4 border-b border-blue-900/40 pb-2">
              Profile Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoCard icon={<FaPhoneAlt />} title="Phone" value={userData.phone} />
              <InfoCard icon={<FaHome />} title="Address" value={userData.address} />
              <InfoCard
                icon={<FaCrown />}
                title="Plan Start Date"
                value={planStart ? planStart.toDate().toDateString() : "Not available"}
              />
              <InfoCard
                icon={<FaCrown />}
                title="Plan Expiry Date"
                value={expiryDate ? expiryDate.toDateString() : "Not available"}
              />
              <InfoCard icon={<FaEnvelope />} title="Email" value={userData.email} />
            </div>
          </div>

          {/* 🔥 Login Streak */}
          <StreakCalendar uid={userData.uid} />

          {/* 📊 Test Records */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl p-6 bg-[#0b0b0e] border border-blue-900/40 shadow-[0_0_25px_rgba(0,191,255,0.1)]"
          >
            <h2 className="text-xl font-semibold text-blue-400 mb-4 flex items-center gap-2">
              <FaClipboardList className="text-cyan-400" /> Test Records
            </h2>

            {/* Prelims */}
            <TestSection title="Prelims" icon={<FaBookOpen />} color="text-emerald-400" data={prelimsResults} />

            {/* CSAT */}
            <TestSection title="CSAT" icon={<FaChartBar />} color="text-cyan-400" data={csatResults} />

            {/* Mains */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-purple-400 flex items-center gap-2 mb-2">
                <FaPenFancy /> Mains Submissions
              </h3>
              {mainsData.length === 0 ? (
                <p className="text-gray-500 text-sm">No Mains submissions yet.</p>
              ) : (
                <ul className="space-y-2 text-sm text-gray-300">
                  {mainsData.map((m) => (
                    <li
                      key={m.id}
                      className="p-2 border border-gray-700 rounded-lg hover:border-cyan-600 transition"
                    >
                      <p className="text-gray-200 font-medium">{m.questionText}</p>
                      <p className="text-xs text-gray-500">
                        {m.status} •{" "}
                        {m.createdAt?.toDate
                          ? new Date(m.createdAt.toDate()).toDateString()
                          : "—"}
                      </p>
                      {m.fileUrls?.[0] && (
                        <a
                          href={m.fileUrls[0]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 text-xs hover:underline"
                        >
                          View Submission
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ✅ Upload Popup */}
      <AnimatePresence>
        {showSavedPopup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-[#111] border border-blue-900/30 p-6 rounded-2xl shadow-2xl text-center"
            >
              <FaCheckCircle className="mx-auto text-emerald-500 mb-2" size={48} />
              <h4 className="text-lg font-semibold text-gray-200">Profile photo updated!</h4>
              <p className="text-sm text-gray-400">
                Your new picture is now visible across Satyapath.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ----------------------------
   Helper UI Components
----------------------------- */
function InfoCard({ icon, title, value }) {
  return (
    <div className="p-4 bg-[#0F0F12] border border-blue-900/40 rounded-xl hover:shadow-[0_0_20px_rgba(0,191,255,0.1)] transition">
      <h3 className="text-sm text-gray-400 mb-1 flex items-center gap-2">
        {icon} {title}
      </h3>
      <p className="text-gray-100 font-medium">{value || "Not added"}</p>
    </div>
  );
}

function TestSection({ title, icon, color, data }) {
  return (
    <div className="mb-6">
      <h3 className={`text-lg font-semibold flex items-center gap-2 mb-2 ${color}`}>
        {icon} {title}
      </h3>
      {(!data || data.length === 0) ? (
        <p className="text-gray-500 text-sm">No {title} tests yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="min-w-full text-sm text-gray-300">
            <thead className="bg-[#151515] text-gray-400">
              <tr>
                <th className="px-3 py-2 text-left">Test</th>
                <th className="px-3 py-2 text-left">Score</th>
                <th className="px-3 py-2 text-left">Accuracy</th>
                <th className="px-3 py-2 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.map((test, i) => (
                <tr key={i} className="border-t border-gray-800 hover:bg-[#1a1a1a] transition">
                  <td className="px-3 py-2">{test.testName || test.testId}</td>
                  <td className="px-3 py-2">{test.score}/{test.total}</td>
                  <td className="px-3 py-2">{test.accuracy}%</td>
                  <td className="px-3 py-2">
                    {test.attemptedAt
                      ? new Date(test.attemptedAt).toDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
