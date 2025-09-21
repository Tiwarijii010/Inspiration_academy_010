import React, { useState, useEffect, useContext } from "react";
import { 
  getSubjectsByClass, 
  getChaptersBySubject, 
  getTopicsByChapter,
  addTopic,
  updateTopic,
  deleteTopic,
  setAuthToken 
} from "../../api/api";
import { AuthContext } from "../../context/AuthContext";
import "./Topic.css";

export default function TopicManager() {
  const { token, user } = useContext(AuthContext);
  const userRole = user?.role;
  const isAdmin = userRole === "alphaadmin";

  const classes = ["8th", "9th", "10th", "11th", "12th"];
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  const [className, setClassName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [topicName, setTopicName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  // Fetch subjects when class changes
  useEffect(() => {
    if (!className) {
      setSubjects([]);
      setSubjectId("");
      setChapters([]);
      setChapterId("");
      setTopics([]);
      return;
    }
    getSubjectsByClass(className)
      .then(res => setSubjects(res.data || []))
      .catch(() => setSubjects([]));
  }, [className]);

  // Fetch chapters when subject changes
  useEffect(() => {
    if (!subjectId) {
      setChapters([]);
      setChapterId("");
      setTopics([]);
      return;
    }
    getChaptersBySubject(subjectId)
      .then(res => setChapters(res.data || []))
      .catch(() => setChapters([]));
  }, [subjectId]);

  // Fetch topics when chapter changes
  useEffect(() => {
    if (!chapterId) {
      setTopics([]);
      return;
    }
    getTopicsByChapter(chapterId)
      .then(res => setTopics(res.data || []))
      .catch(() => setTopics([]));
  }, [chapterId]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add topics.");
    if (!chapterId || !topicName.trim()) return alert("Please select a chapter and enter a topic name.");

    try {
      await addTopic({ name: topicName.trim(), chapterId });
      setTopicName("");
      const updatedTopics = await getTopicsByChapter(chapterId);
      setTopics(updatedTopics.data || []);
      alert("✅ Topic added!");
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add topic");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this topic?")) return;
    try {
      await deleteTopic(id);
      setTopics(topics.filter(t => t._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete topic");
    }
  };

  const handleEdit = (topic) => {
    setEditingId(topic._id);
    setEditingName(topic.name);
  };

  const handleUpdate = async () => {
    if (!editingName.trim()) return alert("Topic name cannot be empty");
    try {
      await updateTopic(editingId, { name: editingName.trim() });
      setTopics(topics.map(t => t._id === editingId ? { ...t, name: editingName.trim() } : t));
      setEditingId(null);
      setEditingName("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update topic");
    }
  };

  return (
    <div className="topic-manager">
      <h3>Topic Management</h3>

      {/* Class Dropdown */}
      <label>Class:</label>
      <select value={className} onChange={e => setClassName(e.target.value)} disabled={!isAdmin}>
        <option value="">--Select Class--</option>
        {classes.map(cls => <option key={cls} value={cls}>{cls}</option>)}
      </select>

      {/* Subject Dropdown */}
      <label>Subject:</label>
      <select value={subjectId} onChange={e => setSubjectId(e.target.value)} disabled={!isAdmin || subjects.length === 0}>
        <option value="">--Select Subject--</option>
        {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>

      {/* Chapter Dropdown */}
      <label>Chapter:</label>
      <select value={chapterId} onChange={e => setChapterId(e.target.value)} disabled={!isAdmin || chapters.length === 0}>
        <option value="">--Select Chapter--</option>
        {chapters.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>

      {/* Add Topic Input */}
      <input
        placeholder="Topic Name"
        value={topicName}
        onChange={e => setTopicName(e.target.value)}
        disabled={!isAdmin}
      />
      <button onClick={handleAdd} disabled={!isAdmin || !chapterId || !topicName.trim()}>Add Topic</button>

      {/* Topics List */}
      {topics.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <h4>Existing Topics:</h4>
          <table className="topic-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Topic Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, idx) => (
                <tr key={t._id}>
                  <td>{idx + 1}</td>
                  <td>
                    {editingId === t._id ? (
                      <input value={editingName} onChange={e => setEditingName(e.target.value)} />
                    ) : t.name}
                  </td>
                  <td>
                    {isAdmin && (
                      <>
                        {editingId === t._id ? (
                          <button onClick={handleUpdate} style={{ marginRight: "0.5rem" }}>Save</button>
                        ) : (
                          <button onClick={() => handleEdit(t)} style={{ marginRight: "0.5rem" }}>Edit</button>
                        )}
                        <button onClick={() => handleDelete(t._id)}>Delete</button>
                      </>
                    )}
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
