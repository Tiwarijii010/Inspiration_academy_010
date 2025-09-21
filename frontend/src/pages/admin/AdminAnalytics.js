// import React, { useEffect, useState, useMemo } from "react";
// import {
//   getAllStudentsAnalytics,
//   getStudentDetailAnalytics,
//   getQuestionAnalytics,
//   getQuestionDetailAnalytics,
// } from "../../api/api";
// import "./AdminAnalytics.css";

// const number = (n) => (typeof n === "number" ? n : 0);

// // Bar component styled with CSS classes
// const Bar = ({ label, value, max }) => {
//   const pct = max > 0 ? Math.round((value / max) * 100) : 0;
//   return (
//     <div className="bar-wrapper">
//       <div className="bar-labels">
//         <span>{label}</span>
//         <span>{value}</span>
//       </div>
//       <div className="bar-track">
//         <div className="bar-fill" style={{ width: `${pct}%` }} />
//       </div>
//     </div>
//   );
// };

// const AdminAnalytics = () => {
//   const [students, setStudents] = useState([]);
//   const [questionAnalytics, setQuestionAnalytics] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [studentDetails, setStudentDetails] = useState([]);
//   const [selectedQuestion, setSelectedQuestion] = useState(null);
//   const [questionDetails, setQuestionDetails] = useState(null);
//   const [loadingSummary, setLoadingSummary] = useState(false);
//   const [loadingStudent, setLoadingStudent] = useState(false);
//   const [loadingQuestion, setLoadingQuestion] = useState(false);
//   const [error, setError] = useState(null);
//   const [filters, setFilters] = useState({ studentClass: "", batch: "", subject: "" });

//   const fetchSummaries = async () => {
//     try {
//       setError(null);
//       setLoadingSummary(true);
//       const [stuRes, qRes] = await Promise.all([
//         getAllStudentsAnalytics({
//           studentClass: filters.studentClass || undefined,
//           batch: filters.batch || undefined,
//         }),
//         getQuestionAnalytics({
//           studentClass: filters.studentClass || undefined,
//           batch: filters.batch || undefined,
//           subject: filters.subject || undefined,
//         }),
//       ]);
//       setStudents(Array.isArray(stuRes?.data) ? stuRes.data : []);
//       setQuestionAnalytics(Array.isArray(qRes?.data) ? qRes.data : []);
//     } catch (e) {
//       console.error(e);
//       setError("Failed to fetch analytics summaries.");
//       setStudents([]);
//       setQuestionAnalytics([]);
//     } finally {
//       setLoadingSummary(false);
//     }
//   };

//   const fetchStudentDetails = async (studentId, studentRow) => {
//     try {
//       setLoadingStudent(true);
//       setError(null);
//       setSelectedStudent(studentRow);
//       const res = await getStudentDetailAnalytics(studentId);
//       setStudentDetails(Array.isArray(res?.data) ? res.data : []);
//     } catch (e) {
//       console.error(e);
//       setError("Failed to fetch student details.");
//       setStudentDetails([]);
//     } finally {
//       setLoadingStudent(false);
//     }
//   };

//   const fetchQuestionDetails = async (questionId, questionRow) => {
//     try {
//       setLoadingQuestion(true);
//       setError(null);
//       setSelectedQuestion(questionRow);
//       const res = await getQuestionDetailAnalytics(questionId);
//       setQuestionDetails(res?.data || null);
//     } catch (e) {
//       console.error(e);
//       setError("Failed to fetch question details.");
//       setQuestionDetails(null);
//     } finally {
//       setLoadingQuestion(false);
//     }
//   };

//   useEffect(() => {
//     fetchSummaries();
//   }, []);

//   const renderQuestionTitle = (q) => {
//     const parts = [
//       q.questionTitle || q.questionText || q.questionContent || q?.title || q?._id,
//       q?.subject?.name || "",
//       q?.chapter?.name || "",
//       q?.topic?.name || "",
//     ].filter(Boolean);
//     return parts.join(" | ");
//   };

//   const attemptsMax = useMemo(() => {
//     const a = number(questionDetails?.attemptsVsCompleted?.[0]?.value);
//     const c = number(questionDetails?.attemptsVsCompleted?.[1]?.value);
//     return Math.max(a, c);
//   }, [questionDetails]);

