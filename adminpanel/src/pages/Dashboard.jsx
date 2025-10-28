import React, { useEffect, useState, useRef } from "react";
import { collectionGroup } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import { FaEdit, FaSave, FaTimes } from "react-icons/fa";
import { getFunctions, httpsCallable } from "firebase/functions";
import { MessageCircle } from "lucide-react";
import {
  LogOut,
  LayoutGrid,
  BookPlus,
  Youtube,
  Video,
  Users,
  ExternalLink,
  Trash2,
  X,
  Newspaper,
  PenLine,
  Calendar,
  Crown,
} from "lucide-react"; 

import Logo from "../components/Logo.jsx";
import AddTests from "../components/AddTests";
import AddMainsQuestions from "./AddMainsQuestions";
import StudentMainsData from "../components/StudentMainsData";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  where,
  setDoc,
  getDocs,
  updateDoc
} from "firebase/firestore";

import {
  getStorage,
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

// 🔹 Tabs
const tabs = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "reels", label: "Add Reels", icon: Video },
  { key: "queries", label: "User Queries", icon: MessageCircle },
  { key: "plans", label: "Subscription Plans", icon: Crown },
  { key: "mentorship", label: "Mentorship", icon: Users },
  { key: "room", label: "Create Room", icon: BookPlus },
  { key: "yt", label: "Add YouTube Video", icon: Youtube },
  { key: "custom", label: "Add Custom Video", icon: Video },
  { key: "resources", label: "Add Resource Cards", icon: BookPlus },
  { key: "library", label: "Library", icon: BookPlus },
  { key: "currentAffairs", label: "Current Affairs", icon: Newspaper },
  { key: "students", label: "Students", icon: Users },
  { key: "tests", label: "Add Prelims Test", icon: BookPlus },
  { key: "mains", label: "Add Mains Questions", icon: PenLine },
  { key: "mainsData", label: "Student Mains Data", icon: Users },
  { key: "dailyTestControl", label: "Daily Test Control", icon: PenLine }, // ✅ new tab
  { key: "csatControl", label: "CSAT Control", icon: BookPlus },
  { key: "calendarControl", label: "Calendar", icon: Calendar },
  { key: "headlinesPdf", label: "Generate Headlines PDF", icon: Newspaper },
  { key: "exclusiveNotes", label: "Exclusive Notes", icon: Crown },
 
];

