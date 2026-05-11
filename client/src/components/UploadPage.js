import axios from 'axios';
import React, { useEffect, useState } from 'react';

import { FiUploadCloud } from "react-icons/fi";
import './UploadPage.css';

// Define and sort branches list
const branchesList = [
  'BIOMEDICAL',
  'CIVIL',
  'CSBS',
  'CSE',
  'ECE',
  'EEE',
  'GEO INFORMATICS',
  'INDUSTRIAL',
  'IT',
  'MANUFACTURING',
  'MATERIAL',
  'MECHANICAL',
  'MINING',
  'PRINTING',
].sort();

function UploadPage({ user }) {
  const [subject, setSubject] = useState('');
  const [branch, setBranch] = useState(branchesList[0] || ''); // Default to first branch
  const [semester, setSemester] = useState('1');
  const [file, setFile] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [message, setMessage] = useState(''); // For upload status messages
  const [title, setTitle] = useState(''); // Add title state

  const handleUpload = async (e) => {
    e.preventDefault(); // Prevent default form submission
    setMessage('');

    if (!file || !subject || !branch || !semester || !title) {
      setMessage('All fields (Title, Subject, Branch, Semester, File) are required!');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('subject', subject);
    formData.append('branch', branch);
    formData.append('semester', semester);
    formData.append('file', file);

    try {
      await axios.post('http://localhost:5000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage('File uploaded successfully!');
      fetchMaterials();
      // Reset form
      setTitle('');
      setSubject('');
      setBranch(branchesList[0] || '');
      setSemester('1');
      setFile(null);
      e.target.reset(); // Reset the form including file input

    } catch (error) {
      setMessage(error.response?.data?.message || 'Upload failed!');
      console.error("Upload error:", error);
    }
  };

  // Fetch materials (if you still need to display them here)
  const fetchMaterials = async () => {
    try {
      const res = await axios.get('http://localhost:5000/materials');
      setMaterials(res.data);
    } catch (error) {
      console.error("Failed to fetch materials:", error);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const groupedMaterials = materials.reduce((acc, mat) => {
    // Group by branch and semester if available
    const key = `${mat.branch || 'Unknown'} - Semester ${mat.semester}`;
    acc[key] = acc[key] || [];
    acc[key].push(mat);
    return acc;
  }, {});

  return (
    <div className="upload-page-container">
      <button
        className="logout-btn"
        onClick={() => {
          if (window.confirm("Are you sure you want to logout?")) {
            localStorage.clear();
            window.location.href = '/';
          }
        }}
      >
        Logout
      </button>
      <div className="upload-form-card">
        <h2>Upload File</h2>
        <form onSubmit={handleUpload}>
          <label className="upload-label" htmlFor="title">Title</label>
          <input className="upload-input" id="title" type="text" placeholder="Material Title" value={title} onChange={(e) => setTitle(e.target.value)} required />

          <label className="upload-label" htmlFor="subject">Subject Name</label>
          <input className="upload-input" id="subject" type="text" placeholder="Subject Name" value={subject} onChange={(e) => setSubject(e.target.value)} required />

          <label className="upload-label" htmlFor="branch">Branch</label>
          <select className="upload-input" id="branch" value={branch} onChange={(e) => setBranch(e.target.value)} required>
            <option value="" disabled>Select Branch</option>
            {branchesList.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <label className="upload-label" htmlFor="semester">Semester</label>
          <select className="upload-input" id="semester" value={semester} onChange={(e) => setSemester(e.target.value)} required>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3</option>
            <option value="4">Semester 4</option>
            <option value="5">Semester 5</option>
            <option value="6">Semester 6</option>
            <option value="7">Semester 7</option>
            <option value="8">Semester 8</option>
          </select>

          {/* Upload Dropzone */}
          <label className="upload-label">File</label>
          <div
            className="upload-dropzone"
            onClick={() => document.getElementById('fileInput').click()}
          >
            <FiUploadCloud className="cloud-icon" />
            <div>Click To Upload</div>
            <input
              id="fileInput"
              type="file"
              style={{ display: 'none' }}
              onChange={e => setFile(e.target.files[0])}
            />
            {file && <div style={{ marginTop: 8, color: '#2196f3' }}>{file.name}</div>}
          </div>

          <button className="upload-btn" type="submit">Upload File</button>
        </form>
      </div>

      <div className="materials-list">
        <div className="material-list-title">Uploaded Documents</div>
        {materials.map((item, idx) => (
          <div className="material-list-item" key={idx}>
            <span className="file-type">
              {item.filename.endsWith('.pdf') ? 'Pdf' : item.filename.endsWith('.docx') ? 'Docx' : 'File'}
            </span>
            <a
              className="file-link"
              href={`http://localhost:5000/uploads/${item.filename}`}
              target="_blank"
              rel="noreferrer"
            >
              {item.filename}
            </a>
            {/* Optional: Remove button */}
            {/* <button className="remove-btn"><FiX /></button> */}
          </div>
        ))}
      </div>
    </div>
  );
}

export default UploadPage;

