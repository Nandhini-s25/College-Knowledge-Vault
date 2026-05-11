// src/components/UploadForm.js
import axios from 'axios';
import React, { useState } from 'react';

const UploadForm = ({ onUploadSuccess }) => {
  const [formData, setFormData] = useState({
    subject: '',
    department: '',
    semester: '',
    file: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const uploadData = new FormData();
    uploadData.append('subject', formData.subject);
    uploadData.append('department', formData.department);
    uploadData.append('semester', formData.semester);
    uploadData.append('file', formData.file);

    try {
      await axios.post('http://localhost:5000/upload', uploadData);
      alert('File uploaded successfully!');
      onUploadSuccess(); // Refresh materials
    } catch (error) {
      console.error('Upload Error:', error);
      alert('Upload failed!');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="upload-form">
      <input type="text" name="subject" placeholder="Subject Name" onChange={handleChange} required />
      <input type="text" name="department" placeholder="Department" onChange={handleChange} required />
      <input type="text" name="semester" placeholder="Semester" onChange={handleChange} required />
      <input type="file" name="file" onChange={handleChange} required />
      <button type="submit">Upload File</button>
    </form>
  );
};

export default UploadForm;
