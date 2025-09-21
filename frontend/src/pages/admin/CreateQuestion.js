import React, { useState, useEffect, useContext, useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api, { uploadFile } from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './CreateQuestion.css';
import {
  getSubjectsByClass,
  getChaptersBySubject,
  getTopicsByChapter,
} from '../../api/api';

// Superscript conversion map
const superscriptMap = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ'
};

const formatSuperscript = (text) => {
  return text.replace(/\^([0-9+\-=()ni]+)/g, (_, exp) =>
    exp.split('').map(char => superscriptMap[char] || char).join('')
  );
};

// Quill toolbar and formats
const quillModules = {
  toolbar: [
    [{ header: [1, 2, false] }],
    ['bold', 'italic', 'underline', 'strike', { script: 'sub' }, { script: 'super' }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'code-block'],
    ['clean'],
  ],
};

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'bullet', 'link', 'image', 'code-block', 'script'
];

const CreateQuestion = () => {
  const { token, user } = useContext(AuthContext);
  const userRole = user?.role || user?.userRole || '';
  const isAdmin = userRole === 'admin';

  // Dynamic data
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    chapter: '',
    topic: '',
    className: '8th',
  });

  const [steps, setSteps] = useState([{ stepNumber: 1, content: '', hint: '' }]);
  const [useGPT, setUseGPT] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // File uploads
  const [titleDiagram, setTitleDiagram] = useState(null);
  const [stepImages, setStepImages] = useState([]);

  // File input refs
  const titleDiagramRef = useRef(null);
  const stepImageRefs = useRef([]);

  // Force re-mount key for Quill reset
  const [editorResetKey, setEditorResetKey] = useState(0);

  // Fetch subjects when class changes
  useEffect(() => {
    if (!isAdmin) {
      setSubjects([]);
      setFormData(prev => ({ ...prev, subject: '', chapter: '', topic: '' }));
      setChapters([]);
      setTopics([]);
      return;
    }

    const fetchSubjects = async () => {
      try {
        const response = await getSubjectsByClass(formData.className);
        const dataArray = Array.isArray(response?.data) ? response.data : [];
        setSubjects(dataArray);
        setFormData(prev => ({ ...prev, subject: '', chapter: '', topic: '' }));
        setChapters([]);
        setTopics([]);
      } catch (error) {
        console.error('Failed to fetch subjects:', error);
        setMessage('❌ Failed to load subjects');
      }
    };

    fetchSubjects();
  }, [formData.className, isAdmin]);

  // Fetch chapters when subject changes
  useEffect(() => {
    if (!isAdmin || !formData.subject) {
      setChapters([]);
      setFormData(prev => ({ ...prev, chapter: '', topic: '' }));
      setTopics([]);
      return;
    }

    const fetchChapters = async () => {
      try {
        const response = await getChaptersBySubject(formData.subject);
        const dataArray = Array.isArray(response?.data) ? response.data : [];
        setChapters(dataArray);
        setFormData(prev => ({ ...prev, chapter: '', topic: '' }));
        setTopics([]);
      } catch (error) {
        console.error('Failed to fetch chapters:', error);
        setMessage('❌ Failed to load chapters');
      }
    };

    fetchChapters();
  }, [formData.subject, isAdmin]);

  // Fetch topics when chapter changes
  useEffect(() => {
    if (!isAdmin || !formData.chapter) {
      setTopics([]);
      setFormData(prev => ({ ...prev, topic: '' }));
      return;
    }

    const fetchTopics = async () => {
      try {
        const response = await getTopicsByChapter(formData.chapter);
        const dataArray = Array.isArray(response?.data) ? response.data : [];
        setTopics(dataArray);
        setFormData(prev => ({ ...prev, topic: '' }));
      } catch (error) {
        console.error('Failed to fetch topics:', error);
        setMessage('❌ Failed to load topics');
      }
    };

    fetchTopics();
  }, [formData.chapter, isAdmin]);

  const toTitleCase = (str) =>
    str ? str.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';

  // Handle step changes
  const handleStepChangeQuill = (index, field, value) => {
    if (!isAdmin) return;
    const updatedSteps = [...steps];
    updatedSteps[index][field] = value;
    setSteps(updatedSteps);
  };

  const addStep = () => {
    if (!isAdmin) return;
    setSteps([...steps, { stepNumber: steps.length + 1, content: '', hint: '' }]);
  };

  const removeStep = (index) => {
    if (!isAdmin || steps.length === 1) return; // Prevent removing last step
    const updatedSteps = steps.filter((_, i) => i !== index);
    const renumberedSteps = updatedSteps.map((s, i) => ({ ...s, stepNumber: i + 1 }));
    setSteps(renumberedSteps);

    // Also remove the step image ref if exists
    stepImageRefs.current.splice(index, 1);
    setStepImages((prev) => prev.filter((_, i) => i !== index));
  };

  // File change handlers
  const handleTitleDiagramChange = (e) => {
    const file = e.target.files[0];
    if (file) setTitleDiagram(file);
  };

  const handleStepImageChange = (index, file) => {
    const updatedStepImages = [...stepImages];
    updatedStepImages[index] = file;
    setStepImages(updatedStepImages);
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setMessage('❌ Access denied. Only admins can create questions.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const normalizedFormData = {
        ...formData,
        title: formData.title.trim(),
        className: toTitleCase(formData.className),
      };

      const endpoint = useGPT
        ? '/admin/create-question/gpt'
        : '/admin/create-question/manual';

      // Upload images if provided
      const payload = useGPT
        ? {
            title: normalizedFormData.title,
            subjectId: normalizedFormData.subject,
            chapterId: normalizedFormData.chapter,
            topicId: normalizedFormData.topic,
            className: normalizedFormData.className,
            titleDiagram: titleDiagram ? await uploadFile(titleDiagram) : null,
          }
        : {
            ...normalizedFormData,
            steps: await Promise.all(
              steps.map(async (step, idx) => {
                const stepImageData = stepImages[idx] ? await uploadFile(stepImages[idx]) : null;
                return { ...step, stepImage: stepImageData };
              })
            ),
            titleDiagram: titleDiagram ? await uploadFile(titleDiagram) : null,
          };

      await api.post(endpoint, payload, { headers: { Authorization: `Bearer ${token}` } });

      setMessage('✅ Question created successfully!');

      // Reset all states
      setFormData({ title: '', subject: '', chapter: '', topic: '', className: '8th' });
      setSteps([{ stepNumber: 1, content: '', hint: '' }]);
      setTitleDiagram(null);
      setStepImages([]);
      setChapters([]);
      setTopics([]);
      setSubjects([]);
      setEditorResetKey(prev => prev + 1); // 🔑 force remount Quill editors

      // Reset file input fields
      if (titleDiagramRef.current) titleDiagramRef.current.value = null;
      stepImageRefs.current.forEach((ref) => {
        if (ref) ref.value = null;
      });

    } catch (err) {
      console.error(err);
      setMessage('❌ Failed to create question');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="create-question-container">
        <h1>Create Question</h1>
        <p style={{ color: 'red', fontWeight: 'bold' }}>
          ❌ Access Denied: You do not have permission to create questions.
        </p>
      </div>
    );
  }

  return (
    <div className="create-question-container">
      <h1>
        Create Question {useGPT ? <span className="gpt-label">(GPT Assisted)</span> : '(Manual)'}
      </h1>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={useGPT}
          onChange={() => setUseGPT(!useGPT)}
          disabled={!isAdmin}
        />
        Use GPT for Step Generation
      </label>

      <form onSubmit={handleSubmit} className="question-form">
        {/* Title as Rich Text */}
        <div className="form-field">
          <label>Title:</label>
          <ReactQuill
            key={`title-${editorResetKey}`} // 🔑 re-mount when reset
            value={formData.title}
            onChange={(val) =>
              setFormData({ ...formData, title: formatSuperscript(val) })
            }
            modules={quillModules}
            formats={quillFormats}
            readOnly={!isAdmin}
          />
        </div>

        <div className="form-field">
          <label>Title Diagram (optional):</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleTitleDiagramChange}
            ref={titleDiagramRef}
            disabled={!isAdmin}
          />
        </div>

        <div className="form-field">
          <label>Class:</label>
          <select
            name="className"
            value={formData.className}
            onChange={(e) =>
              setFormData({ ...formData, className: e.target.value, subject: '', chapter: '', topic: '' })
            }
            disabled={!isAdmin}
          >
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </div>

        <div className="form-field">
          <label>Subject:</label>
          <select
            name="subject"
            value={formData.subject}
            onChange={(e) =>
              setFormData({ ...formData, subject: e.target.value, chapter: '', topic: '' })
            }
            disabled={!isAdmin || subjects.length === 0}
            required
          >
            <option value="">Select Subject</option>
            {subjects.map((sub) => (
              <option key={sub._id} value={sub._id}>{sub.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Chapter:</label>
          <select
            name="chapter"
            value={formData.chapter}
            onChange={(e) =>
              setFormData({ ...formData, chapter: e.target.value, topic: '' })
            }
            disabled={!isAdmin || chapters.length === 0}
            required
          >
            <option value="">Select Chapter</option>
            {chapters.map((chap) => (
              <option key={chap._id} value={chap._id}>{chap.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Topic:</label>
          <select
            name="topic"
            value={formData.topic}
            onChange={(e) =>
              setFormData({ ...formData, topic: e.target.value })
            }
            disabled={!isAdmin || topics.length === 0}
          >
            <option value="">Select Topic</option>
            {topics.map((topic) => (
              <option key={topic._id} value={topic._id}>{topic.name}</option>
            ))}
          </select>
        </div>

        {!useGPT &&
          steps.map((step, idx) => (
            <div key={idx} className="step-field">
              <label>Step {step.stepNumber}:</label>
              <ReactQuill
                key={`step-${idx}-content-${editorResetKey}`} // 🔑 reset
                value={step.content}
                onChange={(val) => handleStepChangeQuill(idx, 'content', formatSuperscript(val))}
                modules={quillModules}
                formats={quillFormats}
                readOnly={!isAdmin}
              />
              <label>Hint (optional):</label>
              <ReactQuill
                key={`step-${idx}-hint-${editorResetKey}`} // 🔑 reset
                value={step.hint}
                onChange={(val) => handleStepChangeQuill(idx, 'hint', val)}
                modules={quillModules}
                formats={quillFormats}
                readOnly={!isAdmin}
              />
              <label>Step Image (optional):</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleStepImageChange(idx, e.target.files[0])}
                ref={(el) => (stepImageRefs.current[idx] = el)}
                disabled={!isAdmin}
              />
              {steps.length > 1 && (
                <button
                  type="button"
                  className="remove-step-btn"
                  onClick={() => removeStep(idx)}
                >
                  Remove Step
                </button>
              )}
            </div>
          ))}

        {!useGPT && <button type="button" onClick={addStep}>Add Step</button>}

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Create Question'}
        </button>
      </form>

      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default CreateQuestion;
