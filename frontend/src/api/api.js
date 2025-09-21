import axios from 'axios';

// Base URL - switch to production easily
// http://localhost:5000
// https://step-inspiration-academy-010-1.onrender.com
// https://step-inspiration-academy-010.onrender.com
const api = axios.create({
  baseURL: "https://step-inspiration-academy-010.onrender.com/api",
  headers: { 'Content-Type': 'application/json' },
});

// Attach token automatically from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Set or remove auth token manually
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem('token');
  }
};

/* ============================
   FILE UPLOAD (Cloudinary)
============================ */
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/* ============================
   SUBJECTS
============================ */
export const getSubjectsByClass = async (className) => {
  const response = await api.get('/alphaadmin/subjects', { params: { className } });
  return response.data;
};
export const addSubject = async (subjectData) => (await api.post('/alphaadmin/subjects', subjectData)).data;
export const updateSubject = async (id, subjectData) => (await api.put(`/alphaadmin/subjects/${id}`, subjectData)).data;
export const deleteSubject = async (id) => (await api.delete(`/alphaadmin/subjects/${id}`)).data;

/* ============================
   CHAPTERS
============================ */
export const getChaptersBySubject = async (subjectId) => {
  const response = await api.get('/alphaadmin/chapters', { params: { subjectId } });
  return response.data;
};
export const addChapter = async (chapterData) => (await api.post('/alphaadmin/chapters', chapterData)).data;
export const updateChapter = async (id, chapterData) => (await api.put(`/alphaadmin/chapters/${id}`, chapterData)).data;
export const deleteChapter = async (id) => (await api.delete(`/alphaadmin/chapters/${id}`)).data;

/* ============================
   TOPICS
============================ */
export const getTopicsByChapter = async (chapterId) => {
  const response = await api.get('/alphaadmin/topics', { params: { chapterId } });
  return response.data;
};
export const addTopic = async (topicData) => (await api.post('/alphaadmin/topics', topicData)).data;
export const updateTopic = async (id, topicData) => (await api.put(`/alphaadmin/topics/${id}`, topicData)).data;
export const deleteTopic = async (id) => (await api.delete(`/alphaadmin/topics/${id}`)).data;

/* ============================
   QUESTIONS
============================ */
// export const getAllQuestions = async () => {
//   const response = await api.get('/admin/getAllQuestions');
//   return response.data;
// };

export const getFilteredQuestions = async (filters = {}) => {
  const response = await api.get('/questions', { params: filters });
  return response.data;
};
export const updateQuestion = async (id, questionData) => (await api.put(`/questions/${id}`, questionData)).data;
export const deleteQuestion = async (id) => (await api.delete(`/questions/${id}`)).data;

/* ============================
   STUDENT QUESTIONS
============================ */
export const getClassQuestions = async () => (await api.get('/student/questions')).data;
export const getQuestionById = async (id) => (await api.get(`/student/questions/${id}`)).data;

// ✅ Record step click (with optional time)
export const recordStepClick = async (questionId, stepNumber, timeTaken) => {
  const payload = { questionId, stepNumber };
  if (typeof timeTaken === 'number') payload.timeTaken = timeTaken;
  return (await api.post('/student/step-click', payload)).data;
};

// 🔖 Mark / unmark step for review
export const markStepForReview = async (questionId, stepNumber, marked = true) => {
  return (await api.post('/student/mark-for-review', { questionId, stepNumber, marked })).data;
};

// ❓ Mark / unmark step as doubt
export const markDoubtStep = async (questionId, stepNumber, doubt = true) => {
  return (await api.post('/student/mark-doubt-step', { questionId, stepNumber, doubt })).data;
};

// 💾 Save step times in bulk (from client timer)
export const saveStepTime = async (questionId, stepTimes, totalTime) => {
  return (await api.post('/student/save-time', { questionId, stepTimes, totalTime })).data;
};

// ✅ Complete a question (final submit)
export const completeQuestion = async (questionId, totalTimeSpent) => {
  return (await api.post('/student/complete-question', { questionId, totalTimeSpent })).data;
};

/* ============================
   ANALYTICS
============================ */

// 🔹 Get all students’ analytics summary (for admin dashboard table)
export const getAllStudentsAnalytics = async (filters = {}) => {
  return (await api.get('/analytics/students', { params: filters })).data;
};

// 🔹 Get detailed analytics for a single student (with step details)
export const getStudentDetailAnalytics = async (studentId, chartType) => {
  const params = chartType ? { chartType } : {};
  return (await api.get(`/analytics/students/${studentId}`, { params })).data;
};

// 🔹 Get analytics summary for questions
export const getQuestionAnalytics = async (filters = {}, chartType) => {
  const params = chartType ? { ...filters, chartType } : filters;
  return (await api.get('/analytics/questions', { params })).data;
};

// 🔹 Get detailed analytics for a single question
export const getQuestionDetailAnalytics = async (questionId, chartType) => {
  const params = chartType ? { chartType } : {};
  return (await api.get(`/analytics/questions/${questionId}`, { params })).data;
};

// 🔹 Get analytics grouped by class
export const getClassAnalytics = async (filters = {}) => {
  return (await api.get('/analytics/classes', { params: filters })).data;
};

export default api;
