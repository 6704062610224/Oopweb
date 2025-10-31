// src/App.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8000/api';

function App() {
  const [form, setForm] = useState({
    id: null,
    equation: '',
    xl: '0',
    xr: '1',
    error: '0.000001',
    method: 'bisection',
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/problems`);
      setHistory(response.data.data);
    } catch (err) {
      console.error("Error fetching history:", err);
      setError('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };
  
  // ฟังก์ชันนี้ใช้สำหรับ "คำนวณและบันทึก" เท่านั้น
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      // เรียก /api/solve ซึ่งจะคำนวณและบันทึกข้อมูลให้ในขั้นตอนเดียว
      const response = await axios.post(`${API_URL}/solve`, form);
      setResult(response.data);
      // เมื่อสำเร็จ ให้โหลดประวัติใหม่ทันที
      fetchHistory(); 
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาดในการคำนวณ");
    }
  };

  // ฟังก์ชันนี้ใช้สำหรับ "อัปเดต" ข้อมูลเก่าเท่านั้น
  const handleUpdate = async () => {
    if (isEditing) {
      try {
        await axios.put(`${API_URL}/problems/${form.id}`, form);
        resetForm();
        fetchHistory();
      } catch (err) {
         setError(err.response?.data?.error || "เกิดข้อผิดพลาดในการอัปเดต");
      }
    }
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) {
      try {
        await axios.delete(`${API_URL}/problems/${id}`);
        fetchHistory();
      } catch (err) {
        setError(err.response?.data?.error || "เกิดข้อผิดพลาดในการลบ");
      }
    }
  };

  const loadForEdit = (problem) => {
    setIsEditing(true);
    setForm({
      ...form, 
      id: problem.id,
      equation: problem.equation,
      xl: problem.xl.toString(),
      xr: problem.xr.toString(),
      error: problem.error.toString(),
    });
    setResult(null);
    setError('');
    window.scrollTo(0, 0);
  };
  
  const resetForm = () => {
    setIsEditing(false);
    setForm({
      id: null,
      equation: '',
      xl: '0',
      xr: '1',
      error: '0.000001',
      method: 'bisection',
    });
    setResult(null);
    setError('');
  };

  return (
    <div className="container">
      <h1>Root Finding Calculator</h1>

      <div className="form-container">
        <h2>{isEditing ? 'Edit Problem' : 'New Problem'}</h2>
        {/* onSubmit จะเรียก handleSubmit เสมอ */}
        <form onSubmit={handleSubmit}>
          {/* ... input fields ทั้งหมด (เหมือนเดิม) ... */}
          <div className="form-group">
            <label>Equation (in terms of x)</label>
            <input type="text" name="equation" value={form.equation} onChange={handleInputChange} placeholder="e.g., x^3 - x - 2" required/>
          </div>
          <div className="form-group">
            <label>xL</label>
            <input type="number" name="xl" value={form.xl} onChange={handleInputChange} step="any" required/>
          </div>
          <div className="form-group">
            <label>xR</label>
            <input type="number" name="xr" value={form.xr} onChange={handleInputChange} step="any" required/>
          </div>
          <div className="form-group">
            <label>Error Tolerance</label>
            <input type="number" name="error" value={form.error} onChange={handleInputChange} step="any" required/>
          </div>
          <div className="form-group">
            <label>Calculation Method</label>
            <select name="method" value={form.method} onChange={handleInputChange}>
              <option value="bisection">Bisection</option>
              <option value="false_position">False Position</option>
            </select>
          </div>

          <div className="button-group">
            {/* ปุ่มนี้เป็น type="submit" จะเรียก handleSubmit เพื่อสร้างข้อมูลใหม่ */}
            <button type="submit" className="primary">
              {isEditing ? 'Recalculate & Update' : 'Calculate & Save'}
            </button>
            
            {/* ปุ่มนี้จะปรากฏเฉพาะตอน Edit และใช้สำหรับอัปเดตข้อมูลโดยไม่คำนวณใหม่ */}
            {isEditing && (
              <button 
                type="button" 
                onClick={handleUpdate} 
                className="secondary"
              >
                Update in DB
              </button>
            )}

            <button type="button" onClick={resetForm} className="secondary">Clear</button>
          </div>
        </form>
      </div>

      {error && <div className="error-box">Error: {error}</div>}
      
      {result && (
        <div className="result-container">
          <h2>Result</h2>
          <div className="result-box">
            <p><strong>Method:</strong> {result.method}</p>
            <p><strong>Root:</strong> {result.root}</p>
            <p><strong>Iterations:</strong> {result.iterations}</p>
          </div>
        </div>
      )}

      <div className="history-container">
        <h2>Saved Problems (History)</h2>
        <table>
          {/* ... table rendering (เหมือนเดิม) ... */}
          <thead>
            <tr>
              <th>Equation</th>
              <th>xL</th>
              <th>xR</th>
              <th>Error</th>
              <th>Root</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.length > 0 ? (
              history.map((prob) => (
                <tr key={prob.id}>
                  <td>{prob.equation}</td>
                  <td>{prob.xl}</td>
                  <td>{prob.xr}</td>
                  <td>{prob.error}</td>
                  <td>{prob.root ? prob.root.toFixed(7) : 'N/A'}</td>
                  <td>
                    <div className="button-group">
                      <button onClick={() => loadForEdit(prob)}>Edit</button>
                      <button onClick={() => handleDelete(prob.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>No saved problems yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;