//   const revDoubtMax = useMemo(() => {
//     const r = number(questionDetails?.reviewVsDoubt?.[0]?.count);
//     const d = number(questionDetails?.reviewVsDoubt?.[1]?.count);
//     return Math.max(r, d);
//   }, [questionDetails]);

//   return (
//     <div className="admin-analytics">
//       <h1>Admin Analytics</h1>

//       {/* Filters */}
//       <div className="filters">
//         <label>
//           Class:
//           <input
//             type="text"
//             placeholder="e.g. 10th"
//             value={filters.studentClass}
//             onChange={(e) => setFilters(f => ({ ...f, studentClass: e.target.value }))}
//           />
//         </label>
//         <label>
//           Batch:
//           <input
//             type="text"
//             placeholder="e.g. A"
//             value={filters.batch}
//             onChange={(e) => setFilters(f => ({ ...f, batch: e.target.value }))}
//           />
//         </label>
//         <label>
//           Subject (optional):
//           <input
//             type="text"
//             placeholder="Subject ID or name"
//             value={filters.subject}
//             onChange={(e) => setFilters(f => ({ ...f, subject: e.target.value }))}
//           />
//         </label>
//         <button onClick={fetchSummaries}>Apply Filters</button>
//       </div>

//       {error && <div className="error">{error}</div>}
//       {loadingSummary && <p>Loading summaries…</p>}

//       {/* --- STUDENT ANALYTICS SECTION --- */}
//       <div className="section">
//         <h2>Student Analytics</h2>
//         <table>
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Email</th>
//               <th>Class</th>
//               <th>Batch</th>
//               <th>Total Attempted</th>
//               <th>Total Completed</th>
//               <th>Marked for Review</th>
//               <th>Doubts</th>
//             </tr>
//           </thead>
//           <tbody>
//             {students.length ? (
//               students.map(stu => (
//                 <tr key={stu._id} onClick={() => fetchStudentDetails(stu._id, stu)}>
//                   <td>{stu.name || "N/A"}</td>
//                   <td>{stu.email || "N/A"}</td>
//                   <td>{stu.studentClass || "N/A"}</td>
//                   <td>{stu.batch ?? "N/A"}</td>
//                   <td>{number(stu.totalQuestionsAttempted)}</td>
//                   <td>{number(stu.totalCompleted)}</td>
//                   <td>{number(stu.totalMarkedForReview)}</td>
//                   <td>{number(stu.totalDoubtSteps)}</td>
//                 </tr>
//               ))
//             ) : <tr><td colSpan="8">No student data available</td></tr>}
//           </tbody>
//         </table>

//         {selectedStudent && (
//           <div className="details">
//             <h3>Details for {selectedStudent.name} {loadingStudent && "(loading…)"}</h3>
//             <p>Email: {selectedStudent.email || "N/A"}</p>
//             <p>Class: {selectedStudent.studentClass || "N/A"}</p>
//             <p>Batch: {selectedStudent.batch ?? "N/A"}</p>

//             <h4>Questions Attempted</h4>
//             <table>
//               <thead>
//                 <tr>
//                   <th>Question</th>
//                   <th>Completed</th>
//                   <th>Steps Marked for Review</th>
//                   <th>Steps with Doubts</th>
//                   <th>Per-Step Time (s)</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {studentDetails.length ? studentDetails.map((q, idx) => {
//                   const reviewSteps = (q.steps || []).filter(s => s.markedForReview).map(s => s.stepNumber);
//                   const doubtSteps = (q.steps || []).filter(s => s.doubtStep).map(s => s.stepNumber);
//                   const times = (q.steps || []).map(s => `${s.stepNumber}:${number(s.timeSpent ?? s.timeTaken ?? 0)}`).join(", ");
//                   return (
//                     <tr key={idx}>
//                       <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
//                       <td>{q.isCompleted ? "Yes" : "No"}</td>
//                       <td>{reviewSteps.length ? reviewSteps.join(", ") : "-"}</td>
//                       <td>{doubtSteps.length ? doubtSteps.join(", ") : "-"}</td>
//                       <td>{times || "-"}</td>
//                     </tr>
//                   )
//                 }) : <tr><td colSpan="5">No question data available</td></tr>}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {/* --- QUESTION ANALYTICS SECTION --- */}
//       <div className="section">
//         <h2>Question Analytics</h2>
//         <table>
//           <thead>
//             <tr>
//               <th>Question</th>
//               <th>Subject / Chapter / Topic</th>
//               <th>Total Attempts</th>
//               <th>Total Completed</th>
//             </tr>
//           </thead>
//           <tbody>
//             {questionAnalytics.length ? questionAnalytics.map(q => (
//               <tr key={q._id} onClick={() => fetchQuestionDetails(q._id, q)}>
//                 <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
//                 <td>{[q?.subject?.name, q?.chapter?.name, q?.topic?.name].filter(Boolean).join(" / ") || "-"}</td>
//                 <td>{number(q.totalAttempts)}</td>
//                 <td>{number(q.totalCompleted)}</td>
//               </tr>
//             )) : <tr><td colSpan="4">No question analytics available</td></tr>}
//           </tbody>
//         </table>

