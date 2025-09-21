import React, { useState, useEffect, useContext, useMemo } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../global.css';
import './StudentDashboard.css';

const ITEMS_PER_PAGE = 30;

const StudentDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);

  // pagination states
  const [subjectPage, setSubjectPage] = useState(1);
  const [chapterPage, setChapterPage] = useState(1);
  const [topicPage, setTopicPage] = useState(1);
  const [questionPage, setQuestionPage] = useState(1);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/student/questions', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setQuestions(data || []);
      } catch (err) {
        console.error(err);
        setError('❌ Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [token]);

  // Build hierarchy
  const hierarchy = useMemo(() => {
    const h = {};
    questions.forEach((q) => {
      const subjectName = q.subject?.name || q.subject || 'Unknown';
      const chapterName = q.chapter?.name || q.chapter || 'Unknown';
      const topicName = q.topic?.name || q.topic || 'Unknown';

      if (!h[subjectName]) h[subjectName] = {};
      if (!h[subjectName][chapterName]) h[subjectName][chapterName] = {};
      if (!h[subjectName][chapterName][topicName]) h[subjectName][chapterName][topicName] = [];

      h[subjectName][chapterName][topicName].push(q);
    });
    return h;
  }, [questions]);

  const subjects = Object.keys(hierarchy);
  const chapters = selectedSubject ? Object.keys(hierarchy[selectedSubject] || {}) : [];
  const topics =
    selectedSubject && selectedChapter
      ? Object.keys(hierarchy[selectedSubject][selectedChapter] || {})
      : [];
  const questionList =
    selectedSubject && selectedChapter && selectedTopic
      ? hierarchy[selectedSubject][selectedChapter][selectedTopic] || []
      : [];

  // Pagination helpers
  const paginate = (array, currentPage) => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return array.slice(start, start + ITEMS_PER_PAGE);
  };

  const PaginationControls = ({ totalItems, currentPage, setPage }) => {
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (totalPages <= 1) return null;

    return (
      <div className="pagination">
        <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
          ⬅ Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i + 1}
            className={currentPage === i + 1 ? 'active' : ''}
            onClick={() => setPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
          Next ➡
        </button>
      </div>
    );
  };

  // Reset pagination when navigating deeper
  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedTopic(null);
    setChapterPage(1);
    setTopicPage(1);
    setQuestionPage(1);
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
    setTopicPage(1);
    setQuestionPage(1);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
    setQuestionPage(1);
  };

  return (
    <div className="dashboard-container">
      <h1>Welcome {user?.name} 👋</h1>
      <h3>Your Class: {user?.className}</h3>

      {loading && <p>Loading questions...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && questions.length === 0 && <p>No questions available for your class.</p>}

      {!loading && questions.length > 0 && (
        <div className="selection-section">
          {/* Subjects */}
          {!selectedSubject && (
            <div>
              <h2>Select a Subject</h2>
              <div className="selection-list">
                {paginate(subjects, subjectPage).map((subj) => (
                  <button
                    key={subj}
                    className="select-item"
                    onClick={() => handleSubjectSelect(subj)}
                  >
                    📚 {subj}
                  </button>
                ))}
              </div>
              <PaginationControls
                totalItems={subjects.length}
                currentPage={subjectPage}
                setPage={setSubjectPage}
              />
            </div>
          )}

          {/* Chapters */}
          {selectedSubject && !selectedChapter && (
            <div>
              <h2>{selectedSubject}</h2>
              <button onClick={() => setSelectedSubject(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Select a Chapter</h3>
              <div className="selection-list">
                {chapters.length > 0 ? (
                  paginate(chapters, chapterPage).map((ch) => (
                    <button
                      key={ch}
                      className="select-item"
                      onClick={() => handleChapterSelect(ch)}
                    >
                      📘 {ch}
                    </button>
                  ))
                ) : (
                  <p>No chapters available for this subject.</p>
                )}
              </div>
              <PaginationControls
                totalItems={chapters.length}
                currentPage={chapterPage}
                setPage={setChapterPage}
              />
            </div>
          )}

          {/* Topics */}
          {selectedChapter && !selectedTopic && (
            <div>
              <h2>{selectedChapter}</h2>
              <button onClick={() => setSelectedChapter(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Select a Topic</h3>
              <div className="selection-list">
                {topics.length > 0 ? (
                  paginate(topics, topicPage).map((topic) => (
                    <button
                      key={topic}
                      className="select-item"
                      onClick={() => handleTopicSelect(topic)}
                    >
                      🔹 {topic}
                    </button>
                  ))
                ) : (
                  <p>No topics available for this chapter.</p>
                )}
              </div>
              <PaginationControls
                totalItems={topics.length}
                currentPage={topicPage}
                setPage={setTopicPage}
              />
            </div>
          )}

          {/* Questions */}
          {selectedTopic && (
            <div>
              <h2>{selectedTopic}</h2>
              <button onClick={() => setSelectedTopic(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Questions</h3>
              <div className="questions-list-container">
                {questionList.length > 0 ? (
                  paginate(questionList, questionPage).map((q) => (
                    <button
                      key={q._id}
                      className="select-item"
                      onClick={() => navigate(`/student/question/${q._id}`)}
                      dangerouslySetInnerHTML={{ __html: q.title }}
                    />
                  ))
                ) : (
                  <p>No questions available for this topic.</p>
                )}
              </div>
              <PaginationControls
                totalItems={questionList.length}
                currentPage={questionPage}
                setPage={setQuestionPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
