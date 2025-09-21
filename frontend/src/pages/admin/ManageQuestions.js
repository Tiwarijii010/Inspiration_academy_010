import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './ManageQuestions.css';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Superscript parser that preserves HTML tags
const parseSuperscriptToHTML = (text) => {
  if (!text) return '';
  let result = '';
  let i = 0;
  while (i < text.length) {
    if (text[i] === '^') {
      if (text[i + 1] === '(') {
        const closeIdx = text.indexOf(')', i + 2);
        if (closeIdx !== -1) {
          const supText = text.slice(i + 2, closeIdx);
          result += `<sup>${supText}</sup>`;
          i = closeIdx + 1;
          continue;
        }
      }
      if (i + 1 < text.length) {
        result += `<sup>${text[i + 1]}</sup>`;
        i += 2;
        continue;
      }
      result += '^';
      i++;
    } else {
      result += text[i];
      i++;
    }
  }
  return result;
};

const ManageQuestions = () => {
  const { token } = useContext(AuthContext);

  const [filters, setFilters] = useState({
    subject: '',
    chapter: '',
    topic: '',
    className: '',
  });

  const [questions, setQuestions] = useState([]);
  const [editForm, setEditForm] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const fetchQuestions = async () => {
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await api.get(`/questions?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuestions(res.data);
    } catch (err) {
      console.error('Error fetching questions:', err);
    }
  };

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.subject, filters.chapter, filters.topic, filters.className]);

  const handleEdit = (question) => {
    setEditingId(question._id);
    setEditForm({
      _id: question._id,
      title: question.title || '',
      subject: typeof question.subject === 'object' ? question.subject.name : question.subject,
      chapter: typeof question.chapter === 'object' ? question.chapter.name : question.chapter,
      topic: typeof question.topic === 'object' ? question.topic.name : question.topic,
      className: question.className || '',
      steps: question.steps
        ? question.steps.map((s) => ({
            _id: s._id || null,
            content: s.content || '',
            hint: s.hint || '',
          }))
        : [],
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const handleChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleStepChange = (index, field, value) => {
    const updatedSteps = [...editForm.steps];
    updatedSteps[index] = { ...updatedSteps[index], [field]: value };
    setEditForm((prev) => ({ ...prev, steps: updatedSteps }));
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuestions((prev) => prev.filter((q) => q._id !== id));
    } catch (err) {
      console.error('Error deleting question:', err);
    }
  };

  const handleDeleteStep = (index) => {
    const updatedSteps = editForm.steps.filter((_, i) => i !== index);
    setEditForm((prev) => ({ ...prev, steps: updatedSteps }));
  };

  const handleAddStep = () => {
    const newStep = { content: '', hint: '' };
    setEditForm((prev) => ({
      ...prev,
      steps: [...(prev.steps || []), newStep],
    }));
  };

  const handleSave = async () => {
    try {
      const updatedPayload = {
        title: editForm.title,
        subject: typeof editForm.subject === 'object' ? editForm.subject.id : editForm.subject,
        chapter: typeof editForm.chapter === 'object' ? editForm.chapter.id : editForm.chapter,
        topic: typeof editForm.topic === 'object' ? editForm.topic.id : editForm.topic,
        className: editForm.className,
        steps: (editForm.steps || []).map((step, idx) => ({
          _id: step._id || undefined,
          content: step.content,
          hint: step.hint,
          stepNumber: idx + 1,
        })),
      };

      const res = await api.put(`/questions/${editingId}`, updatedPayload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setQuestions((prev) =>
        prev.map((q) => (q._id === editingId ? res.data : q))
      );
      handleCancel();
    } catch (err) {
      console.error('Error updating question:', err);
    }
  };

  return (
    <div className="manage-questions-container">
      <h2>Manage Questions</h2>

      {/* Filters */}
      <div className="filter-form">
        {['subject', 'chapter', 'topic'].map((field) => (
          <label key={field}>
            {field.charAt(0).toUpperCase() + field.slice(1)}:
            <input
              value={filters[field]}
              onChange={(e) =>
                setFilters({ ...filters, [field]: e.target.value })
              }
            />
          </label>
        ))}
        <label>
          Class:
          <select
            value={filters.className}
            onChange={(e) =>
              setFilters({ ...filters, className: e.target.value })
            }
          >
            <option value="">All</option>
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </label>
      </div>

      {/* Questions table */}
      <table className="questions-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Subject</th>
            <th>Chapter</th>
            <th>Topic</th>
            <th>Class</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((q) => (
            <React.Fragment key={q._id}>
              <tr>
                <td dangerouslySetInnerHTML={{ __html: parseSuperscriptToHTML(q.title) }} />
                <td>{typeof q.subject === 'object' ? q.subject?.name : q.subject}</td>
                <td>{typeof q.chapter === 'object' ? q.chapter?.name : q.chapter}</td>
                <td>{typeof q.topic === 'object' ? q.topic?.name : q.topic}</td>
                <td>{q.className}</td>
                <td>
                  <button className="edit-btn" onClick={() => handleEdit(q)}>Edit</button>
                  <button className="delete-btn" onClick={() => handleDeleteQuestion(q._id)}>Delete</button>
                </td>
              </tr>

              {editingId === q._id && (
                <tr>
                  <td colSpan="6">
                    <div className="edit-form">
                      <h3>Edit Question</h3>
                      
                      <div>
                        <label>Title:</label>
                        <ReactQuill
                          theme="snow"
                          value={editForm.title}
                          onChange={(value) => handleChange('title', value)}
                        />
                       <p className="preview">
                          Preview:{" "}
                          <span dangerouslySetInnerHTML={{ __html: parseSuperscriptToHTML(editForm.title) }} />
                        </p>
                      </div>

                      {['subject', 'chapter', 'topic'].map((field) => (
                        <div key={field}>
                          <label>{field.charAt(0).toUpperCase() + field.slice(1)}:</label>
                          <input
                            type="text"
                            value={
                              typeof editForm[field] === 'object'
                                ? editForm[field]?.name
                                : editForm[field]
                            }
                            onChange={(e) => handleChange(field, e.target.value)}
                          />
                        </div>
                      ))}

                      <div>
                        <label>Class:</label>
                        <select
                          value={editForm.className}
                          onChange={(e) => handleChange('className', e.target.value)}
                        >
                          <option value="8th">8th</option>
                          <option value="9th">9th</option>
                          <option value="10th">10th</option>
                          <option value="11th">11th</option>
                          <option value="12th">12th</option>
                        </select>
                      </div>

                      <h4>Steps:</h4>
                      {(!editForm.steps || editForm.steps.length === 0) ? (
                        <p>No steps found.</p>
                      ) : (
                        editForm.steps.map((step, index) => (
                          <div key={step._id || index} className="step-box">
                            <strong>Step {index + 1}</strong>
                            <div>
                              <label>Content:</label>
                              <ReactQuill
                                theme="snow"
                                value={step.content}
                                onChange={(value) => handleStepChange(index, 'content', value)}
                              />
                              <p className="preview" dangerouslySetInnerHTML={{ __html: parseSuperscriptToHTML(step.content) }} />
                            </div>

                            <div>
                              <label>Hint:</label>
                              <ReactQuill
                                theme="snow"
                                value={step.hint}
                                onChange={(value) => handleStepChange(index, 'hint', value)}
                              />
                              <p className="preview" dangerouslySetInnerHTML={{ __html: parseSuperscriptToHTML(step.hint) }} />
                            </div>

                            <button className="delete-step-btn" onClick={() => handleDeleteStep(index)}>
                              Delete Step
                            </button>
                          </div>
                        ))
                      )}

                      <button className="add-step-btn" onClick={handleAddStep}>
                        + Add Step
                      </button>

                      <div className="edit-buttons">
                        <button className="save-btn" onClick={handleSave}>Save</button>
                        <button className="cancel-btn" onClick={handleCancel}>Cancel</button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ManageQuestions;