//         {selectedQuestion && (
//           <div className="details">
//             <h3>
//               Details for Question: <span dangerouslySetInnerHTML={{ __html: renderQuestionTitle(selectedQuestion) }} />
//               {loadingQuestion && " (loading…)"}
//             </h3>

//             <div className="charts">
//               <div className="chart">
//                 <h4>Attempts vs Completed</h4>
//                 {Array.isArray(questionDetails?.attemptsVsCompleted) ? 
//                   questionDetails.attemptsVsCompleted.map(row => (
//                     <Bar key={row.label} label={row.label} value={number(row.value)} max={attemptsMax} />
//                   )) : <p>No data.</p>
//                 }
//               </div>

//               <div className="chart">
//                 <h4>Review vs Doubt (steps)</h4>
//                 {Array.isArray(questionDetails?.reviewVsDoubt) ?
//                   questionDetails.reviewVsDoubt.map(row => (
//                     <Bar key={row.stepType} label={row.stepType} value={number(row.count)} max={revDoubtMax} />
//                   )) : <p>No data.</p>
//                 }
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AdminAnalytics;

// import React, { useEffect, useState, useMemo } from "react";
// import {
//   getAllStudentsAnalytics,
//   getStudentDetailAnalytics,
//   getQuestionAnalytics,
//   getQuestionDetailAnalytics,
// } from "../../api/api";
// import "./AdminAnalytics.css";

// const number = (n) => (typeof n === "number" ? n : 0);

// // Simple Bar component for visual charts
// const Bar = ({ label, value, max }) => {
//   const pct = max > 0 ? Math.round((value / max) * 100) : 0;
//   return (
//     <div className="bar-wrapper">
//       <div className="bar-labels">
//         <span>{label}</span>
//         <span>{value}</span>
//       </div>
//       <div className="bar-track">
//         <div className="bar-fill" style={{ width: `${pct}%` }} />
//       </div>
//     </div>
//   );
// };

// const AdminAnalytics = () => {
//   const [students, setStudents] = useState([]);
//   const [studentDetails, setStudentDetails] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);

//   const [questions, setQuestions] = useState([]);
//   const [questionDetails, setQuestionDetails] = useState(null);
//   const [selectedQuestion, setSelectedQuestion] = useState(null);

//   const [loading, setLoading] = useState(false);
//   const [loadingStudent, setLoadingStudent] = useState(false);
//   const [loadingQuestion, setLoadingQuestion] = useState(false);
//   const [error, setError] = useState(null);

//   const [filters, setFilters] = useState({ studentClass: "", batch: "", subject: "" });

//   // Fetch students and questions
//   const fetchSummaries = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const [stuRes, qRes] = await Promise.all([
//         getAllStudentsAnalytics({
//           studentClass: filters.studentClass || undefined,
//           batch: filters.batch || undefined,
//         }),
//         getQuestionAnalytics({
//           studentClass: filters.studentClass || undefined,
//           batch: filters.batch || undefined,
//           subject: filters.subject || undefined,
//         }),
//       ]);
//       setStudents(Array.isArray(stuRes?.data) ? stuRes.data : []);
//       setQuestions(Array.isArray(qRes?.data) ? qRes.data : []);
//     } catch (e) {
//       console.error(e);
//       setError("Failed to fetch summaries.");
//       setStudents([]);
//       setQuestions([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Fetch individual student drill-down
//   const fetchStudentDetails = async (studentId, studentRow) => {
//     try {
//       setLoadingStudent(true);
//       setSelectedStudent(studentRow);
//       const res = await getStudentDetailAnalytics(studentId);
//       setStudentDetails(Array.isArray(res?.data) ? res.data : []);
//     } catch (e) {
//       console.error(e);
//       setStudentDetails([]);
//     } finally {
//       setLoadingStudent(false);
//     }
//   };

