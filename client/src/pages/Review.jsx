import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const RATINGS = ['again', 'hard', 'good', 'easy'];

export default function Review() {
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewed, setReviewed] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/cards?due=true');
      setCards(res.data.cards);
      setIndex(0);
      setShowAnswer(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load due cards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const current = cards[index];

  const onRate = async (rating) => {
    if (!current) return;
    setError('');
    try {
      await api.post(`/cards/${current._id}/rate`, { rating });
      setReviewed((n) => n + 1);
      setShowAnswer(false);
      if (index + 1 < cards.length) {
        setIndex(index + 1);
      } else {
        setCards([]);
        setIndex(0);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Rating failed');
    }
  };

  return (
    <div className="container">
      <div className="topbar">
        <h1>Review</h1>
        <Link to="/dashboard">Dashboard</Link>
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : !current ? (
        <div className="empty">
          <h2>Nothing due 🎉</h2>
          <p className="muted">
            Reviewed {reviewed} card{reviewed === 1 ? '' : 's'} this session. Come back tomorrow.
          </p>
          <Link className="btn" to="/cards">
            Manage Cards
          </Link>
        </div>
      ) : (
        <div className="review-box">
          <div className="muted">
            Card {index + 1} of {cards.length} · {current.topic}
          </div>
          <h2>{current.question}</h2>

          {!showAnswer ? (
            <button className="btn" onClick={() => setShowAnswer(true)}>
              Show Answer
            </button>
          ) : (
            <>
              <p className="answer">{current.answer}</p>
              <div className="rating-row">
                {RATINGS.map((r) => (
                  <button key={r} onClick={() => onRate(r)} className={`btn rating-${r}`}>
                    {r}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}