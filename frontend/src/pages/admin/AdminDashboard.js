import React, { useEffect, useState, useContext, useCallback } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './AdminDashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filterText, setFilterText] = useState('');
  const [loadingApproveId, setLoadingApproveId] = useState(null);
  const [error, setError] = useState(null);
  const [batchSelections, setBatchSelections] = useState({});

  // pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  const fetchPendingStudents = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/pending-students');
      setPendingStudents(data);
    } catch (err) {
      console.error('Error fetching pending students:', err);
      setError('Failed to load pending students.');
    }
  }, []);

  const fetchAllStudents = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/pending-students?all=true');
      setAllStudents(data);
    } catch (err) {
      console.error('Error fetching all students:', err);
      setError('Failed to load all students.');
    }
  }, []);

  useEffect(() => {
    fetchPendingStudents();
    fetchAllStudents();
  }, [fetchPendingStudents, fetchAllStudents]);

  const approveStudent = async (id) => {
    setLoadingApproveId(id);
    try {
      const batch = batchSelections[id] || null;
      await api.put(`/admin/approve/${id}`, { batch });
      await fetchPendingStudents();
      await fetchAllStudents();
    } catch (err) {
      console.error('Error approving student:', err);
      setError('Failed to approve student.');
    } finally {
      setLoadingApproveId(null);
    }
  };

  // Filtered list
  const filteredStudents = allStudents.filter((student) => {
    const text = filterText.toLowerCase();
    return (
      student.name.toLowerCase().includes(text) ||
      student.email.toLowerCase().includes(text) ||
      (student.className || '').toLowerCase().includes(text)
    );
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="dashboard-container">
      <h2>Welcome, {user?.name}</h2>
      <h3>Admin Dashboard</h3>

      {error && <p className="error-message">{error}</p>}

      {/* Pending Students */}
      <section className="dashboard-section">
        <h3>Pending Students for Approval</h3>
        {pendingStudents.length === 0 ? (
          <p>No students pending for approval.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Student Password</th>
                  <th>Class</th>
                  <th>Batch</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.confirmpassword}</td>
                    <td>{student.className}</td>
                    <td>
                      <select
                        value={batchSelections[student._id] || ''}
                        onChange={(e) =>
                          setBatchSelections({
                            ...batchSelections,
                            [student._id]: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Batch</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => approveStudent(student._id)}
                        disabled={loadingApproveId === student._id}
                      >
                        {loadingApproveId === student._id ? 'Approving...' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Students */}
      <section className="dashboard-section">
        <h3>All Students</h3>
        <div className="filter-row">
          <label htmlFor="filterText">Search by Name / Email / Class:</label>
          <input
            id="filterText"
            type="text"
            placeholder="Type to search..."
            value={filterText}
            onChange={(e) => {
              setFilterText(e.target.value);
              setCurrentPage(1); // reset to first page when searching
            }}
          />
        </div>

        {currentStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Student Password</th>
                  <th>Class</th>
                  <th>Batch</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.confirmpassword}</td>
                    <td>{student.className}</td>
                    <td>{student.batch || '-'}</td>
                    <td>{student.isApproved ? 'Approved' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageChange(index + 1)}
                className={currentPage === index + 1 ? 'active' : ''}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