//   // Fetch individual question drill-down
//   const fetchQuestionDetails = async (questionId, questionRow) => {
//     try {
//       setLoadingQuestion(true);
//       setSelectedQuestion(questionRow);
//       const res = await getQuestionDetailAnalytics(questionId);
//       setQuestionDetails(res?.data || null);
//     } catch (e) {
//       console.error(e);
//       setQuestionDetails(null);
//     } finally {
//       setLoadingQuestion(false);
//     }
//   };

//   useEffect(() => {
//     fetchSummaries();
//   }, []);

//   const renderQuestionTitle = (q) => {
//     const parts = [
//       q.questionTitle || q.questionText || q.questionContent || q?._id,
//       q?.subject?.name || "",
//       q?.chapter?.name || "",
//       q?.topic?.name || "",
//     ].filter(Boolean);
//     return parts.join(" | ");
//   };

//   // Compute max for bar charts
//   const attemptsMax = useMemo(() => {
//     const a = number(questionDetails?.attemptsVsCompleted?.[0]?.value);
//     const c = number(questionDetails?.attemptsVsCompleted?.[1]?.value);
//     return Math.max(a, c);
//   }, [questionDetails]);

//   const revDoubtMax = useMemo(() => {
//     const r = number(questionDetails?.reviewVsDoubt?.[0]?.count);
//     const d = number(questionDetails?.reviewVsDoubt?.[1]?.count);
//     return Math.max(r, d);
//   }, [questionDetails]);

//   return (
//     <div className="admin-analytics">
//       <h1>Admin Analytics</h1>

//       {/* Filters */}
//       <div className="filters">
//         <label>
//           Class:
//           <input
//             type="text"
//             placeholder="e.g. 10th"
//             value={filters.studentClass}
//             onChange={(e) => setFilters(f => ({ ...f, studentClass: e.target.value }))}
//           />
//         </label>
//         <label>
//           Batch:
//           <input
//             type="text"
//             placeholder="e.g. A"
//             value={filters.batch}
//             onChange={(e) => setFilters(f => ({ ...f, batch: e.target.value }))}
//           />
//         </label>
//         <label>
//           Subject (optional):
//           <input
//             type="text"
//             placeholder="Subject ID or name"
//             value={filters.subject}
//             onChange={(e) => setFilters(f => ({ ...f, subject: e.target.value }))}
//           />
//         </label>
//         <button onClick={fetchSummaries}>Apply Filters</button>
//       </div>

//       {error && <div className="error">{error}</div>}
//       {loading && <p>Loading summaries…</p>}

//       {/* --- STUDENT ANALYTICS --- */}
//       <div className="section">
//         <h2>Student Analytics</h2>
//         <table>
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Email</th>
//               <th>Class</th>
//               <th>Batch</th>
//               <th>Questions Attempted</th>
//               <th>Questions Completed</th>
//               <th>Questions with Doubts</th>
//               <th>Avg Time per Question (s)</th>
//             </tr>
//           </thead>
//           <tbody>
//             {students.length ? students.map(stu => (
//               <tr key={stu._id} onClick={() => fetchStudentDetails(stu._id, stu)}>
//                 <td>{stu.name || "N/A"}</td>
//                 <td>{stu.email || "N/A"}</td>
//                 <td>{stu.studentClass || "N/A"}</td>
//                 <td>{stu.batch ?? "N/A"}</td>
//                 <td>{number(stu.totalQuestionsAttempted)}</td>
//                 <td>{number(stu.totalCompleted)}</td>
//                 <td>{number(stu.questionsWithDoubts)}</td>
//                 <td>{number(stu.avgTimePerQuestion)}</td>
//               </tr>
//             )) : <tr><td colSpan="8">No data</td></tr>}
//           </tbody>
//         </table>

