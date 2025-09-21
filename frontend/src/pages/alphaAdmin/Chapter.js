import React, { useState, useEffect, useContext } from "react";
import { getSubjectsByClass, addChapter, getChaptersBySubject, updateChapter, deleteChapter, setAuthToken } from "../../api/api";
import { AuthContext } from "../../context/AuthContext";
import "./Chapter.css";

export default function ChapterManager() {
  const { token, user } = useContext(AuthContext);
  const [className, setClassName] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [chapters, setChapters] = useState([]);
  const [chapterName, setChapterName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const isAdmin = user?.role === "alphaadmin";
  const classes = ["8th", "9th", "10th", "11th", "12th"];

  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  // Fetch subjects when class changes
  useEffect(() => {
    if (!className) {
      setSubjects([]);
      setSubjectId("");
      setChapters([]);
      return;
    }
    getSubjectsByClass(className)
      .then((res) => setSubjects(res.data || []))
      .catch(() => setSubjects([]));
  }, [className]);

  // Fetch chapters when subject changes
  useEffect(() => {
    if (!subjectId) {
      setChapters([]);
      return;
    }
    const fetchChapters = async () => {
      try {
        const res = await getChaptersBySubject(subjectId);
        setChapters(res.data || []);
      } catch (err) {
        setChapters([]);
      }
    };
    fetchChapters();
  }, [subjectId]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add chapters.");
    if (!className) return alert("Please select a class.");
    if (!subjectId) return alert("Please select a subject.");
    if (!chapterName.trim()) return alert("Please enter a chapter name.");

    try {
      await addChapter({ name: chapterName.trim(), subjectId });
      alert("✅ Chapter added!");
      setChapterName("");
      // Refresh chapters
      const res = await getChaptersBySubject(subjectId);
      setChapters(res.data || []);
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add chapter");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this chapter?")) return;
    try {
      await deleteChapter(id);
      setChapters(chapters.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete chapter");
    }
  };

  const handleEdit = (chapter) => {
    setEditingId(chapter._id);
    setEditingName(chapter.name);
  };

  const handleUpdate = async () => {
    if (!editingName.trim()) return alert("Chapter name cannot be empty");
    try {
      await updateChapter(editingId, { name: editingName.trim() });
      setChapters(chapters.map((c) => (c._id === editingId ? { ...c, name: editingName.trim() } : c)));
      setEditingId(null);
      setEditingName("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update chapter");
    }
  };

  return (
    <div className="chapter-manager">
      <h2>Chapter Management</h2>

      <label>
        Select Class:
        <select value={className} onChange={(e) => setClassName(e.target.value)} disabled={!isAdmin}>
          <option value="">-- Select Class --</option>
          {classes.map((cls) => (
            <option key={cls} value={cls}>{cls}</option>
          ))}
        </select>
      </label>

      <label>
        Select Subject:
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={!isAdmin || !className}>
          <option value="">-- Select Subject --</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>
      </label>

      <div style={{ marginTop: "1rem" }}>
        <input
          placeholder="Chapter Name"
          value={chapterName}
          onChange={(e) => setChapterName(e.target.value)}
          disabled={!isAdmin}
        />
        <button
          onClick={handleAdd}
          disabled={!isAdmin || !className || !subjectId || !chapterName.trim()}
          style={{ marginLeft: "0.5rem" }}
        >
          Add Chapter
        </button>
      </div>

      {chapters.length > 0 && (
        <table className="chapter-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Chapter Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {chapters.map((chapter, idx) => (
              <tr key={chapter._id}>
                <td>{idx + 1}</td>
                <td>
                  {editingId === chapter._id ? (
                    <input value={editingName} onChange={(e) => setEditingName(e.target.value)} />
                  ) : (
                    chapter.name
                  )}
                </td>
                <td>
                  {isAdmin && (
                    <>
                      {editingId === chapter._id ? (
                        <button onClick={handleUpdate} style={{ marginRight: "0.5rem" }}>Save</button>
                      ) : (
                        <button onClick={() => handleEdit(chapter)} style={{ marginRight: "0.5rem" }}>Edit</button>
                      )}
                      <button onClick={() => handleDelete(chapter._id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
