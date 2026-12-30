import React, { useEffect, useState } from 'react';
import api from '../api';

export default function CoursePlayer({ course, onClose }) {
  const [content, setContent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get(`/courses/${course._id}/content`)
      .then((res) => setContent(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Unable to load course content'));
  }, [course._id]);

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: '680px' }}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2 style={{ marginBottom: '0.75rem' }}>{course.title}</h2>
        {error && <div className="error">{error}</div>}
        {content && (
          <div>
            <video src={content.videoUrl} controls style={{ width: '100%', borderRadius: '8px', marginBottom: '1rem' }} />
            <p style={{ color: '#475569' }}>{content.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
