// src/components/MaterialsList.js
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import './MaterialsList.css';
const MaterialsList = () => {
  const [materials, setMaterials] = useState([]);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await axios.get('http://localhost:5000/materials');
      setMaterials(response.data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  // Group materials by semester
  const groupedBySemester = materials.reduce((acc, material) => {
    const semester = material.semester || 'Unknown';
    if (!acc[semester]) {
      acc[semester] = [];
    }
    acc[semester].push(material);
    return acc;
  }, {});

  return (
    <div className='materials-page'>
    <div className="materials-container">
      <h2>📚 Available Study Materials</h2>
      {Object.entries(groupedBySemester).map(([semester, items]) => (
        <div key={semester} className="semester-section">
          <h3>📘 Semester {semester}</h3>
          <ul>
            {items.map((item) => (
              <li key={item._id}>
                <strong>{item.subject}</strong> ({item.department}) -{' '}
                <a
                  href={`http://localhost:5000/uploads/${item.filename}`}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  📥 Download
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    </div>
  );
};

export default MaterialsList;