//         {selectedStudent && (
//           <div className="details">
//             <h3>Details for {selectedStudent.name} {loadingStudent && "(loading…)"}</h3>
//             <table>
//               <thead>
//                 <tr>
//                   <th>Question</th>
//                   <th>Completed</th>
//                   <th>Steps Marked for Review</th>
//                   <th>Steps with Doubts</th>
//                   <th>Total Time (s)</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {studentDetails.length ? studentDetails.map((q, idx) => {
//                   const reviewSteps = (q.steps || []).filter(s => s.markedForReview).map(s => s.stepNumber);
//                   const doubtSteps = (q.steps || []).filter(s => s.doubtStep).map(s => s.stepNumber);
//                   const totalTime = (q.steps || []).reduce((sum, s) => sum + number(s.timeSpent ?? s.timeTaken ?? 0), 0);
//                   return (
//                     <tr key={idx}>
//                       <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
//                       <td>{q.isCompleted ? "Yes" : "No"}</td>
//                       <td>{reviewSteps.length ? reviewSteps.join(", ") : "-"}</td>
//                       <td>{doubtSteps.length ? doubtSteps.join(", ") : "-"}</td>
//                       <td>{totalTime}</td>
//                     </tr>
//                   )
//                 }) : <tr><td colSpan="5">No data</td></tr>}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {/* --- QUESTION ANALYTICS --- */}
//       <div className="section">
//         <h2>Question Analytics</h2>
//         <table>
//           <thead>
//             <tr>
//               <th>Question</th>
//               <th>Subject / Chapter / Topic</th>
//               <th>Students Attempted</th>
//               <th>Students Completed</th>
//               <th>Students with Doubts</th>
//               <th>Avg Time per Student (s)</th>
//             </tr>
//           </thead>
//           <tbody>
//             {questions.length ? questions.map(q => (
//               <tr key={q._id} onClick={() => fetchQuestionDetails(q._id, q)}>
//                 <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
//                 <td>{[q?.subject?.name, q?.chapter?.name, q?.topic?.name].filter(Boolean).join(" / ") || "-"}</td>
//                 <td>{number(q.studentsAttempted)}</td>
//                 <td>{number(q.studentsCompleted)}</td>
//                 <td>{number(q.studentsWithDoubts)}</td>
//                 <td>{number(q.avgTimePerStudent)}</td>
//               </tr>
//             )) : <tr><td colSpan="6">No data</td></tr>}
//           </tbody>
//         </table>

//         {selectedQuestion && (
//           <div className="details">
//             <h3>Details for Question: <span dangerouslySetInnerHTML={{ __html: renderQuestionTitle(selectedQuestion) }} /> {loadingQuestion && "(loading…)"}</h3>
//             <div className="charts">
//               <div className="chart">
//                 <h4>Attempts vs Completed</h4>
//                 {Array.isArray(questionDetails?.attemptsVsCompleted) ? 
//                   questionDetails.attemptsVsCompleted.map(row => (
//                     <Bar key={row.label} label={row.label} value={number(row.value)} max={attemptsMax} />
//                   )) : <p>No data</p>
//                 }
//               </div>
//               <div className="chart">
//                 <h4>Review vs Doubt (steps)</h4>
//                 {Array.isArray(questionDetails?.reviewVsDoubt) ?
//                   questionDetails.reviewVsDoubt.map(row => (
//                     <Bar key={row.stepType} label={row.stepType} value={number(row.count)} max={revDoubtMax} />
//                   )) : <p>No data</p>
//                 }
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AdminAnalytics;

import React, { useEffect, useState } from "react";
import {
  getAllStudentsAnalytics,
  getStudentDetailAnalytics,
  getQuestionAnalytics,
  getQuestionDetailAnalytics,
} from "../../api/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./AdminAnalytics.css";

const number = (n) => (typeof n === "number" ? n : 0);

