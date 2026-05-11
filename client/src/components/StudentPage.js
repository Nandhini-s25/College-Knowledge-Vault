import React, { useEffect, useState } from 'react';
import { FiLogOut, FiMoon, FiSearch, FiSun } from 'react-icons/fi';
import './StudentPage.css';

function StudentPage({ user, onLogout }) {
  const [materials, setMaterials] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [newReviews, setNewReviews] = useState({});
  const [reviewRatings, setReviewRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Theme toggle
  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  // Fetch all materials
  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/materials');
      const data = await res.json();
      setMaterials(data);
      setFilteredMaterials(data);
      setBranches([...new Set(data.map(m => m.branch))]);
      setSemesters([...new Set(data.map(m => m.semester))]);
    } catch (err) {
      alert('Failed to fetch materials.');
    }
    setLoading(false);
  };

  // Review submission (uses /rate endpoint)
  const handleReview = async (materialId) => {
    const reviewText = newReviews[materialId];
    const reviewRating = reviewRatings[materialId] || 0;
    if (!reviewText?.trim()) {
      alert('Please enter a review before submitting.');
      return;
    }
    if (!reviewRating) {
      alert('Please select a rating for your review.');
      return;
    }
    try {
      const response = await fetch(`http://localhost:5000/materials/${materialId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: user?.email || 'anonymous',
          rating: reviewRating,
          review: reviewText
        }),
        credentials: 'include',
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error('Failed to submit review: ' + errorText);
      }
      fetchMaterials();
      setNewReviews(prev => ({ ...prev, [materialId]: '' }));
      setReviewRatings(prev => ({ ...prev, [materialId]: 0 }));
    } catch (error) {
      alert('Failed to submit review. ' + error.message);
    }
  };

  // Download handler
  const handleDownload = async (material) => {
    try {
      const response = await fetch(`http://localhost:5000/api/materials/${material._id}/download`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to download material');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = material.title;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setMaterials(prev => prev.map(m => m._id === material._id ? { ...m, downloadCount: (m.downloadCount || 0) + 1 } : m));
    } catch (error) {
      alert('Failed to download material. Please try again.');
    }
  };

  // Filtering
  useEffect(() => {
    let filtered = [...materials];
    if (searchQuery) {
      filtered = filtered.filter(material => {
        const title = material.title ? material.title.toLowerCase() : '';
        const subject = material.subject ? material.subject.toLowerCase() : '';
        return title.includes(searchQuery.toLowerCase()) || subject.includes(searchQuery.toLowerCase());
      });
    }
    if (selectedBranch) {
      filtered = filtered.filter(material => material.branch === selectedBranch);
    }
    if (selectedSemester) {
      filtered = filtered.filter(material => {
        const semVal = material.semester ? material.semester.toString().toLowerCase() : '';
        return semVal === selectedSemester.toLowerCase() ||
               semVal === selectedSemester.replace('semester ', '').toLowerCase();
      });
    }
    setFilteredMaterials(filtered);
  }, [searchQuery, selectedBranch, selectedSemester, materials]);

  useEffect(() => {
    fetchMaterials();
    // eslint-disable-next-line
  }, []);

  return (
    <>
      <div className="sticky-header">
        <svg
          className="banner-img"
          width="60"
          height="60"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ marginRight: '1.5rem' }}
        >
          <rect x="8" y="12" width="48" height="40" rx="6" fill="#4F8A8B"/>
          <rect x="14" y="18" width="36" height="28" rx="3" fill="#fff"/>
          <rect x="20" y="24" width="24" height="4" rx="2" fill="#4F8A8B"/>
          <rect x="20" y="32" width="16" height="4" rx="2" fill="#4F8A8B"/>
        </svg>
        <div className="banner-text">
          Welcome Student! Access Your Study Materials
        </div>
      </div>
      <div className="main-content">
        <div className="container student-main-bg">
          <div className="top-bar">
            <button className="theme-toggle-btn" onClick={() => setDarkMode(dm => !dm)}>
              {darkMode ? <FiSun /> : <FiMoon />}
            </button>
            {onLogout && (
              <button className="logout-btn" onClick={onLogout}>
                <FiLogOut style={{ marginRight: 6, fontSize: '1.2em' }} />
                Logout
              </button>
            )}
          </div>
          <h1>Study Materials</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 filter-bar">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">All Branches</option>
              {branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">All Semesters</option>
              {semesters.map(sem => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
          {loading ? (
            <div className="loading-spinner">Loading materials...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMaterials.map(material => (
                <div key={material._id} className="bg-white rounded-lg shadow-md p-6 material-card">
                  <h2 className="text-xl font-semibold mb-2">{material.title}</h2>
                  <p className="text-gray-600 mb-2">{material.subject}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    {material.branch} - Semester {material.semester}
                  </p>
                  {/* Star rating display (average from ratings) */}
                  <div className="flex items-center mb-4 star-rating-row">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span
                          key={star}
                          className={
                            material.ratings && material.ratings.length > 0 &&
                            star <= Math.round(material.ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / material.ratings.length)
                              ? 'text-yellow-400'
                              : 'text-gray-400'
                          }
                          style={{ fontSize: '1.5rem' }}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-500">
                      {material.ratings && material.ratings.length > 0
                        ? `Avg: ${(material.ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / material.ratings.length).toFixed(1)} (${material.ratings.length} ratings)`
                        : 'No ratings yet'}
                    </span>
                  </div>
                  <div className="mb-4">
                    <button
                      onClick={() => handleDownload(material)}
                      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                    >
                      Download ({material.downloadCount || 0})
                    </button>
                  </div>
                  {/* Review form */}
                  <div className="mb-4 review-section">
                    <div className="flex mb-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRatings(prev => ({ ...prev, [material._id]: star }))}
                          className={star <= (reviewRatings[material._id] || 0) ? 'text-yellow-400' : 'text-gray-400'}
                          style={{ background: 'transparent', border: 'none', outline: 'none' }}
                          title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={newReviews[material._id] || ''}
                      onChange={(e) => setNewReviews(prev => ({ ...prev, [material._id]: e.target.value }))}
                      placeholder="Write a review..."
                      className="w-full p-2 border rounded mb-2"
                      rows="3"
                    />
                    <button
                      onClick={() => handleReview(material._id)}
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                      Submit Review
                    </button>
                  </div>
                  {/* Reviews display */}
                  <div className="max-h-40 overflow-y-auto">
                    <h3 className="font-semibold mb-2">Reviews</h3>
                    {(material.ratings || []).map((review, index) => (
                      <div key={review._id || index} className="mb-2 p-2 bg-gray-50 rounded">
                        <div className="flex items-center mb-1">
                          <span className="font-semibold mr-2">{review.userEmail || 'Anonymous'}</span>
                          <span className="text-yellow-400 ml-1">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                        </div>
                        <p className="text-sm">{review.review}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default StudentPage;
