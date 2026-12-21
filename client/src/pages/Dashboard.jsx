import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [allCount, setAllCount] = useState(null);
  const [dueCount, setDueCount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/cards'), api.get('/cards?due=true')])
      .then(([all, due]) => {
        setAllCount(all.data.cards.length);
        setDueCount(due.data.cards.length);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load'));
  }, []);

  return (
    <div className="container">
      <div className="topbar">
        <h1>Recall</h1>
        <div>
          <span className="muted">{user?.name}</span>{' '}
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="stats">
        <div className="stat">
          <div className="stat-num">{dueCount ?? '—'}</div>
          <div className="stat-label">Due today</div>
        </div>
        <div className="stat">
          <div className="stat-num">{allCount ?? '—'}</div>
          <div className="stat-label">Total cards</div>
        </div>
      </div>

      <div className="actions">
        <Link className="btn" to="/review">
          Start Review
        </Link>
        <Link className="btn secondary" to="/cards">
          Manage Cards
        </Link>
      </div>
    </div>
  );
}