const AdminAnalytics = () => {
  const [students, setStudents] = useState([]);
  const [studentDetails, setStudentDetails] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [questionDetails, setQuestionDetails] = useState(null);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({ studentClass: "", batch: "", subject: "" });

  // pagination states
  const [studentPage, setStudentPage] = useState(1);
  const [questionPage, setQuestionPage] = useState(1);
  const itemsPerPage = 30;

  const fetchSummaries = async () => {
    try {
      setLoading(true);
      setError(null);
      const [stuRes, qRes] = await Promise.all([
        getAllStudentsAnalytics({
          studentClass: filters.studentClass || undefined,
          batch: filters.batch || undefined,
        }),
        getQuestionAnalytics({
          studentClass: filters.studentClass || undefined,
          batch: filters.batch || undefined,
          subject: filters.subject || undefined,
        }),
      ]);
      setStudents(Array.isArray(stuRes?.data) ? stuRes.data : []);
      setQuestions(Array.isArray(qRes?.data) ? qRes.data : []);
      setStudentPage(1); // reset pagination
      setQuestionPage(1);
    } catch (e) {
      console.error(e);
      setError("Failed to fetch summaries.");
      setStudents([]);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentDetails = async (studentId, studentRow) => {
    try {
      setLoadingStudent(true);
      setSelectedStudent(studentRow);
      const res = await getStudentDetailAnalytics(studentId);
      setStudentDetails(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      console.error(e);
      setStudentDetails([]);
    } finally {
      setLoadingStudent(false);
    }
  };

  const fetchQuestionDetails = async (questionId, questionRow) => {
    try {
      setLoadingQuestion(true);
      setSelectedQuestion(questionRow);
      const res = await getQuestionDetailAnalytics(questionId);
      setQuestionDetails(res?.data || null);
    } catch (e) {
      console.error(e);
      setQuestionDetails(null);
    } finally {
      setLoadingQuestion(false);
    }
  };

  useEffect(() => {
    fetchSummaries();
  }, []);

  const renderQuestionTitle = (q) => {
    const parts = [
      q.questionTitle || q.questionText || q.questionContent || q?._id,
      q?.subject?.name || "",
      q?.chapter?.name || "",
      q?.topic?.name || "",
    ].filter(Boolean);
    return parts.join(" | ");
  };

  // pagination helpers
  const paginate = (data, page) => {
    const startIndex = (page - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  const studentPages = Math.ceil(students.length / itemsPerPage);
  const questionPages = Math.ceil(questions.length / itemsPerPage);

  return (
    <div className="admin-analytics">
      <h1>Admin Analytics</h1>

      {/* Filters */}
      <div className="filters">
        <label>
          Class:
          <input
            type="text"
            placeholder="e.g. 10th"
            value={filters.studentClass}
            onChange={(e) => setFilters(f => ({ ...f, studentClass: e.target.value }))}
          />
        </label>
        <label>
          Batch:
          <input
            type="text"
            placeholder="e.g. A"
            value={filters.batch}
            onChange={(e) => setFilters(f => ({ ...f, batch: e.target.value }))}
          />
        </label>
        <label>
          Subject (optional):
          <input
            type="text"
            placeholder="Subject ID or name"
            value={filters.subject}
            onChange={(e) => setFilters(f => ({ ...f, subject: e.target.value }))}
          />
        </label>
        <button onClick={fetchSummaries}>Apply Filters</button>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p>Loading summaries…</p>}

      {/* --- STUDENT ANALYTICS --- */}
      <div className="section">
        <h2>Student Analytics</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Class</th>
              <th>Batch</th>
              <th>Questions Attempted</th>
              <th>Questions Completed</th>
              <th>Questions with Doubts</th>
              <th>Avg Time per Question (s)</th>
            </tr>
          </thead>
          <tbody>
            {students.length ? paginate(students, studentPage).map(stu => (
              <tr key={stu._id} onClick={() => fetchStudentDetails(stu._id, stu)}>
                <td>{stu.name || "N/A"}</td>
                <td>{stu.email || "N/A"}</td>
                <td>{stu.studentClass || "N/A"}</td>
                <td>{stu.batch ?? "N/A"}</td>
                <td>{number(stu.totalQuestionsAttempted)}</td>
                <td>{number(stu.totalCompleted)}</td>
                <td>{number(stu.questionsWithDoubts)}</td>
                <td>{number(stu.avgTimePerQuestion)}</td>
              </tr>
            )) : <tr><td colSpan="8">No data</td></tr>}
          </tbody>
        </table>

        {/* student pagination controls */}
        {studentPages > 1 && (
          <div className="pagination">
            <button disabled={studentPage === 1} onClick={() => setStudentPage(p => p - 1)}>Prev</button>
            {Array.from({ length: studentPages }, (_, i) => (
              <button
                key={i}
                className={studentPage === i + 1 ? "active" : ""}
                onClick={() => setStudentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button disabled={studentPage === studentPages} onClick={() => setStudentPage(p => p + 1)}>Next</button>
          </div>
        )}

        {selectedStudent && (
          <div className="details">
            <h3>Details for {selectedStudent.name} {loadingStudent && "(loading…)"}</h3>
            <table>
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Completed</th>
                  <th>Steps Marked for Review</th>
                  <th>Steps with Doubts</th>
                  <th>Total Time (s)</th>
                </tr>
              </thead>
              <tbody>
                {studentDetails.length ? studentDetails.map((q, idx) => {
                  const reviewSteps = (q.steps || []).filter(s => s.markedForReview).map(s => s.stepNumber);
                  const doubtSteps = (q.steps || []).filter(s => s.doubtStep).map(s => s.stepNumber);
                  const totalTime = (q.steps || []).reduce((sum, s) => sum + number(s.timeSpent ?? s.timeTaken ?? 0), 0);
                  return (
                    <tr key={idx}>
                      <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
                      <td>{q.isCompleted ? "Yes" : "No"}</td>
                      <td>{reviewSteps.length ? reviewSteps.join(", ") : "-"}</td>
                      <td>{doubtSteps.length ? doubtSteps.join(", ") : "-"}</td>
                      <td>{totalTime}</td>
                    </tr>
                  )
                }) : <tr><td colSpan="5">No data</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- QUESTION ANALYTICS --- */}
      <div className="section">
        <h2>Question Analytics</h2>
        <table>
          <thead>
            <tr>
              <th>Question</th>
              <th>Subject / Chapter / Topic</th>
              <th>Students Attempted</th>
              <th>Students Completed</th>
              <th>Students with Doubts</th>
              <th>Avg Time per Student (s)</th>
              <th>Max Doubt Step</th>
            </tr>
          </thead>
          <tbody>
            {questions.length ? paginate(questions, questionPage).map(q => (
              <tr key={q._id} onClick={() => fetchQuestionDetails(q._id, q)}>
                <td dangerouslySetInnerHTML={{ __html: q.questionTitle || renderQuestionTitle(q) }} />
                <td>{[q?.subject?.name, q?.chapter?.name, q?.topic?.name].filter(Boolean).join(" / ") || "-"}</td>
                <td>{number(q.studentsAttempted)}</td>
                <td>{number(q.studentsCompleted)}</td>
                <td>{number(q.studentsWithDoubts)}</td>
                <td>{number(q.avgTimePerStudent)}</td>
                <td>{q.maxDoubtStep ?? "-"}</td>
              </tr>
            )) : <tr><td colSpan="7">No data</td></tr>}
          </tbody>
        </table>

        {/* question pagination controls */}
        {questionPages > 1 && (
          <div className="pagination">
            <button disabled={questionPage === 1} onClick={() => setQuestionPage(p => p - 1)}>Prev</button>
            {Array.from({ length: questionPages }, (_, i) => (
              <button
                key={i}
                className={questionPage === i + 1 ? "active" : ""}
                onClick={() => setQuestionPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button disabled={questionPage === questionPages} onClick={() => setQuestionPage(p => p + 1)}>Next</button>
          </div>
        )}

        {selectedQuestion && questionDetails && (
          <div className="details">
            <h3>
              Details for Question: <span dangerouslySetInnerHTML={{ __html: renderQuestionTitle(selectedQuestion) }} /> {loadingQuestion && "(loading…)"}
            </h3>

            <div className="charts">
              <div className="chart">
                <h4>Attempts vs Completed</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={questionDetails.attemptsVsCompleted}
                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                  >
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart">
                <h4>Review vs Doubt (steps)</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={questionDetails.reviewVsDoubt.map(d => ({ label: d.stepType, value: d.count }))}
                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                  >
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
