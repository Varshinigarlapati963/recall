import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const TOPICS = ['DSA', 'OS', 'DBMS', 'HR', 'Other'];

export default function Cards() {
  const [cards, setCards] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [topic, setTopic] = useState('DSA');
  const [filterTopic, setFilterTopic] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const url = filterTopic ? `/cards?topic=${filterTopic}` : '/cards';
      const res = await api.get(url);
      setCards(res.data.cards);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterTopic]);

  const onAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/cards', { question, answer, topic });
      setQuestion('');
      setAnswer('');
      await load();
    } catch (err) {
      const msg =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.message ||
        'Failed to add card';
      setError(msg);
    }
  };

  const onDelete = async (id) => {
    try {
      await api.delete(`/cards/${id}`);
      setCards((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="container">
      <div className="topbar">
        <h1>Cards</h1>
        <Link to="/dashboard">Dashboard</Link>
      </div>

      <form onSubmit={onAdd} className="form card-form">
        <input
          placeholder="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
        />
        <input
          placeholder="Answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          required
        />
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button type="submit">Add Card</button>
      </form>

      <div className="filter-row">
        <label>
          Filter:{' '}
          <select
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
          >
            <option value="">All</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : cards.length === 0 ? (
        <p className="muted">No cards yet. Add one above.</p>
      ) : (
        <ul className="card-list">
          {cards.map((c) => (
            <li key={c._id} className="card-item">
              <div>
                <strong>{c.question}</strong>
                <div className="muted">
                  {c.topic} · interval {c.intervalDays}d · reps {c.reps}
                </div>
              </div>
              <button onClick={() => onDelete(c._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}