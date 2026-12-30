import React, { useEffect, useState } from 'react';
import api from './api';
import Navbar from './components/Navbar';
import CourseList from './components/CourseList';
import CheckoutModal from './components/CheckoutModal';
import CoursePlayer from './components/CoursePlayer';

export default function App() {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [watchingCourse, setWatchingCourse] = useState(null);

  const [email, setEmail] = useState('student@lms.com');
  const [password, setPassword] = useState('password123');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    api.get('/courses').then((res) => setCourses(res.data)).catch(console.error);
    if (localStorage.getItem('lms_token')) {
      api.get('/auth/me').then((res) => setUser(res.data)).catch(() => localStorage.removeItem('lms_token'));
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('lms_token', data.token);
      setUser(data.user);
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('lms_token');
    setUser(null);
  };

  return (
    <div>
      <Navbar user={user} onLogout={handleLogout} />
      <div className="container">
        {!user ? (
          <div className="login-box">
            <h2 style={{ marginBottom: '1rem' }}>Student Login</h2>
            {authError && <div className="error">{authError}</div>}
            <form onSubmit={handleLogin}>
              <label>Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
              <label>Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
              <button className="btn btn-primary" style={{ width: '100%' }} type="submit">Sign In</button>
            </form>
          </div>
        ) : (
          <>
            <h1>Available Courses</h1>
            <CourseList
              courses={courses}
              purchasedIds={user.purchasedCourses || []}
              onBuy={(c) => setSelectedCourse(c)}
              onWatch={(c) => setWatchingCourse(c)}
            />
          </>
        )}
      </div>

      {selectedCourse && (
        <CheckoutModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onSuccess={(purchasedCourses) => {
            setUser((prev) => ({ ...prev, purchasedCourses }));
            setSelectedCourse(null);
          }}
        />
      )}

      {watchingCourse && (
        <CoursePlayer course={watchingCourse} onClose={() => setWatchingCourse(null)} />
      )}
    </div>
  );
}
