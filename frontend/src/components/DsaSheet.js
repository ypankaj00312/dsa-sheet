import React, { useEffect, useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const DsaSheet = ({ token }) => {
  const [topics, setTopics] = useState([]);
  const [completed, setCompleted] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [topicsRes, progressRes] = await Promise.all([
        fetch(`${API_URL}/api/topics`),
        fetch(`${API_URL}/api/progress`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const topicsData = await topicsRes.json();
      const progressData = await progressRes.json();
      setTopics(topicsData);
      setCompleted(new Set(progressData.completedProblems || []));
      setLoading(false);
    };

    loadData();
  }, [token]);

  const persistProgress = async newCompleted => {
    await fetch(`${API_URL}/api/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ completedProblems: Array.from(newCompleted) })
    });
  };

  const toggleProblem = problemId => {
    const updated = new Set(completed);
    if (updated.has(problemId)) {
      updated.delete(problemId);
    } else {
      updated.add(problemId);
    }
    setCompleted(updated);
    persistProgress(updated);
  };

  if (loading) return <p>Loading DSA topics...</p>;

  return (
    <div className="sheet-container">
      <p className="sheet-note">Mark problems complete to save progress automatically.</p>
      {topics.map(topic => (
        <section key={topic._id} className="topic-card">
          <div className="topic-header">
            <div>
              <p className="chapter-label">{topic.chapter}</p>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>
            </div>
          </div>
          <div className="problem-list">
            {topic.problems.map(problem => (
              <div key={problem._id} className="problem-row">
                <label className="problem-title">
                  <input
                    type="checkbox"
                    checked={completed.has(problem._id)}
                    onChange={() => toggleProblem(problem._id)}
                  />
                  <span>{problem.title}</span>
                </label>
                <div className="problem-meta">
                  <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
                  <a href={problem.youtubeLink} target="_blank" rel="noreferrer">YouTube</a>
                  <a href={problem.practiceLink} target="_blank" rel="noreferrer">Practice</a>
                  <a href={problem.articleLink} target="_blank" rel="noreferrer">Article</a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default DsaSheet;
