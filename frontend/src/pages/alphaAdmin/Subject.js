import React, { useState, useEffect, useContext } from "react";
import { addSubject, getSubjectsByClass, updateSubject, deleteSubject, setAuthToken } from "../../api/api";
import { AuthContext } from "../../context/AuthContext";
import "./Subject.css";

export default function SubjectManager() {
  const { token, user } = useContext(AuthContext);
  const [selectedClass, setSelectedClass] = useState("");
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const isAdmin = user?.role === "alphaadmin";
  const classes = ["8th", "9th", "10th", "11th", "12th"];

  // Set token globally
  useEffect(() => {
    if (token) setAuthToken(token);
  }, [token]);

  // Fetch subjects whenever class changes
  useEffect(() => {
    if (!selectedClass) return setSubjects([]);
    const fetchSubjects = async () => {
      try {
        const res = await getSubjectsByClass(selectedClass);
        setSubjects(res.data || []);
      } catch (err) {
        alert(err.response?.data?.message || "Failed to fetch subjects");
      }
    };
    fetchSubjects();
  }, [selectedClass]);

  const handleAdd = async () => {
    if (!isAdmin) return alert("Access denied. Only Alpha Admins can add subjects.");
    if (!selectedClass) return alert("Please select a class before adding a subject.");
    if (!name.trim()) return alert("Please enter a subject name.");

    try {
      await addSubject({ name: name.trim(), className: selectedClass });
      alert("✅ Subject added!");
      setName("");
      // Refresh subjects
      const res = await getSubjectsByClass(selectedClass);
      setSubjects(res.data || []);
    } catch (err) {
      alert(err.response?.data?.message || "❌ Failed to add subject");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) return;
    try {
      await deleteSubject(id);
      setSubjects(subjects.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete subject");
    }
  };

  const handleEdit = (subject) => {
    setEditingId(subject._id);
    setEditingName(subject.name);
  };

  const handleUpdate = async () => {
    if (!editingName.trim()) return alert("Subject name cannot be empty");
    try {
      await updateSubject(editingId, { name: editingName.trim() });
      setSubjects(subjects.map((s) => (s._id === editingId ? { ...s, name: editingName.trim() } : s)));
      setEditingId(null);
      setEditingName("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update subject");
    }
  };

  return (
    <div className="subject-manager">
      <h2>Subject Management</h2>

      <label>
        Select Class:{" "}
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          disabled={!isAdmin}
        >
          <option value="">-- Select Class --</option>
          {classes.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>
      </label>

      <div style={{ marginTop: "1rem" }}>
        <h3>Add Subject for {selectedClass || "No Class Selected"}</h3>
        <input
          placeholder="Subject Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!isAdmin}
        />
        <button
          onClick={handleAdd}
          disabled={!isAdmin || !selectedClass || !name.trim()}
          style={{ marginLeft: "0.5rem" }}
        >
          Add
        </button>
      </div>

      {subjects.length > 0 && (
        <table className="subject-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Subject Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject, idx) => (
              <tr key={subject._id}>
                <td>{idx + 1}</td>
                <td>
                  {editingId === subject._id ? (
                    <input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                    />
                  ) : (
                    subject.name
                  )}
                </td>
                <td>
                  {isAdmin && (
                    <>
                      {editingId === subject._id ? (
                        <button onClick={handleUpdate} style={{ marginRight: "0.5rem" }}>
                          Save
                        </button>
                      ) : (
                        <button onClick={() => handleEdit(subject)} style={{ marginRight: "0.5rem" }}>
                          Edit
                        </button>
                      )}
                      <button onClick={() => handleDelete(subject._id)}>Delete</button>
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
