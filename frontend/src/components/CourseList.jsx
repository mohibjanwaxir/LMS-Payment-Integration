import React from 'react';

export default function CourseList({ courses, purchasedIds, onBuy, onWatch }) {
  return (
    <div className="grid">
      {courses.map((course) => {
        const isUnlocked = !course.isPremium || purchasedIds.includes(course._id);
        return (
          <div key={course._id} className="card">
            <div>
              <span className={`badge ${course.isPremium ? 'badge-premium' : 'badge-free'}`}>
                {course.isPremium ? `$${course.price.toFixed(2)} USD` : 'FREE'}
              </span>
              <h3 style={{ marginBottom: '0.5rem' }}>{course.title}</h3>
              <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: '1rem' }}>{course.description}</p>
            </div>
            <div>
              {isUnlocked ? (
                <button className="btn btn-success" style={{ width: '100%' }} onClick={() => onWatch(course)}>
                  Watch Course
                </button>
              ) : (
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onBuy(course)}>
                  Unlock with PayPal
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