export default function Dashboard() {
  const nav = useNavigate();
  const [active, setActive] = useState("overview");

  const logout = () => {
    localStorage.removeItem("admin_auth");
    nav("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-cyan-50 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4">
        <Logo />
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            UID: {auth.currentUser?.uid || "Not signed in"}
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-xl bg-white/70 dark:bg-white/10 px-4 py-2 text-sm text-gray-800 dark:text-gray-100 border border-white/30 hover:bg-white/90 dark:hover:bg-white/20 transition"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 md:grid-cols-[220px_1fr] gap-6 p-6">
        {/* Sidebar */}
        <aside className="glass rounded-2xl p-4">
          <nav className="space-y-1">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                  active === key
                    ? "bg-white/70 dark:bg-white/10 text-gray-900 dark:text-gray-100"
                    : "text-gray-700 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-white/5"
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="glass rounded-2xl p-6">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {active === "overview" && <Overview />}
            {active === "reels" && <ReelsAdmin />}
            {active === "queries" && <QueriesAdmin />}
            {active === "plans" && <PlansAdmin />}
            {active === "mentorship" && <MentorshipAdmin />} {/* ✅ NEW */}
            {active === "room" && <CreateRoom />}
            {active === "yt" && <AddYouTubeVideo />}
            {active === "custom" && <AddCustomVideo />}
            {active === "resources" && <AddResourceCards />}
            {active === "library" && <LibraryAdmin />}
            {active === "currentAffairs" && <CurrentAffairsAdmin />}
            {active === "students" && <StudentsTable />}
            {active === "tests" && <AddTests />}
            {active === "mains" && <AddMainsQuestions />}
            {active === "mainsData" && <StudentMainsData />}
            {active === "dailyTestControl" && <DailyTestControl />} {/* ✅ New */}
            {active === "csatControl" && <CsatControl />}
            {active === "calendarControl" && <CalendarAdmin />}
            {active === "headlinesPdf" && <HeadlinesPdfGenerator />}
            {active === "exclusiveNotes" && <ExclusiveNotesAdmin />}




          </motion.div>
        </main>
      </div>
    </div>
  );
}
/*---------------------------
HEADLINE PDF GENERATOR
---------------------------*/
function HeadlinesPdfGenerator() {
  const [headline, setHeadline] = useState("");
  const [headlines, setHeadlines] = useState([]);
  const [date, setDate] = useState("");

  const addHeadline = () => {
    if (!headline.trim()) return;
    setHeadlines([...headlines, headline.trim()]);
    setHeadline("");
  };

  const deleteHeadline = (i) => {
    setHeadlines(headlines.filter((_, idx) => idx !== i));
  };

  const generatePDF = async () => {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const templateImg = "/White and Black Professional Magazine Cover.png"; 
  // ✅ ensure this file is in public folder

  let y = 90; // Headlines start below "HERE ARE YOUR MAJOR CURRENT AFFAIRS"
  const leftMargin = 20;
  const rightMargin = pageWidth - 20;
  const lineHeight = 10;
  const maxPerPage = 15;

  let count = 0;
  for (let i = 0; i < headlines.length; i++) {
    if (count === 0) {
      // Background template
      doc.addImage(templateImg, "PNG", 0, 0, pageWidth, pageHeight);

      // Insert Date (top right near DATE:)
      if (date) {
        doc.setFont("times", "normal");
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(date, pageWidth - 40, 42); 
      }
    }

    // Headline text
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);

    const text = `${i + 1}. ${headlines[i]}`;
    const splitText = doc.splitTextToSize(text, rightMargin - leftMargin);
    doc.text(splitText, leftMargin, y);

    y += splitText.length * 8 + lineHeight;
    count++;

    // Page overflow
    if (y > pageHeight - 30 || count >= maxPerPage) {
      doc.addPage();
      y = 90;
      count = 0;
    }
  }

  doc.save(`Satyapath_Headlines_${date || "no-date"}.pdf`);
};


  return (
    <div className="p-6 bg-gray-900 rounded-xl space-y-6 text-white">
      <h2 className="text-2xl font-bold text-cyan-400">📰 Generate Daily Current Affairs PDF</h2>

      {/* Date */}
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="p-2 rounded bg-gray-800 text-white"
      />

      {/* Headline input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Enter a headline"
          className="flex-1 p-2 rounded bg-gray-800 text-white"
        />
        <button
          onClick={addHeadline}
          className="px-4 py-2 bg-cyan-600 rounded hover:bg-cyan-700"
        >
          ➕ Add
        </button>
      </div>

      {/* Headlines list */}
      <div className="space-y-2">
        {headlines.map((h, i) => (
          <div
            key={i}
            className="flex justify-between items-center p-2 bg-gray-800 rounded border border-gray-700"
          >
            <span>{i + 1}. {h}</span>
            <button
              onClick={() => deleteHeadline(i)}
              className="text-red-400 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {headlines.length > 0 && (
        <button
          onClick={generatePDF}
          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white font-semibold hover:opacity-90"
        >
          🚀 Generate PDF
        </button>
      )}
    </div>
  );
}
/*===========================
calender
===========================*/
function CalendarAdmin() {
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [events, setEvents] = useState([]);

  const [pdfTitle, setPdfTitle] = useState("");
  const [file, setFile] = useState(null);
  const [downloads, setDownloads] = useState([]);
  const [msg, setMsg] = useState("");
  const storage = getStorage();

  // 🔹 Fetch Events
  useEffect(() => {
    const q = query(collection(db, "upscCalendarEvents"), orderBy("date", "asc"));
    const unsub = onSnapshot(q, (snap) =>
      setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  // 🔹 Fetch Downloads
  useEffect(() => {
    const q = query(collection(db, "upscCalendarDownloads"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) =>
      setDownloads(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  // 🔹 Add Event
  const addEvent = async (e) => {
    e.preventDefault();
    if (!eventTitle || !eventDate) return setMsg("⚠️ Title and date required.");
    try {
      await addDoc(collection(db, "upscCalendarEvents"), {
        title: eventTitle,
        date: eventDate,
        createdAt: serverTimestamp(),
      });
      setEventTitle("");
      setEventDate("");
      setMsg("✅ Event added!");
    } catch (err) {
      setMsg("❌ Error: " + err.message);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    await deleteDoc(doc(db, "upscCalendarEvents", id));
  };

  // 🔹 Upload PDF
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!pdfTitle || !file) return setMsg("⚠️ Title and file required.");
    try {
      const storagePath = `upsc-calendar/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, storagePath);

      await uploadBytes(fileRef, file);
      const fileUrl = await getDownloadURL(fileRef);

      await addDoc(collection(db, "upscCalendarDownloads"), {
        title: pdfTitle,
        fileName: file.name,
        fileUrl,
        storagePath,
        createdAt: serverTimestamp(),
      });

      setPdfTitle("");
      setFile(null);
      setMsg("✅ File uploaded!");
    } catch (err) {
      setMsg("❌ Upload failed: " + err.message);
    }
  };

  const handleDeletePdf = async (item) => {
    if (!window.confirm("Delete this file?")) return;
    await deleteObject(ref(storage, item.storagePath));
    await deleteDoc(doc(db, "upscCalendarDownloads", item.id));
  };

  return (
    <div className="space-y-10">
      <h2 className="text-2xl font-bold text-gray-100">📅 UPSC Calendar Control</h2>

      {/* Add Event */}
      <div className="bg-gray-900 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">➕ Add Event</h3>
        <form onSubmit={addEvent} className="flex gap-3">
          <input
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Event title (e.g., Prelims Exam)"
            className="flex-1 p-3 rounded bg-gray-800 text-white"
          />
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="p-3 rounded bg-gray-800 text-white"
          />
          <button className="px-4 py-2 bg-cyan-600 rounded text-white">Add</button>
        </form>
        <div className="mt-4 space-y-2">
          {events.map((ev) => (
            <div key={ev.id} className="flex justify-between bg-gray-800 p-3 rounded">
              <span className="text-white">{ev.title} — {ev.date}</span>
              <button
                onClick={() => deleteEvent(ev.id)}
                className="px-3 py-1 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Upload PDF */}
      <div className="bg-gray-900 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">📂 Upload Calendar PDF</h3>
        <form onSubmit={handleUpload} className="flex gap-3 flex-wrap">
          <input
            value={pdfTitle}
            onChange={(e) => setPdfTitle(e.target.value)}
            placeholder="PDF Title"
            className="flex-1 p-3 rounded bg-gray-800 text-white"
          />
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="p-3 text-white"
          />
          <button className="px-4 py-2 bg-purple-600 rounded text-white">Upload</button>
        </form>
        <div className="mt-4 space-y-2">
          {downloads.map((d) => (
            <div key={d.id} className="flex justify-between bg-gray-800 p-3 rounded">
              <span className="text-white">{d.title}</span>
              <div className="flex gap-2">
                <a
                  href={d.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 bg-green-600 text-white rounded"
                >
                  View
                </a>
                <button
                  onClick={() => handleDeletePdf(d)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {msg && <p className="text-sm text-cyan-400">{msg}</p>}
    </div>
  );
}

/*------------------------------
conatct us
------------------------------*/
function QueriesAdmin() {
  const [queries, setQueries] = useState([]);
  const [replies, setReplies] = useState({});
  const [passwords, setPasswords] = useState({});

  useEffect(() => {
    const q = query(collection(db, "queries"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setQueries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // ✅ Resolve handler
  const markResolved = async (id, type) => {
    if (passwords[id] !== "1234") {
      alert("❌ Wrong password. Resolve not allowed.");
      return;
    }

    let updateData = { status: "resolved" };
    if (type === "form") {
      updateData.reply = replies[id] || "No reply provided.";
    }

    await setDoc(doc(db, "queries", id), updateData, { merge: true });

    // reset
    setReplies((prev) => ({ ...prev, [id]: "" }));
    setPasswords((prev) => ({ ...prev, [id]: "" }));
  };

  // ✅ Export All Queries to Excel (Firestore direct)
  const exportToExcel = async () => {
    try {
      const snap = await getDocs(collection(db, "queries"));
      if (snap.empty) {
        alert("No queries in Firestore");
        return;
      }

      const data = snap.docs.map((d) => {
        const q = d.data();
        return {
          Name: q.name,
          Phone: q.phone,
          Email: q.email || "N/A",
          Query: q.query,
          Type: q.type === "form" ? "Form Submission" : "Call Request",
          Reply: q.reply || "N/A",
          Status: q.status === "resolved" ? "Solved" : "Unsolved",
          CreatedAt: q.createdAt
            ? new Date(q.createdAt.toDate()).toLocaleString()
            : "N/A",
          Image: q.imageUrl || "N/A",
        };
      });

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Queries");
      XLSX.writeFile(wb, "all_queries_backup.xlsx");
    } catch (err) {
      console.error("❌ Excel export failed:", err);
      alert("Failed to export queries");
    }
  };

  // ✅ Delete only from UI
  const deleteFromUI = (id) => {
    setQueries((prev) => prev.filter((q) => q.id !== id));
  };

  const pending = queries.filter((q) => q.status === "pending");
  const resolved = queries.filter((q) => q.status === "resolved");

  const renderTypeBadge = (type) => {
    if (type === "form") {
      return (
        <span className="ml-2 px-2 py-1 text-xs font-semibold bg-blue-600 text-white rounded">
          📄 Form
        </span>
      );
    }
    if (type === "call") {
      return (
        <span className="ml-2 px-2 py-1 text-xs font-semibold bg-purple-600 text-white rounded">
          📞 Call
        </span>
      );
    }
    return null;
  };

  // ✅ Show image block
  const renderImage = (q) => {
    if (!q.imageUrl) return null;
    return (
      <div className="mt-3">
        <p className="text-gray-400 text-sm mb-1">📷 Attached Image:</p>
        <a href={q.imageUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={q.imageUrl}
            alt="attachment"
            className="w-32 h-32 object-cover rounded-lg border border-gray-600 hover:scale-105 transition"
          />
        </a>
      </div>
    );
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-extrabold text-cyan-400 flex items-center gap-3">
          📩 User Queries
          {/* ✅ Pending Counter (Blinking) */}
          {pending.length > 0 && (
            <span className="ml-2 px-3 py-1 text-sm font-bold rounded-full bg-red-600 text-white animate-pulse">
              {pending.length}
            </span>
          )}
        </h2>
        <button
          onClick={exportToExcel}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white font-semibold shadow-md"
        >
          📊 Download All Queries (Excel)
        </button>
      </div>

      {/* Pending */}
      <h3 className="text-xl font-semibold text-yellow-400 mb-3">⏳ Pending</h3>
      {pending.length === 0 ? (
        <p className="text-gray-500 mb-6">No pending queries</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {pending.map((q) => (
            <div
              key={q.id}
              className="p-5 bg-gray-800/80 border border-gray-700 rounded-xl shadow-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-lg text-cyan-300">
                  {q.name} {renderTypeBadge(q.type)}
                </p>
                <button
                  onClick={() => deleteFromUI(q.id)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                >
                  🗑 Remove (UI)
                </button>
              </div>
              <p className="text-gray-400">📞 {q.phone}</p>
              <p className="text-gray-300 mt-2">{q.query}</p>

              {/* Image block */}
              {renderImage(q)}

              {q.type === "form" && (
                <div className="mt-3 space-y-3">
                  <textarea
                    placeholder="Write your reply..."
                    value={replies[q.id] || ""}
                    onChange={(e) =>
                      setReplies((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded-lg bg-gray-900 text-white border border-gray-600"
                  />
                  <input
                    type="password"
                    placeholder="Enter password (1234)"
                    value={passwords[q.id] || ""}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded-lg bg-gray-900 text-white border border-gray-600"
                  />
                  <button
                    onClick={() => markResolved(q.id, "form")}
                    className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md"
                  >
                    ✅ Resolve & Reply
                  </button>
                </div>
              )}

              {q.type === "call" && (
                <div className="mt-3 space-y-3">
                  <input
                    type="password"
                    placeholder="Enter password (1234)"
                    value={passwords[q.id] || ""}
                    onChange={(e) =>
                      setPasswords((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded-lg bg-gray-900 text-white border border-gray-600"
                  />
                  <button
                    onClick={() => markResolved(q.id, "call")}
                    className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-md"
                  >
                    ☎️ I Have Called
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Resolved */}
      <h3 className="text-xl font-semibold text-green-400 mb-3">✔️ Resolved</h3>
      {resolved.length === 0 ? (
        <p className="text-gray-500">No resolved queries</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {resolved.map((q) => (
            <div
              key={q.id}
              className="p-5 bg-gray-800/60 border border-gray-700 rounded-xl shadow-md"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-lg text-cyan-300">
                  {q.name} {renderTypeBadge(q.type)}
                </p>
                <button
                  onClick={() => deleteFromUI(q.id)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                >
                  🗑 Remove (UI)
                </button>
              </div>
              <p className="text-gray-400">📞 {q.phone}</p>
              <p className="text-gray-300 mt-2">{q.query}</p>

              {/* Image block */}
              {renderImage(q)}

              {q.type === "form" && q.reply && (
                <div className="mt-2 p-3 bg-green-900/40 border border-green-600 rounded-lg">
                  <p className="text-green-400 text-sm">💬 Reply: {q.reply}</p>
                </div>
              )}
              {q.type === "call" && (
                <p className="text-purple-400 mt-2">📞 Call request handled</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------
   ✅ New Component: DailyTestControl
----------------------------*/
/* ---------------------------
   ✅ New Component: DailyTestControl
----------------------------*/
function DailyTestControl() {
  const [isActive, setIsActive] = useState(false);
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [todayTest, setTodayTest] = useState(null);

  const today = new Date().toISOString().slice(0, 10);
  const todayRef = doc(db, "dailyQuizzes", today);

  // ✅ Load config
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "dailyQuizConfig", "settings"), (snap) => {
      if (snap.exists()) setIsActive(snap.data().isActive || false);
    });
    return () => unsub();
  }, []);

  // ✅ Load today's test (only one doc)
  useEffect(() => {
    const unsub = onSnapshot(todayRef, (snap) => {
      if (snap.exists()) setTodayTest({ id: snap.id, ...snap.data() });
      else setTodayTest(null);
    });
    return () => unsub();
  }, []);

  // ✅ Toggle
  const toggleTest = async () => {
    try {
      await setDoc(doc(db, "dailyQuizConfig", "settings"), {
        isActive: !isActive,
      }, { merge: true });
      setMsg(`✅ Test ${!isActive ? "activated" : "deactivated"} successfully`);
    } catch (err) {
      setMsg("❌ Error: " + err.message);
    }
  };

  // ✅ Upload JSON
  const uploadJson = async () => {
    if (todayTest) {
      return setMsg("⚠️ A test already exists for today. Please delete it first.");
    }
    if (!file) return setMsg("⚠️ Please select a JSON file first.");

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);

      if (!Array.isArray(jsonData)) {
        return setMsg("❌ Invalid JSON: Expected an array of questions.");
      }

      await setDoc(todayRef, {
        date: today,
        questions: jsonData,
        createdAt: serverTimestamp(),
      });

      setMsg("✅ Test JSON uploaded successfully!");
      setFile(null);
    } catch (err) {
      setMsg("❌ Failed to upload: " + err.message);
    }
  };

  // ✅ Delete today's test
  const deleteTest = async () => {
    if (!window.confirm("Delete today's uploaded test?")) return;
    try {
      await deleteDoc(todayRef);
      setMsg("🗑️ Today's test deleted.");
    } catch (err) {
      setMsg("❌ Delete failed: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">⚡ Daily Test Control</h2>

      {/* Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleTest}
          className={`px-6 py-2 rounded-lg font-semibold ${
            isActive ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
          } text-white`}
        >
          {isActive ? "Deactivate Test" : "Activate Test"}
        </button>
        <span className="text-gray-300">
          Current Status:{" "}
          <b className={isActive ? "text-green-400" : "text-red-400"}>
            {isActive ? "Active" : "Inactive"}
          </b>
        </span>
      </div>

      {/* Upload JSON */}
      <div className="bg-gray-900 p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-semibold text-white">📂 Upload Test JSON</h3>

        {todayTest ? (
          <div className="p-4 bg-gray-800 rounded-lg">
            <p className="text-white font-medium mb-2">
              ✅ Test already uploaded for today
            </p>
            <p className="text-sm text-gray-400">
              {todayTest.questions?.length || 0} questions • {todayTest.date}
            </p>
            <button
              onClick={deleteTest}
              className="mt-3 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
            >
              Delete Today's Test
            </button>
          </div>
        ) : (
          <>
            <input
              type="file"
              accept="application/json"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 
                file:rounded-lg file:border-0 file:text-sm file:font-semibold 
                file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
            />
            <button
              onClick={uploadJson}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
            >
              Upload Test File
            </button>
          </>
        )}
      </div>

      {msg && <p className="text-sm mt-2 text-cyan-400">{msg}</p>}
    </div>
  );
}
/*--------------------------------
CSAT PANEL
--------------------------------*/
/* ---------------------------
   ✅ New Component: CSAT Control
----------------------------*/
function CsatControl() {
  const [topic, setTopic] = useState("comprehension");
  const [subtopic, setSubtopic] = useState("");
  const [file, setFile] = useState(null);
  const [tests, setTests] = useState([]);
  const [msg, setMsg] = useState("");

  // Topics
  const topics = [
    "comprehension",
    "interpersonal-skills",
    "logical-reasoning",
    "decision-making",
    "general-mental-ability",
    "basic-numeracy",
    "data-interpretation",
    "maths",
    "complete-csat-tests",
  ];

  const mathsSubtopics = [
    "lcm-hcf",
    "rational-numbers",
    "square-cube-roots",
    "averages",
    "set-theory",
    "decimal-fractions",
    "ratio-proportion",
    "simplification",
    "number-system",
    "surds-indices",
    "divisibility",
    "percentages",
    "remainder-theorem",
    "probability",
    "trains",
    "boats-streams",
    "time-work",
    "partnership",
    "si-ci",
    "mensuration",
    "time-distance",
    "profit-loss",
    "work-wages",
    "pipes-cisterns",
    "permutation-combination",
    "alligation-mixtures",
    "geometry",
  ];

  // 🔥 Load tests for selected topic/subtopic
  useEffect(() => {
    const path =
      topic === "maths" && subtopic
        ? collection(db, "csatQuizzes", "maths", "subtopics", subtopic, "tests")
        : collection(db, "csatQuizzes", topic, "tests");

    const unsub = onSnapshot(path, (snap) => {
      setTests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, [topic, subtopic]);

  // ✅ Upload JSON file
  const uploadJson = async () => {
    if (!file) return setMsg("⚠️ Please select a JSON file.");
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data)) return setMsg("❌ Invalid JSON format (must be array).");

      const testId = "test-" + Date.now();

      const ref =
        topic === "maths" && subtopic
          ? doc(db, "csatQuizzes", "maths", "subtopics", subtopic, "tests", testId)
          : doc(db, "csatQuizzes", topic, "tests", testId);

      await setDoc(ref, {
        title: `Test ${tests.length + 1}`,
        description: `Auto-uploaded test for ${subtopic || topic}`,
        questions: data,
        createdAt: serverTimestamp(),
      });

      setMsg("✅ Test uploaded successfully!");
      setFile(null);
    } catch (err) {
      setMsg("❌ " + err.message);
    }
  };

  // ✅ Delete test
  const deleteTest = async (id) => {
    if (!window.confirm("Delete this test?")) return;

    const ref =
      topic === "maths" && subtopic
        ? doc(db, "csatQuizzes", "maths", "subtopics", subtopic, "tests", id)
        : doc(db, "csatQuizzes", topic, "tests", id);

    await deleteDoc(ref);
    setMsg("🗑️ Test deleted.");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-100">📝 CSAT Test Control</h2>

      {/* Topic Selection */}
      <div className="flex gap-4">
        <select
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setSubtopic("");
          }}
          className="p-3 rounded bg-gray-800 text-white"
        >
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {topic === "maths" && (
          <select
            value={subtopic}
            onChange={(e) => setSubtopic(e.target.value)}
            className="p-3 rounded bg-gray-800 text-white"
          >
            <option value="">-- Select Subtopic --</option>
            {mathsSubtopics.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* File Upload */}
      <div className="bg-gray-900 p-6 rounded-xl space-y-4">
        <input
          type="file"
          accept="application/json"
          onChange={(e) => setFile(e.target.files[0])}
          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 
            file:rounded-lg file:border-0 file:text-sm file:font-semibold 
            file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
        />
        <button
          onClick={uploadJson}
          className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
        >
          Upload Test JSON
        </button>
      </div>

      {/* Tests List */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">📂 Existing Tests</h3>
        {tests.length === 0 ? (
          <p className="text-gray-400">No tests available for this topic.</p>
        ) : (
          <div className="space-y-2">
            {tests.map((t) => (
              <div
                key={t.id}
                className="flex justify-between items-center p-4 rounded bg-gray-800 text-white"
              >
                <div>
                  <p className="font-medium">{t.title || t.id}</p>
                  <p className="text-sm text-gray-400">{t.description}</p>
                </div>
                <button
                  onClick={() => deleteTest(t.id)}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {msg && <p className="text-cyan-400 text-sm">{msg}</p>}
    </div>
  );
}


/* ---------------------------
   Component: Current Affairs Admin
   (PDF Upload + Headlines, auto-max 5)
----------------------------*/
function CurrentAffairsAdmin() {
  const storage = getStorage();

  // PDFs
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfDate, setPdfDate] = useState(new Date().toISOString().slice(0, 10));
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfs, setPdfs] = useState([]);

  // Headlines
  const [headline, setHeadline] = useState("");
  const [headlines, setHeadlines] = useState([]);

  useEffect(() => {
    const q1 = query(collection(db, "currentAffairsPdfs"), orderBy("createdAt", "desc"));
    const unsub1 = onSnapshot(q1, (snap) =>
      setPdfs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const q2 = query(collection(db, "currentAffairsHeadlines"), orderBy("createdAt", "desc"));
    const unsub2 = onSnapshot(q2, (snap) =>
      setHeadlines(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  // Upload PDF
  const uploadPdf = async (e) => {
    e.preventDefault();
    if (!pdfTitle || !pdfFile) return alert("Provide title and PDF file.");

    const storagePath = `current-affairs/${Date.now()}-${pdfFile.name}`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, pdfFile);
    const fileUrl = await getDownloadURL(fileRef);

    await addDoc(collection(db, "currentAffairsPdfs"), {
      title: pdfTitle,
      date: pdfDate,
      fileName: pdfFile.name,
      storagePath,
      fileUrl,
      createdAt: serverTimestamp(),
    });

    setPdfTitle("");
    setPdfFile(null);
  };

  const deletePdf = async (item) => {
    if (!window.confirm("Delete this PDF?")) return;
    if (item.storagePath) await deleteObject(ref(storage, item.storagePath));
    await deleteDoc(doc(db, "currentAffairsPdfs", item.id));
  };

  // Headlines (max 5)
  const addHeadline = async (e) => {
    e.preventDefault();
    if (!headline.trim()) return;

    const refColl = collection(db, "currentAffairsHeadlines");
    await addDoc(refColl, { text: headline.trim(), createdAt: serverTimestamp() });
    setHeadline("");

    // prune extra
    const q = query(refColl, orderBy("createdAt", "desc"));
    onSnapshot(q, (snap) => {
      const docs = snap.docs;
      const extras = docs.slice(5);
      extras.forEach((d) => deleteDoc(doc(db, "currentAffairsHeadlines", d.id)));
    });
  };

  const deleteHeadline = async (id) => {
    await deleteDoc(doc(db, "currentAffairsHeadlines", id));
  };

  return (
    <div className="space-y-10">
      {/* Upload PDF */}
      <div className="rounded-xl bg-gray-900 p-6">
        <h2 className="text-xl font-bold text-white mb-4">📰 Upload Daily PDF</h2>
        <form onSubmit={uploadPdf} className="flex flex-col md:flex-row gap-3">
          <input
            value={pdfTitle}
            onChange={(e) => setPdfTitle(e.target.value)}
            placeholder="PDF Title"
            className="flex-1 p-3 rounded bg-gray-800 text-white"
          />
          <input
            type="date"
            value={pdfDate}
            onChange={(e) => setPdfDate(e.target.value)}
            className="p-3 rounded bg-gray-800 text-white"
          />
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPdfFile(e.target.files[0])}
            className="p-3 text-white"
          />
          <button className="px-4 py-2 bg-cyan-600 text-white rounded">Upload</button>
        </form>

        <div className="mt-6 space-y-2">
          {pdfs.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-gray-800 p-3 rounded"
            >
              <div>
                <p className="text-white">{p.title}</p>
                <p className="text-xs text-gray-400">
                  {p.date} • {p.fileName}
                </p>
              </div>
              <div className="flex gap-2">
                <a
                  href={p.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 bg-green-600 text-white rounded"
                >
                  View
                </a>
                <button
                  onClick={() => deletePdf(p)}
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Headlines */}
      <div className="rounded-xl bg-gray-900 p-6">
        <h2 className="text-xl font-bold text-white mb-4">
          🔥 Manage Headlines (max 5)
        </h2>
        <form onSubmit={addHeadline} className="flex gap-3">
          <input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Add headline"
            className="flex-1 p-3 rounded bg-gray-800 text-white"
          />
          <button className="px-4 py-2 bg-purple-600 text-white rounded">
            Add
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {headlines.map((h) => (
            <span
              key={h.id}
              className="px-3 py-2 bg-white/10 rounded-full text-white text-sm flex items-center gap-2"
            >
              {h.text}
              <button
                onClick={() => deleteHeadline(h.id)}
                className="text-red-400 hover:text-red-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Oldest headline auto-deletes after 5.
        </p>
      </div>
    </div>
  );
}


/* ---------------------------
   Components: Overview
----------------------------*/
/* ---------------------------------------
   PREMIUM ADMIN DASHBOARD OVERVIEW
---------------------------------------- */

function StatCard({ title, value, highlight }) {
  const colorMap = {
    blue: "text-blue-400 border-blue-700/30",
    green: "text-green-400 border-green-700/30",
    yellow: "text-yellow-400 border-yellow-700/30",
    red: "text-red-400 border-red-700/30",
    gray: "text-gray-300 border-gray-700/30",
  };
  const colorClass = colorMap[highlight] || "text-blue-400 border-blue-700/30";

  return (
    <motion.div
      className={`bg-[#0D0D0D] p-4 rounded-xl border ${colorClass} shadow-[0_0_20px_rgba(0,191,255,0.1)]`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 250 }}
    >
      <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value}</p>
    </motion.div>
  );
}
function Overview() {
  const [stats, setStats] = useState({
    studyRooms: 0,
    videos: 0,
    students: 0,
    library: 0,
    resources: 0,
    dailyQuizzes: 0,
    csatTests: 0,
    mainsQuestions: 0,
    currentAffairs: 0,
    queriesPending: 0,
    resolvedQueries: 0,
    prelimsTests: 0,
    mentorshipBookings: 0,
    mentors: 0,
    exclusiveNotes: 0,
    safaltaUsers: 0,
    shikharUsers: 0,
    samarpanUsers: 0,
    lakshyaUsers: 0,
  });

  const [dateTime, setDateTime] = useState("");
  const [temperature, setTemperature] = useState(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = now.toLocaleString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setDateTime(formatted);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchTemp() {
      try {
        const response = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.23&current_weather=true"
        );
        const data = await response.json();
        setTemperature(data?.current_weather?.temperature ?? null);
      } catch (error) {
        console.error("Weather fetch failed:", error);
      }
    }
    fetchTemp();
    const interval = setInterval(fetchTemp, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unsubRooms = onSnapshot(collection(db, "studyRooms"), (snap) =>
      setStats((s) => ({ ...s, studyRooms: snap.size }))
    );
    const unsubVideos = onSnapshot(collection(db, "videos"), (snap) =>
      setStats((s) => ({ ...s, videos: snap.size }))
    );
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) =>
      setStats((s) => ({ ...s, students: snap.size }))
    );
    const unsubLib = onSnapshot(collection(db, "library"), (snap) =>
      setStats((s) => ({ ...s, library: snap.size }))
    );
    const unsubRes = onSnapshot(collection(db, "resources"), (snap) =>
      setStats((s) => ({ ...s, resources: snap.size }))
    );
    const unsubDaily = onSnapshot(collection(db, "dailyQuizzes"), (snap) =>
      setStats((s) => ({ ...s, dailyQuizzes: snap.size }))
    );
    // 🔹 CSAT Tests (Count All Nested Tests)
    async function countAllCsatTests() {
      try {
      const snap = await getDocs(collectionGroup(db, "tests"));
      // Filter only those inside "csatQuizzes"
      const count = snap.docs.filter((d) => d.ref.path.includes("csatQuizzes")).length;
      setStats((s) => ({ ...s, csatTests: count }));
  } catch (err) {
    console.error("Error fetching CSAT tests:", err);
  }
}
countAllCsatTests();

    const unsubMains = onSnapshot(collection(db, "mainsQuestions"), (snap) =>
      setStats((s) => ({ ...s, mainsQuestions: snap.size }))
    );
    const unsubCA = onSnapshot(collection(db, "currentAffairsPdfs"), (snap) =>
      setStats((s) => ({ ...s, currentAffairs: snap.size }))
    );
    const unsubPrelims = onSnapshot(collection(db, "tests"), (snap) =>
      setStats((s) => ({ ...s, prelimsTests: snap.size }))
    );
    const unsubQueries = onSnapshot(
      query(collection(db, "queries"), where("status", "==", "pending")),
      (snap) => setStats((s) => ({ ...s, queriesPending: snap.size }))
    );
    const unsubResolved = onSnapshot(
      query(collection(db, "queries"), where("status", "==", "resolved")),
      (snap) => setStats((s) => ({ ...s, resolvedQueries: snap.size }))
    );
    const unsubMentorshipBookings = onSnapshot(collection(db, "mentorshipBookings"), (snap) =>
      setStats((s) => ({ ...s, mentorshipBookings: snap.size }))
    );
    const unsubMentors = onSnapshot(collection(db, "mentors"), (snap) =>
      setStats((s) => ({ ...s, mentors: snap.size }))
    );
    const unsubExclusive = onSnapshot(collection(db, "exclusiveNotes"), (snap) =>
      setStats((s) => ({ ...s, exclusiveNotes: snap.size }))
    );
    const unsubSafalta = onSnapshot(
      query(collection(db, "users"), where("plan", "==", "safalta")),
      (snap) => setStats((s) => ({ ...s, safaltaUsers: snap.size }))
    );
    const unsubShikhar = onSnapshot(
      query(collection(db, "users"), where("plan", "==", "shikhar")),
      (snap) => setStats((s) => ({ ...s, shikharUsers: snap.size }))
    );
    const unsubSamarpan = onSnapshot(
      query(collection(db, "users"), where("plan", "==", "samarpan")),
      (snap) => setStats((s) => ({ ...s, samarpanUsers: snap.size }))
    );
    const unsubLakshya = onSnapshot(
      query(collection(db, "users"), where("plan", "==", "lakshya")),
      (snap) => setStats((s) => ({ ...s, lakshyaUsers: snap.size }))
    );

    return () => {
      unsubRooms();
      unsubVideos();
      unsubUsers();
      unsubLib();
      unsubRes();
      unsubDaily();
      unsubMains();
      unsubCA();
      unsubPrelims();
      unsubQueries();
      unsubResolved();
      unsubMentorshipBookings();
      unsubMentors();
      unsubExclusive();
      unsubSafalta();
      unsubShikhar();
      unsubSamarpan();
      unsubLakshya();
    };
  }, []);

  return (
    <div className="p-6 text-gray-200">
      {/* 🔹 Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 relative">
        <motion.h2
          className="text-4xl font-extrabold bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-600 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(0,191,255,0.6)]"
          animate={{ textShadow: ["0px 0px 10px #00BFFF", "0px 0px 25px #00BFFF", "0px 0px 10px #00BFFF"] }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "mirror" }}
        >
          Hello Boss
        </motion.h2>

        <motion.div
          className="mt-6 md:mt-0 text-right bg-[#0D0D0D]/70 p-4 rounded-xl border border-blue-900/40 shadow-[0_0_20px_rgba(0,191,255,0.1)]"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-lg font-semibold text-blue-300 mb-1">
            {temperature !== null ? `${temperature}°C in Delhi` : "Fetching weather..."}
          </p>
          <p className="text-2xl font-bold text-white tracking-wide">{dateTime}</p>
        </motion.div>
      </div>

      {/* ✅ Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <StatCard title="Students" value={stats.students} />
        <StatCard title="Study Rooms" value={stats.studyRooms} />
        <StatCard title="Videos" value={stats.videos} />
        <StatCard title="Library Books" value={stats.library} />
        <StatCard title="Resources" value={stats.resources} />
        <StatCard title="Current Affairs" value={stats.currentAffairs} />
        <StatCard title="Daily Quizzes" value={stats.dailyQuizzes} />
        <StatCard title="Prelims Tests" value={stats.prelimsTests} />
        <StatCard title="CSAT Tests" value={stats.csatTests} />
        <StatCard title="Mains Questions" value={stats.mainsQuestions} />
        <StatCard title="Exclusive Notes" value={stats.exclusiveNotes} />
        <StatCard title="Mentorship Bookings" value={stats.mentorshipBookings} />
        <StatCard title="Mentors" value={stats.mentors} />
        <StatCard title="Pending Queries" value={stats.queriesPending} highlight="yellow" />
        <StatCard title="Resolved Queries" value={stats.resolvedQueries} highlight="green" />
      </div>

      {/* ✅ Subscription Distribution */}
      <div className="mt-10 bg-[#101010] p-6 rounded-xl border border-blue-900/40 shadow-inner">
        <h3 className="text-xl font-semibold text-blue-400 mb-4">Subscription Distribution</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <StatCard title="Lakshya (Free)" value={stats.lakshyaUsers} highlight="gray" />
          <StatCard title="Safalta (30 Days)" value={stats.safaltaUsers} highlight="blue" />
          <StatCard title="Shikhar (150 Days)" value={stats.shikharUsers} highlight="green" />
          <StatCard title="Samarpan (365 Days)" value={stats.samarpanUsers} highlight="yellow" />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------
   Component: LibraryAdmin
----------------------------*/
function LibraryAdmin() {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [books, setBooks] = useState([]);
  const [msg, setMsg] = useState("");
  const storage = getStorage();

  useEffect(() => {
    const q = query(collection(db, "library"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) =>
      setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !file) {
      setMsg("⚠️ Please provide a title and select a file.");
      return;
    }
    try {
      const storagePath = `library/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, storagePath);

      await uploadBytes(fileRef, file);
      const fileUrl = await getDownloadURL(fileRef);

      await addDoc(collection(db, "library"), {
        title,
        fileName: file.name,
        fileUrl,
        storagePath,
        createdAt: serverTimestamp(),
      });

      setMsg("✅ Book uploaded successfully!");
      setTitle("");
      setFile(null);
    } catch (err) {
      console.error(err);
      setMsg("❌ Upload failed: " + err.message);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      if (book.storagePath) {
        await deleteObject(ref(storage, book.storagePath));
      }
      await deleteDoc(doc(db, "library", book.id));
    } catch (err) {
      console.error("Delete failed:", err.message);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4 text-gray-100">📚 Manage Library</h2>
      <form
        onSubmit={handleUpload}
        className="flex flex-col gap-3 bg-gray-900 p-6 rounded-lg"
      >
        <input
          type="text"
          placeholder="Book Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="p-2 rounded bg-gray-800 text-white"
        />
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="p-2 text-white"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-cyan-600 rounded text-white"
        >
          Upload PDF
        </button>
        {msg && <p className="text-sm text-cyan-400">{msg}</p>}
      </form>

      {/* Books list */}
      <div className="mt-6 space-y-3">
        {books.map((book) => (
          <div
            key={book.id}
            className="flex items-center justify-between bg-gray-800 p-3 rounded"
          >
            <span className="text-white">{book.title}</span>
            <div className="flex gap-2">
              <a
                href={book.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 bg-green-600 text-white rounded"
              >
                Download
              </a>
              <button
                onClick={() => handleDelete(book)}
                className="px-3 py-1 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------
   Components: Add Resource Cards
----------------------------*/
function AddResourceCards() {
  const [category, setCategory] = useState("maps");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [resources, setResources] = useState([]);

  // ✅ Fetch resources
  useEffect(() => {
    const q = query(
      collection(db, "resources"),
      where("category", "==", category),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) =>
      setResources(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, [category]);

  // ✅ Upload file
  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!title || !file) {
      setMsg("⚠️ Please provide a title and file.");
      return;
    }
    setSaving(true);
    try {
      const storage = getStorage();
      const storagePath = `resources/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, storagePath);

      await uploadBytes(fileRef, file);
      const fileUrl = await getDownloadURL(fileRef);

      await addDoc(collection(db, "resources"), {
        category,
        title,
        fileName: file.name,
        storagePath,
        fileUrl,
        createdAt: serverTimestamp(),
      });

      setMsg("✅ File uploaded successfully!");
      setTitle("");
      setFile(null);
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ✅ Delete file
  const remove = async (res) => {
    if (!window.confirm("Delete this file?")) return;
    try {
      const storage = getStorage();
      if (res.storagePath) {
        const fileRef = ref(storage, res.storagePath);
        await deleteObject(fileRef).catch(() => {});
      }
      await deleteDoc(doc(db, "resources", res.id));
      setMsg("🗑️ Deleted successfully!");
    } catch (err) {
      alert("Error deleting: " + err.message);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-gray-100">📂 Add Resource Cards</h2>

      {/* Upload Form */}
      <form onSubmit={onSubmit} className="space-y-4 max-w-xl bg-gray-900 p-6 rounded-2xl shadow-lg">
        {/* Category Select */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-3 rounded-lg border border-gray-600 
                     bg-gray-800 text-white"
        >
          <option value="maps">Maps</option>
          <option value="dynasty">Dynasty Charts</option>
          <option value="papers">Previous Year Papers</option>
          <option value="newspapers">Newspapers</option>
        </select>

        {/* Title Input */}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter file title"
          className="w-full p-3 rounded-lg border border-gray-600 bg-gray-800 text-white placeholder-gray-400"
        />

        {/* File Upload */}
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="w-full p-3 rounded-lg border border-gray-600 bg-gray-800 text-white file:mr-4 file:rounded-md file:border-0 file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-90 text-white font-semibold shadow-lg"
        >
          {saving ? "Uploading..." : "Upload File"}
        </button>

        {msg && <p className="text-sm mt-2 text-cyan-400">{msg}</p>}
      </form>

      {/* Recent Resources */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-100">
          📑 Recent {category} files
        </h3>

        {resources.length === 0 ? (
          <p className="text-sm text-gray-400">No files yet.</p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {resources.map((res) => (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center justify-between p-4 rounded-lg 
                             bg-gray-800 border border-gray-700 shadow-lg"
                >
                  <div>
                    <p className="font-medium text-white">{res.title}</p>
                    <p className="text-xs text-gray-400">{res.fileName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={res.fileUrl}
                      download={`SATYAPATH - ${res.title || res.fileName}`}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm shadow"
                    >
                      Download
                    </a>
                    <button
                      onClick={() => remove(res)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm shadow"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------
   Components: Create Room
----------------------------*/
function CreateRoom() {
  const [room, setRoom] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    link: "",
    maxParticipants: "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setRoom((r) => ({ ...r, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!room.title || !room.date || !room.time || !room.link) {
      setMsg("⚠️ Please fill title, date, time, and meeting link.");
      return;
    }

    setSaving(true);
    try {
      const startAt = new Date(`${room.date}T${room.time}`);
      await addDoc(collection(db, "studyRooms"), {
        ...room,
        maxParticipants: Number(room.maxParticipants) || 8, // default 8
        currentParticipants: 0, // starts from zero
        startAt,
        createdAt: serverTimestamp(),
      });
      setMsg("✅ Room created successfully!");
      setRoom({
        title: "",
        description: "",
        date: "",
        time: "",
        link: "",
        maxParticipants: "",
      });
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
        Create Room
      </h2>

      <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
        <input
          name="title"
          value={room.title}
          onChange={onChange}
          placeholder="Room title"
          className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
        />
        <textarea
          name="description"
          value={room.description}
          onChange={onChange}
          placeholder="Short description (optional)"
          className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="date"
            name="date"
            value={room.date}
            onChange={onChange}
            className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
          />
          <input
            type="time"
            name="time"
            value={room.time}
            onChange={onChange}
            className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
          />
        </div>
        {/* 👇 New field for max participants */}
        <input
          type="number"
          name="maxParticipants"
          value={room.maxParticipants}
          onChange={onChange}
          placeholder="Max participants (e.g. 8)"
          className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
        />
        <input
          name="link"
          value={room.link}
          onChange={onChange}
          placeholder="Meeting link (Google Meet / Zoom)"
          className="w-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold"
        >
          {saving ? "Saving..." : "Create Room"}
        </button>
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </form>

      <RecentRooms />
    </div>
  );
}

/* --------------------- RECENT ROOMS ---------------------- */
function RecentRooms() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [counts, setCounts] = useState({}); // { roomId: number }

  useEffect(() => {
    const q = query(collection(db, "studyRooms"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const arr = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setRooms(arr);

      // ensure a listener per room for registration counts (cleanup old listeners implicit)
      // We'll create listeners per visible room (first 20) to save resources
      setupCounts(arr.slice(0, 20));
    });
    return () => unsub();
  }, []);

  // store listeners so we can unsubscribe if rooms change (kept simple)
  const listenersRef = React.useRef({}); // { roomId: unsub }

  const setupCounts = (roomList) => {
    // remove listeners that are not in roomList
    const keep = new Set(roomList.map((r) => r.id));
    Object.keys(listenersRef.current).forEach((roomId) => {
      if (!keep.has(roomId)) {
        listenersRef.current[roomId]();
        delete listenersRef.current[roomId];
        setCounts((c) => {
          const copy = { ...c };
          delete copy[roomId];
          return copy;
        });
      }
    });

    // add listeners for rooms missing
    roomList.forEach((r) => {
      if (listenersRef.current[r.id]) return; // already listening
      const q = query(collection(db, "registrations"), where("roomId", "==", r.id));
      const unsub = onSnapshot(q, (snap) => {
        setCounts((c) => ({ ...c, [r.id]: snap.size }));
      });
      listenersRef.current[r.id] = unsub;
    });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this room?")) return;
    // existing delete logic
    await deleteDoc(doc(db, "studyRooms", id));
  };

  const openRegistrations = (roomId) => {
    setSelectedRoom(roomId);
    const q = query(collection(db, "registrations"), where("roomId", "==", roomId));
    const unsub = onSnapshot(q, (snap) => {
      setRegistrations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    // if previously had a registration listener, remove it (we'll reuse the counts listenersRef)
    // store this unsub so modal close can unsubscribe:
    listenersRef.current["modal"] && listenersRef.current["modal"]();
    listenersRef.current["modal"] = unsub;
  };

  const closeModal = () => {
    if (listenersRef.current["modal"]) {
      listenersRef.current["modal"]();
      delete listenersRef.current["modal"];
    }
    setSelectedRoom(null);
    setRegistrations([]);
  };

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Recent Rooms</h3>

      {rooms.length === 0 ? (
        <p className="text-sm text-gray-500">No rooms yet.</p>
      ) : (
        <div className="space-y-3">
          {rooms.slice(0, 8).map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-xl border bg-white/70 dark:bg-white/5 px-4 py-3">
              <div className="min-w-0 cursor-pointer" onClick={() => openRegistrations(r.id)}>
                <p className="font-medium text-gray-900 dark:text-gray-100 truncate">{r.title}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{r.date} • {r.time}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-200/50 dark:bg-gray-700/50 px-2 py-0.5 rounded">
                  {(counts[r.id] || r.currentParticipants || 0)}/{r.maxParticipants || 8}
                </span>

                {r.link && (
                  <a href={r.link} target="_blank" rel="noreferrer" className="p-2 rounded-lg hover:bg-white/70 dark:hover:bg-white/10">
                    <ExternalLink size={16} />
                  </a>
                )}
                <button onClick={() => remove(r.id)} className="p-2 rounded-lg text-red-500 hover:bg-white/70 dark:hover:bg-white/10">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedRoom && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-lg shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Registrations</h2>
                <button onClick={closeModal} className="text-gray-500 hover:text-gray-800"><X size={20} /></button>
              </div>

              {registrations.length === 0 ? (
                <p className="text-sm text-gray-500">No users registered for this room yet.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-auto">
                  {registrations.map((reg) => (
                    <div key={reg.id} className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700 flex justify-between">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{reg.name || "—"}</span>
                      <span className="text-xs text-gray-600 dark:text-gray-300">{reg.email || "—"}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
/* ---------------------------
   Components: Add YouTube
----------------------------*/
// (unchanged — keep your AddYouTubeVideo and AddCustomVideo here)

/* ---------------------------
   Components: Students
----------------------------*/
// (unchanged — keep your StudentsTable here)

/* ---------------------------
   Components: Add YouTube
----------------------------*/
function AddYouTubeVideo() {
  const [form, setForm] = useState({ title: "", url: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const getYouTubeId = (url) => {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const parts = u.pathname.split("/");
      const idx = parts.indexOf("embed");
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
    } catch {}
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const videoId = getYouTubeId(form.url);
    if (!form.title || !videoId) {
      setMsg("Please provide a title and a valid YouTube link.");
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, "videos"), {
        type: "youtube",
        title: form.title,
        url: form.url,
        videoId,
        description: form.description || "",
        createdAt: serverTimestamp(),
      });
      setMsg("✅ YouTube video saved!");
      setForm({ title: "", url: "", description: "" });
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
        Add YouTube Video
      </h2>

      <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
        <input
          name="title"
          value={form.title}
          onChange={onChange}
          placeholder="Video title"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <input
          name="url"
          value={form.url}
          onChange={onChange}
          placeholder="YouTube URL"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={onChange}
          placeholder="Short description (optional)"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold"
        >
          {saving ? "Saving..." : "Add Video"}
        </button>
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </form>

      {/* List recent videos */}
      <RecentVideos filterType="youtube" />
    </div>
  );
}

/* ---------------------------
   Components: Add Custom Video
----------------------------*/
function AddCustomVideo() {
  const [form, setForm] = useState({ title: "", url: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!form.title || !form.url) {
      setMsg("Please provide a title and a video URL.");
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, "videos"), {
        type: "custom",
        title: form.title,
        url: form.url,
        description: form.description || "",
        createdAt: serverTimestamp(),
      });
      setMsg("✅ Custom video saved!");
      setForm({ title: "", url: "", description: "" });
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
        Add Custom Video
      </h2>

      <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
        <input
          name="title"
          value={form.title}
          onChange={onChange}
          placeholder="Video title"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <input
          name="url"
          value={form.url}
          onChange={onChange}
          placeholder="Direct video URL or CDN link"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={onChange}
          placeholder="Short description (optional)"
          className="w-full rounded-lg bg-white/70 dark:bg-black/30 border border-white/40 dark:border-white/10 p-3 text-gray-800 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold"
        >
          {saving ? "Saving..." : "Add Video"}
        </button>
        {msg && <p className="text-sm mt-2">{msg}</p>}
      </form>

      {/* List recent videos */}
      <RecentVideos filterType="custom" />
    </div>
  );
}

/* ---------------------------
   Components: Recent Videos (common)
----------------------------*/
function RecentVideos({ filterType }) {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setVideos(filterType ? all.filter((v) => v.type === filterType) : all);
    });
    return () => unsub();
  }, [filterType]);

  const remove = async (id) => {
    if (!window.confirm("Delete this video?")) return;
    await deleteDoc(doc(db, "videos", id));
  };

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
        Recent Videos
      </h3>
      {videos.length === 0 ? (
        <p className="text-sm text-gray-500">No videos yet.</p>
      ) : (
        <div className="space-y-3">
          {videos.slice(0, 8).map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between rounded-xl border border-white/30 dark:border-white/10 bg-white/70 dark:bg-white/5 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {v.title}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {v.type === "youtube" ? "YouTube" : "Custom"} •{" "}
                  {v.videoId ? `ID: ${v.videoId}` : v.url?.slice(0, 40)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {v.url && (
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg hover:bg-white/70 dark:hover:bg-white/10"
                    title="Open link"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
                <button
                  onClick={() => remove(v.id)}
                  className="p-2 rounded-lg hover:bg-white/70 dark:hover:bg-white/10 text-red-500"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------
   Components: Students
----------------------------*/
function StudentsTable() {
  const [users, setUsers] = useState([]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [adminKey, setAdminKey] = useState("");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [updating, setUpdating] = useState(null);

  const SECRET_KEY = "1234"; // 🔑 change for production

  // 🔥 Real-time listener
  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", sortOrder));
    const unsub = onSnapshot(q, (snap) =>
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, [sortOrder]);

  // 🔍 Filter
  const filteredUsers = users.filter((u) => {
    const name = (u.name || u.fullName || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    return (
      name.includes(search.toLowerCase()) || email.includes(search.toLowerCase())
    );
  });

  // 📊 Stats
  const totalStudents = users.length;
  const planStats = users.reduce((acc, u) => {
    const plan = (u.plan || "Free").toLowerCase();
    acc[plan] = (acc[plan] || 0) + 1;
    return acc;
  }, {});

  // 🗑 Delete user
  const handleDelete = async (id) => {
    if (adminKey !== SECRET_KEY) return alert("❌ Invalid admin key!");
    if (!window.confirm("Are you sure you want to delete this student?")) return;

    try {
      setDeleting(id);
      const functions = getFunctions();
      const deleteUserAccount = httpsCallable(functions, "deleteUserAccount");

      await deleteUserAccount({ uid: id });
      await deleteDoc(doc(db, "users", id));

      setUsers((prev) => prev.filter((u) => u.id !== id));
      alert("✅ User deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Deletion failed: " + err.message);
    } finally {
      setDeleting(null);
    }
  };

  // 🔄 Update roomsLeft (admin)
  const adjustRooms = async (id, delta) => {
    if (adminKey !== SECRET_KEY) return alert("❌ Invalid admin key!");
    try {
      setUpdating(id);
      const ref = doc(db, "users", id);
      const current = users.find((u) => u.id === id);
      const currentLeft = current?.roomsLeft ?? 0;
      const maxRooms = current?.maxRooms ?? 0;
      let newLeft = currentLeft + delta;
      if (newLeft < 0) newLeft = 0;
      if (maxRooms > 0 && newLeft > maxRooms) newLeft = maxRooms;
      await setDoc(ref, { roomsLeft: newLeft }, { merge: true });
      setUpdating(null);
    } catch (err) {
      console.error("Error updating rooms:", err);
      alert("❌ Update failed: " + err.message);
      setUpdating(null);
    }
  };

  // 📤 Export
  const exportToCSV = () => {
    const csv = Papa.unparse(
      filteredUsers.map((u) => ({
        Name: u.name || u.fullName || "—",
        Email: u.email || "—",
        Phone: u.phone || "—",
        Plan: u.plan || "Free",
        RoomsLeft: u.roomsLeft ?? 0,
        MaxRooms: u.maxRooms ?? 0,
        PlanStart: u.planStart?.toDate
          ? u.planStart.toDate().toLocaleDateString()
          : "—",
        PlanExpiry: u.planExpiry?.toDate
          ? u.planExpiry.toDate().toLocaleDateString()
          : "—",
        RegisteredOn: u.createdAt?.toDate
          ? u.createdAt.toDate().toLocaleDateString()
          : "—",
      }))
    );
    saveAs(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      "students.csv"
    );
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      filteredUsers.map((u) => ({
        Name: u.name || u.fullName || "—",
        Email: u.email || "—",
        Phone: u.phone || "—",
        Plan: u.plan || "Free",
        RoomsLeft: u.roomsLeft ?? 0,
        MaxRooms: u.maxRooms ?? 0,
        PlanStart: u.planStart?.toDate
          ? u.planStart.toDate().toLocaleDateString()
          : "—",
        PlanExpiry: u.planExpiry?.toDate
          ? u.planExpiry.toDate().toLocaleDateString()
          : "—",
        RegisteredOn: u.createdAt?.toDate
          ? u.createdAt.toDate().toLocaleDateString()
          : "—",
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "students.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Students Report", 14, 16);
    const tableData = filteredUsers.map((u) => [
      u.name || u.fullName || "—",
      u.email || "—",
      u.phone || "—",
      u.plan || "Free",
      u.roomsLeft ?? 0,
      u.maxRooms ?? 0,
      u.planExpiry?.toDate
        ? u.planExpiry.toDate().toLocaleDateString()
        : "—",
      u.createdAt?.toDate
        ? u.createdAt.toDate().toLocaleDateString()
        : "—",
    ]);
    autoTable(doc, {
      head: [
        [
          "Name",
          "Email",
          "Phone",
          "Plan",
          "RoomsLeft",
          "MaxRooms",
          "Expiry",
          "Registered",
        ],
      ],
      body: tableData,
      startY: 22,
    });
    doc.save("students.pdf");
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-100">👥 Students</h2>

      {/* Stats */}
      <div className="flex flex-wrap gap-3">
        <span className="px-4 py-2 bg-cyan-900/40 rounded-lg text-cyan-300 font-semibold">
          Total: {totalStudents}
        </span>
        {Object.entries(planStats).map(([k, v]) => (
          <span
            key={k}
            className="px-4 py-2 bg-gray-800 rounded-lg text-gray-300 capitalize"
          >
            {k}: {v}
          </span>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="password"
          placeholder="Admin Key"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          className="p-2 rounded border border-gray-700 bg-gray-800 text-white"
        />
        <button
          onClick={() =>
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
          }
          className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded"
        >
          Sort ({sortOrder})
        </button>
        <input
          type="text"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 p-2 rounded border border-gray-700 bg-gray-800 text-white"
        />
        <button
          onClick={exportToCSV}
          className="px-3 py-2 bg-green-600 rounded text-white"
        >
          CSV
        </button>
        <button
          onClick={exportToExcel}
          className="px-3 py-2 bg-purple-600 rounded text-white"
        >
          Excel
        </button>
        <button
          onClick={exportToPDF}
          className="px-3 py-2 bg-red-600 rounded text-white"
        >
          PDF
        </button>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-lg border border-gray-700">
        <table className="min-w-full text-sm text-gray-200">
          <thead className="bg-gray-800 text-gray-300">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Plan</th>
              <th className="px-4 py-3 text-left">Rooms</th>
              <th className="px-4 py-3 text-left">Start</th>
              <th className="px-4 py-3 text-left">Expiry</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr
                key={u.id}
                className="border-t border-gray-700 hover:bg-gray-800/50"
              >
                <td className="px-4 py-2">{u.name || u.fullName || "—"}</td>
                <td className="px-4 py-2">{u.email || "—"}</td>
                <td className="px-4 py-2">{u.phone || "—"}</td>
                <td className="px-4 py-2 capitalize">{u.plan || "Free"}</td>
                <td className="px-4 py-2 flex items-center gap-2">
                  <button
                    onClick={() => adjustRooms(u.id, -1)}
                    disabled={updating === u.id}
                    className="px-2 py-1 bg-gray-700 rounded text-white hover:bg-gray-600"
                  >
                    ➖
                  </button>
                  <span>
                    {u.roomsLeft ?? 0}/{u.maxRooms ?? "—"}
                  </span>
                  <button
                    onClick={() => adjustRooms(u.id, +1)}
                    disabled={updating === u.id}
                    className="px-2 py-1 bg-gray-700 rounded text-white hover:bg-gray-600"
                  >
                    ➕
                  </button>
                </td>
                <td className="px-4 py-2">
                  {u.planStart?.toDate
                    ? u.planStart.toDate().toLocaleDateString()
                    : "—"}
                </td>
                <td className="px-4 py-2">
                  {u.planExpiry?.toDate
                    ? u.planExpiry.toDate().toLocaleDateString()
                    : "—"}
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleDelete(u.id)}
                    disabled={deleting === u.id}
                    className={`px-3 py-1 rounded text-xs ${
                      deleting === u.id
                        ? "bg-gray-500 cursor-not-allowed"
                        : "bg-red-600 hover:bg-red-700"
                    } text-white`}
                  >
                    {deleting === u.id ? "Deleting…" : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
/*---------------------------Exclusive notes------------------------*/
/* ---------------------------
   Component: Exclusive Notes Admin
----------------------------*/
function ExclusiveNotesAdmin() {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [msg, setMsg] = useState("");
  const [uploadProgress, setUploadProgress] = useState(null); // progress in %
  const [uploading, setUploading] = useState(false);
  const storage = getStorage();

  // ✅ Fetch existing exclusive notes
  useEffect(() => {
    const q = query(collection(db, "exclusiveNotes"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) =>
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  // ✅ Upload new note with progress
  const handleUpload = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!title || !file) {
      setMsg("⚠️ Please provide a title and select a file.");
      return;
    }

    try {
      setUploading(true);
      const storagePath = `exclusive-notes/${Date.now()}-${file.name}`;
      const fileRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(fileRef, file);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.floor(progress));
        },
        (error) => {
          console.error("Upload failed:", error);
          setMsg("❌ Upload failed: " + error.message);
          setUploading(false);
        },
        async () => {
          // ✅ Upload complete
          const fileUrl = await getDownloadURL(uploadTask.snapshot.ref);
          await addDoc(collection(db, "exclusiveNotes"), {
            title,
            fileName: file.name,
            fileUrl,
            storagePath,
            createdAt: serverTimestamp(),
          });

          setMsg("✅ Exclusive Note uploaded successfully!");
          setTitle("");
          setFile(null);
          setUploadProgress(null);
          setUploading(false);
        }
      );
    } catch (err) {
      console.error(err);
      setMsg("❌ Upload failed: " + err.message);
      setUploading(false);
    }
  };

  // ✅ Delete note
  const handleDelete = async (note) => {
    if (!window.confirm("Delete this exclusive note?")) return;
    try {
      if (note.storagePath) {
        await deleteObject(ref(storage, note.storagePath));
      }
      await deleteDoc(doc(db, "exclusiveNotes", note.id));
      setMsg("🗑️ Note deleted successfully.");
    } catch (err) {
      console.error("Delete failed:", err.message);
      setMsg("❌ Delete failed: " + err.message);
    }
  };

  return (
    <div className="text-white">
      <h2 className="text-xl font-bold mb-4 text-gray-100">👑 Manage Exclusive Notes</h2>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="flex flex-col gap-3 bg-gray-900 p-6 rounded-lg border border-cyan-700/30"
      >
        <input
          type="text"
          placeholder="Note Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="p-2 rounded bg-gray-800 text-white border border-gray-700 focus:ring-2 focus:ring-cyan-500 outline-none"
        />
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="p-2 text-gray-300"
        />

        <button
          type="submit"
          disabled={uploading}
          className={`px-4 py-2 rounded text-white font-semibold transition ${
            uploading
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-cyan-600 hover:bg-cyan-700"
          }`}
        >
          {uploading ? "Uploading..." : "Upload Note"}
        </button>

        {/* ✅ Upload progress bar */}
        {uploading && (
          <div className="w-full bg-gray-800 rounded-full h-3 mt-2 overflow-hidden relative">
            <div
              className="bg-cyan-500 h-3 transition-all duration-200"
              style={{ width: `${uploadProgress || 0}%` }}
            ></div>
            <span className="absolute inset-0 text-center text-xs text-gray-300 font-medium">
              {uploadProgress}% uploaded
            </span>
          </div>
        )}

        {msg && (
          <p
            className={`text-sm mt-2 ${
              msg.startsWith("✅")
                ? "text-green-400"
                : msg.startsWith("❌")
                ? "text-red-400"
                : "text-cyan-400"
            }`}
          >
            {msg}
          </p>
        )}
      </form>

      {/* Notes list */}
      <div className="mt-6 space-y-3">
        {notes.map((note) => (
          <div
            key={note.id}
            className="flex items-center justify-between bg-gray-800/60 hover:bg-gray-800 transition p-3 rounded border border-gray-700"
          >
            <div>
              <span className="text-white font-medium">{note.title}</span>
              <p className="text-xs text-gray-400">{note.fileName}</p>
            </div>
            <div className="flex gap-2">
              <a
                href={note.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition"
              >
                View
              </a>
              <button
                onClick={() => handleDelete(note)}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
/*==============SUBSCRIPTION PRICES=============*/
/* ---------------------------
   Component: PlansAdmin
----------------------------*/
function PlansAdmin() {
  const [plans, setPlans] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    price: "",
    accent: "",
    features: "",
  });
  const [msg, setMsg] = useState("");

  // ✅ Fetch all plans in real-time
  useEffect(() => {
    const q = query(collection(db, "plans"));
    const unsub = onSnapshot(q, (snap) =>
      setPlans(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  // ✅ Handle Edit Click
  const handleEdit = (plan) => {
    setEditing(plan.id);
    setForm({
      title: plan.title,
      price: plan.price,
      accent: plan.accent || "",
      features: plan.features ? plan.features.join("\n") : "",
    });
  };

  // ✅ Save changes to Firestore
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await setDoc(
        doc(db, "plans", editing),
        {
          title: form.title,
          price: form.price,
          accent: form.accent,
          features: form.features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean),
        },
        { merge: true }
      );
      setMsg("✅ Plan updated successfully!");
      setEditing(null);
    } catch (err) {
      console.error(err);
      setMsg("❌ Error: " + err.message);
    }
  };

  return (
    <div className="p-6 text-white min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-gray-900 border border-cyan-600/40 rounded-xl p-6 shadow-lg mb-8"
      >
        <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
          💎 Manage Subscription Plans
        </h2>
        <p className="text-sm text-gray-400">
          Edit price, features, and style of each plan dynamically (used by user app popup)
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 border border-gray-700 rounded-xl p-5 flex flex-col justify-between shadow-md"
          >
            <div>
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: plan.accent || "#3b82f6" }}
              >
                {plan.title || "Untitled Plan"}
              </h3>
              <p className="text-gray-300 mb-2">{plan.price}</p>
              <ul className="text-sm text-gray-400 list-disc pl-5">
                {plan.features &&
                  plan.features.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
            <button
              onClick={() => handleEdit(plan)}
              className="mt-5 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg flex items-center justify-center gap-2 transition"
            >
              <FaEdit /> Edit
            </button>
          </motion.div>
        ))}
      </div>

      {editing && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50"
        >
          <div className="bg-gray-900 border border-cyan-600/50 p-8 rounded-2xl shadow-2xl w-[90%] max-w-lg relative">
            <button
              onClick={() => setEditing(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <FaTimes size={18} />
            </button>
            <h3 className="text-xl font-bold text-cyan-400 mb-4">
              ✏️ Editing: {editing}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <input
                type="text"
                placeholder="Title"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full p-2 rounded bg-gray-800 text-white border border-gray-700"
              />
              <input
                type="text"
                placeholder="Price"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                className="w-full p-2 rounded bg-gray-800 text-white border border-gray-700"
              />
              <input
                type="text"
                placeholder="Accent Color (#34D399)"
                value={form.accent}
                onChange={(e) =>
                  setForm({ ...form, accent: e.target.value })
                }
                className="w-full p-2 rounded bg-gray-800 text-white border border-gray-700"
              />
              <textarea
                placeholder="Features (one per line)"
                value={form.features}
                onChange={(e) =>
                  setForm({ ...form, features: e.target.value })
                }
                rows={6}
                className="w-full p-2 rounded bg-gray-800 text-white border border-gray-700"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg flex items-center gap-2"
                >
                  <FaTimes /> Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2"
                >
                  <FaSave /> Save
                </button>
              </div>
            </form>
            {msg && (
              <p className="text-cyan-400 text-sm mt-4 text-center">{msg}</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
/* ---------------------------
   ✅ Component: Mentorship Admin
----------------------------*/
function MentorshipAdmin() {
  const [tab, setTab] = useState("mentors");
  const [mentors, setMentors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [slotDate, setSlotDate] = useState("");
  const [slotTime, setSlotTime] = useState("");
  const [form, setForm] = useState({
    name: "",
    qualification: "",
    description: "",
    specialization: "",
    image: null,
  });
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const storage = getStorage();

  /* 🔹 Fetch Mentors */
  useEffect(() => {
    const q = query(collection(db, "mentors"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) =>
      setMentors(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  /* 🔹 Fetch Bookings */
  useEffect(() => {
    const q = query(
      collection(db, "mentorshipBookings"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) =>
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, []);

  /* 🔹 Fetch Slots */
  useEffect(() => {
    if (!selectedMentor) return;
    const q = query(
      collection(db, "mentors", selectedMentor.id, "slots"),
      orderBy("date", "asc")
    );
    const unsub = onSnapshot(q, (snap) =>
      setSlots(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, [selectedMentor]);

  /* ✅ Add Mentor */
  const handleAddMentor = async (e) => {
    e.preventDefault();
    if (!form.name || !form.qualification || !form.image)
      return setMsg("⚠️ Fill name, qualification, and image.");

    try {
      setUploading(true);
      const path = `mentors/${Date.now()}-${form.image.name}`;
      const imgRef = ref(storage, path);
      await uploadBytes(imgRef, form.image);
      const imgUrl = await getDownloadURL(imgRef);

      const { image, ...mentorData } = form;

      await addDoc(collection(db, "mentors"), {
        ...mentorData,
        imageUrl: imgUrl,
        storagePath: path,
        createdAt: serverTimestamp(),
      });

      setForm({
        name: "",
        qualification: "",
        description: "",
        specialization: "",
        image: null,
      });
      setMsg("✅ Mentor added successfully!");
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setUploading(false);
    }
  };

  /* ✅ Delete Mentor */
  const deleteMentor = async (m) => {
    if (!window.confirm(`Delete mentor "${m.name}"?`)) return;
    try {
      if (m.storagePath) await deleteObject(ref(storage, m.storagePath));
      await deleteDoc(doc(db, "mentors", m.id));
      setMsg("🗑️ Deleted successfully");
    } catch (err) {
      setMsg("❌ " + err.message);
    }
  };

  /* ✅ Add Slot */
  const addSlot = async () => {
    if (!selectedMentor) return alert("⚠️ Please select a mentor first.");
    if (!slotDate || !slotTime)
      return alert("⚠️ Please enter both date and time.");

    try {
      await addDoc(collection(db, "mentors", selectedMentor.id, "slots"), {
        date: slotDate,
        time: slotTime,
        createdAt: serverTimestamp(),
      });
      setSlotDate("");
      setSlotTime("");
      alert("✅ Slot added successfully!");
    } catch (err) {
      console.error("Error adding slot:", err);
      alert("❌ Failed to add slot: " + err.message);
    }
  };

  /* ✅ Delete Slot */
  const deleteSlot = async (slot) => {
    if (!selectedMentor) return;
    await deleteDoc(doc(db, "mentors", selectedMentor.id, "slots", slot.id));
  };

  /* ✅ Mark Booking Completed */
  const markCompleted = async (b) => {
    try {
      await updateDoc(doc(db, "mentorshipBookings", b.id), {
        status: "completed",
      });
      alert("✅ Session marked as completed!");
    } catch (err) {
      alert("❌ Failed to update: " + err.message);
    }
  };

  /* ✅ Delete Booking */
  const deleteBooking = async (b) => {
    if (!window.confirm("Delete this booking? This will free the slot.")) return;
    try {
      await deleteDoc(doc(db, "mentorshipBookings", b.id));
      alert("🗑️ Booking deleted successfully.");
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-900 text-white">
      <h1 className="text-3xl font-bold text-cyan-400 mb-6">
        🎓 Mentorship Admin Dashboard
      </h1>

      {/* ✅ Tabs */}
      <div className="flex justify-center gap-4 bg-cyan-950 p-2 rounded-xl mb-8">
        {["mentors", "slots", "bookings"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md font-semibold transition ${
              tab === t ? "bg-cyan-700 text-white" : "bg-gray-800 text-gray-300"
            }`}
          >
            {t === "mentors" && "👩‍🏫 Mentors"}
            {t === "slots" && "🕓 Slots"}
            {t === "bookings" && "📅 Bookings"}
          </button>
        ))}
      </div>

      {/* 🔹 Mentors Tab */}
      {tab === "mentors" && (
        <>
          <form
            onSubmit={handleAddMentor}
            className="bg-gray-800 p-6 rounded-xl border border-cyan-700/30 space-y-4 max-w-xl mx-auto"
          >
            <input
              type="text"
              placeholder="Mentor Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-3 rounded bg-gray-700"
            />
            <input
              type="text"
              placeholder="Qualification"
              value={form.qualification}
              onChange={(e) =>
                setForm({ ...form, qualification: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700"
            />
            <input
              type="text"
              placeholder="Specialization"
              value={form.specialization}
              onChange={(e) =>
                setForm({ ...form, specialization: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700"
            />
            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setForm({ ...form, image: e.target.files[0] || null })
              }
              className="text-gray-300"
            />
            <button
              disabled={uploading}
              className="w-full bg-cyan-600 hover:bg-cyan-700 py-2 rounded-lg font-semibold"
            >
              {uploading ? "Uploading..." : "Add Mentor"}
            </button>
            {msg && <p className="text-cyan-400 mt-2">{msg}</p>}
          </form>

          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 p-4 rounded-xl border border-gray-700"
              >
                <img
                  src={m.imageUrl}
                  alt={m.name}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
                <h4 className="font-bold">{m.name}</h4>
                <p className="text-sm">{m.qualification}</p>
                <p className="text-xs text-gray-400">{m.specialization}</p>
                <button
                  onClick={() => deleteMentor(m)}
                  className="mt-3 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg w-full"
                >
                  Delete
                </button>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* 🔹 Slots Tab */}
      {tab === "slots" && (
        <div className="bg-gray-800 p-6 rounded-xl border border-cyan-700/30 space-y-4 max-w-2xl mx-auto">
          <h3 className="text-xl font-bold text-cyan-400">Add Slots for Mentor</h3>
          <select
            className="w-full p-3 bg-gray-700 rounded"
            onChange={(e) =>
              setSelectedMentor(
                mentors.find((m) => m.id === e.target.value) || null
              )
            }
          >
            <option value="">Select Mentor</option>
            {mentors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          {selectedMentor && (
            <>
              <label className="block text-sm text-gray-300 mt-4 mb-1">
                Select Date
              </label>
              <input
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 text-white mb-2"
              />
              <label className="block text-sm text-gray-300 mb-1">
                Enter Time (e.g., 7:00 PM - 8:00 PM)
              </label>
              <input
                type="text"
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                placeholder="7:00 PM"
                className="w-full p-2 rounded bg-gray-700 text-white mb-3"
              />
              <button
                onClick={addSlot}
                className="w-full bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg font-semibold"
              >
                Add Slot
              </button>

              <div className="mt-6">
                <h4 className="text-lg font-semibold text-cyan-300 mb-2">
                  Existing Slots
                </h4>
                {slots.length === 0 ? (
                  <p className="text-gray-400">No slots added yet.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-3">
                    {slots.map((s) => (
                      <div
                        key={s.id}
                        className="bg-gray-700 p-3 rounded-lg flex justify-between items-center"
                      >
                        <span>
                          {s.date
                            ? new Date(s.date).toLocaleDateString("en-IN", {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                              })
                            : "No date"}{" "}
                          — {s.time}
                        </span>
                        <button
                          onClick={() => deleteSlot(s)}
                          className="text-red-400 hover:text-red-600"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* 🔹 Bookings Tab */}
      {tab === "bookings" && (
        <div className="max-w-5xl mx-auto">
          <h3 className="text-xl font-bold text-cyan-400 mb-4">
            Recent Bookings
          </h3>
          {bookings.length === 0 ? (
            <p className="text-gray-400">No bookings yet.</p>
          ) : (
            <div className="overflow-auto border border-gray-700 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-800 text-gray-300">
                  <tr>
                    <th className="px-4 py-2 text-left">Student</th>
                    <th className="px-4 py-2 text-left">Mentor</th>
                    <th className="px-4 py-2 text-left">Slot</th>
                    <th className="px-4 py-2 text-left">Code</th>
                    <th className="px-4 py-2 text-left">Status</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr
                      key={b.id}
                      className="border-t border-gray-700 hover:bg-gray-800/60"
                    >
                      <td className="px-4 py-2">{b.userName}</td>
                      <td className="px-4 py-2">{b.mentorName}</td>
                      <td className="px-4 py-2">
                        {b.slotDate} — {b.slotTime}
                      </td>
                      <td className="px-4 py-2 text-cyan-400 font-mono">
                        {b.code}
                      </td>
                      <td
                        className={`px-4 py-2 font-semibold ${
                          b.status === "completed"
                            ? "text-green-400"
                            : "text-yellow-400"
                        }`}
                      >
                        {b.status}
                      </td>
                      <td className="px-4 py-2 flex gap-3">
                        {b.status !== "completed" && (
                          <button
                            onClick={() => markCompleted(b)}
                            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-white text-xs"
                          >
                            Mark Completed
                          </button>
                        )}
                        <button
                          onClick={() => deleteBooking(b)}
                          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-white text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
/*-------------------------------------------------------------------------------*/
/* ---------------------------
   Component: Reels Admin
----------------------------*/
function ReelsAdmin() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reels, setReels] = useState([]);
  const storage = getStorage();

  // 🔹 Realtime fetch of existing reels
  useEffect(() => {
    const q = query(collection(db, "reels"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setReels(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // 🔹 Upload new reel with progress
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title || !topic)
      return setMsg("⚠️ Please fill all fields before uploading.");

    setUploading(true);
    setMsg("");
    setProgress(0);

    try {
      const path = `reels/${Date.now()}-${file.name}`;
      const refFile = ref(storage, path);
      const uploadTask = uploadBytesResumable(refFile, file);

      uploadTask.on(
        "state_changed",
        (snap) => {
          const pct = Math.round(
            (snap.bytesTransferred / snap.totalBytes) * 100
          );
          setProgress(pct);
        },
        (err) => {
          setMsg("❌ Upload failed: " + err.message);
          setUploading(false);
        },
        async () => {
          const videoUrl = await getDownloadURL(refFile);
          await addDoc(collection(db, "reels"), {
            title,
            topic,
            videoUrl,
            likeCount: 0,
            createdAt: serverTimestamp(),
          });
          setMsg("✅ Reel uploaded successfully!");
          setUploading(false);
          setProgress(0);
          setFile(null);
          setTitle("");
          setTopic("");
        }
      );
    } catch (err) {
      setMsg("❌ Unexpected error: " + err.message);
      setUploading(false);
    }
  };

  // 🔹 Delete a reel (both Firestore + Storage)
  const handleDelete = async (reel) => {
    if (!window.confirm("Delete this reel permanently?")) return;
    try {
      const fileRef = ref(storage, reel.videoUrl);
      await deleteObject(fileRef).catch(() => {});
      await deleteDoc(doc(db, "reels", reel.id));
      setMsg("🗑️ Reel deleted successfully.");
    } catch (err) {
      setMsg("❌ Delete failed: " + err.message);
    }
  };

  return (
    <div className="bg-gray-900 p-6 rounded-xl space-y-8 text-white">
      <h2 className="text-2xl font-bold text-cyan-400">🎬 Manage Reels</h2>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="space-y-4">
        <input
          type="text"
          placeholder="Reel Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 rounded bg-gray-800 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
        />
        <input
          type="text"
          placeholder="Topic / Category"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full p-3 rounded bg-gray-800 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
        />
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setFile(e.target.files[0])}
          className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 
                     file:rounded file:border-0 file:text-sm file:font-semibold 
                     file:bg-cyan-600 file:text-white hover:file:bg-cyan-700"
        />

        {/* Progress Bar */}
        {uploading && (
          <div className="mt-3">
            <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="h-2 bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-200 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-cyan-400 mt-2 text-center">
              Uploading... {progress}%
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className={`px-5 py-3 rounded text-white font-semibold ${
            uploading
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-cyan-600 hover:bg-cyan-700"
          }`}
        >
          {uploading ? `Uploading ${progress}%` : "Upload Reel"}
        </button>

        {msg && <p className="text-sm mt-2 text-cyan-400">{msg}</p>}
      </form>

      {/* Existing Reels List */}
      <div>
        <h3 className="text-xl font-semibold mt-10 mb-4 text-cyan-300">
          Existing Reels ({reels.length})
        </h3>

        {reels.length === 0 ? (
          <p className="text-gray-400">No reels uploaded yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reels.map((r) => (
              <div
                key={r.id}
                className="bg-gray-800 rounded-lg p-4 flex flex-col space-y-3 shadow-lg border border-gray-700 hover:border-cyan-600 transition"
              >
                <video
                  src={r.videoUrl}
                  className="rounded-md max-h-56 object-cover"
                  controls
                />
                <div>
                  <p className="text-lg font-semibold">{r.title}</p>
                  <p className="text-sm text-gray-400">{r.topic}</p>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">
                    ❤️ {r.likeCount || 0} likes
                  </span>
                  <button
                    onClick={() => handleDelete(r)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}