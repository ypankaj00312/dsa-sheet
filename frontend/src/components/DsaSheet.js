import React, { useEffect, useMemo, useRef, useState } from 'react';

const API_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');

const parseHashRoute = () => {
  const hash = window.location.hash || '#/';
  const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
  const path = normalized.startsWith('/') ? normalized : `/${normalized}`;
  const segments = path.split('/').filter(Boolean);
  if (segments[0] === 'problem' && segments[1] && segments[2]) {
    return { type: 'problem', topicId: segments[1], problemId: segments[2] };
  }
  return { type: 'sheet' };
};

const DsaSheet = ({ token }) => {
  const [topics, setTopics] = useState([]);
  const [completed, setCompleted] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [expandedTopicIds, setExpandedTopicIds] = useState(() => new Set());
  const [resumeTopicId, setResumeTopicId] = useState(null);
  const [selected, setSelected] = useState(null); // { topicId, problemId }
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [route, setRoute] = useState(() => parseHashRoute());
  const topicRefs = useRef({});
  const latestProgressUpdatedAt = useRef(0);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route.type === 'problem') {
      setSelected({ topicId: route.topicId, problemId: route.problemId });
    } else {
      setSelected(null);
    }
  }, [route]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [topicsRes, progressRes] = await Promise.all([
          fetch(`${API_URL}/api/topics`),
          fetch(`${API_URL}/api/progress`, { headers: { Authorization: `Bearer ${token}` } })
        ]);

        if (!topicsRes.ok) throw new Error('Failed to load topics');
        if (!progressRes.ok) throw new Error('Failed to load progress');

        const topicsData = await topicsRes.json();
        const progressData = await progressRes.json();
        setTopics(topicsData);
        setCompleted(new Set(progressData.completedProblems || []));
        const lastVisited = progressData.lastVisitedTopic || null;
        setResumeTopicId(lastVisited);
        if (lastVisited) {
          setExpandedTopicIds(new Set([lastVisited]));
        } else {
          setExpandedTopicIds(new Set());
        }
        latestProgressUpdatedAt.current = progressData.updatedAt ? new Date(progressData.updatedAt).getTime() : 0;
      } catch (e) {
        setError(e.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  useEffect(() => {
    if (loading) return;
    if (!resumeTopicId) return;
    const el = topicRefs.current[resumeTopicId];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [loading, resumeTopicId]);

  const persistLastVisited = async topicId => {
    try {
      await fetch(`${API_URL}/api/progress/last-visited`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ topicId })
      });
    } catch {
      // Non-blocking: resume point is best-effort
    }
  };

  const navigateToSheet = () => {
    window.location.hash = '#/';
  };

  const navigateToProblem = (topicId, problemId) => {
    window.location.hash = `#/problem/${topicId}/${problemId}`;
  };

  const openProblem = (topicId, problemId) => {
    setExpandedTopicIds(prev => new Set(prev).add(topicId));
    setResumeTopicId(topicId);
    persistLastVisited(topicId);
    navigateToProblem(topicId, problemId);
  };

  const setProblemCompleted = async (problemId, shouldComplete) => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/progress/problems/${problemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completed: shouldComplete })
      });
      if (!res.ok) throw new Error('Failed to save progress');
      const data = await res.json();
      const serverUpdatedAt = data.updatedAt ? new Date(data.updatedAt).getTime() : 0;
      if (serverUpdatedAt > latestProgressUpdatedAt.current) {
        latestProgressUpdatedAt.current = serverUpdatedAt;
        setCompleted(new Set(data.completedProblems || []));
      }
    } catch (e) {
      setError(e.message || 'Failed to save progress');
      throw e;
    } finally {
      setSaving(false);
    }
  };

  const toggleProblem = async problemId => {
    const shouldComplete = !completed.has(problemId);
    setCompleted(prev => {
      const next = new Set(prev);
      if (shouldComplete) next.add(problemId);
      else next.delete(problemId);
      return next;
    });
    try {
      await setProblemCompleted(problemId, shouldComplete);
    } catch {
      setCompleted(prev => {
        const next = new Set(prev);
        if (shouldComplete) next.delete(problemId);
        else next.add(problemId);
        return next;
      });
    }
  };

  const { totalProblems, completedCount } = useMemo(() => {
    const total = topics.reduce((acc, topic) => acc + (topic.problems?.length || 0), 0);
    return { totalProblems: total, completedCount: completed.size };
  }, [topics, completed]);

  const chapters = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const topicMetaMatches = topic => {
      if (!normalizedQuery) return true;
      const inTopic =
        topic.title?.toLowerCase().includes(normalizedQuery) ||
        topic.description?.toLowerCase().includes(normalizedQuery) ||
        topic.chapter?.toLowerCase().includes(normalizedQuery);
      return Boolean(inTopic);
    };

    const problemMatches = problem => {
      if (difficultyFilter !== 'All' && problem.difficulty !== difficultyFilter) return false;
      if (!normalizedQuery) return true;
      return problem.title?.toLowerCase().includes(normalizedQuery);
    };

    const grouped = new Map();
    for (const topic of topics) {
      const metaMatched = topicMetaMatches(topic);
      const filteredProblems = metaMatched
        ? (topic.problems || []).filter(p => difficultyFilter === 'All' || p.difficulty === difficultyFilter)
        : (topic.problems || []).filter(problemMatches);
      if (filteredProblems.length === 0) continue;
      const chapterKey = topic.chapter || 'Other';
      if (!grouped.has(chapterKey)) grouped.set(chapterKey, []);
      grouped.get(chapterKey).push({ ...topic, problems: filteredProblems });
    }

    const sorted = Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b));
    return sorted.map(([chapter, chapterTopics]) => ({
      chapter,
      topics: chapterTopics.sort((a, b) => (a.title || '').localeCompare(b.title || ''))
    }));
  }, [topics, difficultyFilter, query]);

  const visibleProblems = useMemo(() => {
    const flattened = [];
    for (const ch of chapters) {
      for (const topic of ch.topics) {
        for (const problem of topic.problems || []) {
          flattened.push({ chapter: ch.chapter, topic, problem });
        }
      }
    }
    return flattened;
  }, [chapters]);

  const selectedIndex = useMemo(() => {
    if (!selected) return -1;
    return visibleProblems.findIndex(
      x => x.topic?._id === selected.topicId && x.problem?._id === selected.problemId
    );
  }, [selected, visibleProblems]);

  const selectedEntry = selectedIndex >= 0 ? visibleProblems[selectedIndex] : null;
  const prevEntry = selectedIndex > 0 ? visibleProblems[selectedIndex - 1] : null;
  const nextEntry = selectedIndex >= 0 && selectedIndex + 1 < visibleProblems.length ? visibleProblems[selectedIndex + 1] : null;

  if (loading) return <p>Loading DSA topics...</p>;

  if (route.type === 'problem') {
    return (
      <div className="problem-page">
        <div className="problem-page-header">
          <button type="button" className="ghost-button" onClick={navigateToSheet}>
            ← Back
          </button>
          <div className="problem-page-header-meta">
            {selectedEntry ? (
              <>
                <p className="problem-page-kicker">{selectedEntry.chapter} • {selectedEntry.topic.title}</p>
                <h2 className="problem-page-title">{selectedEntry.problem.title}</h2>
              </>
            ) : (
              <>
                <p className="problem-page-kicker">Problem</p>
                <h2 className="problem-page-title">Loading…</h2>
              </>
            )}
          </div>
        </div>

        {error ? <p className="error">{error}</p> : null}

        {selectedEntry ? (
          <div className="problem-page-body">
            <p className="problem-page-topic">{selectedEntry.topic.description}</p>
            {selectedEntry.problem.description ? <p>{selectedEntry.problem.description}</p> : null}

            <div className="problem-page-actions">
              <label className="modal-complete">
                <input
                  type="checkbox"
                  checked={completed.has(selectedEntry.problem._id)}
                  onChange={() => toggleProblem(selectedEntry.problem._id)}
                />
                <span>Completed</span>
              </label>

              <div className="problem-page-links">
                {selectedEntry.problem.youtubeLink ? (
                  <a href={selectedEntry.problem.youtubeLink} target="_blank" rel="noreferrer">
                    YouTube
                  </a>
                ) : null}
                {selectedEntry.problem.practiceLink ? (
                  <a href={selectedEntry.problem.practiceLink} target="_blank" rel="noreferrer">
                    Practice
                  </a>
                ) : null}
                {selectedEntry.problem.articleLink ? (
                  <a href={selectedEntry.problem.articleLink} target="_blank" rel="noreferrer">
                    Article
                  </a>
                ) : null}
              </div>
            </div>

            <div className="problem-page-nav">
              <button
                type="button"
                className="ghost-button"
                disabled={!prevEntry}
                onClick={() => prevEntry && navigateToProblem(prevEntry.topic._id, prevEntry.problem._id)}
              >
                Prev
              </button>
              <button
                type="button"
                className="ghost-button"
                disabled={!nextEntry}
                onClick={() => nextEntry && navigateToProblem(nextEntry.topic._id, nextEntry.problem._id)}
              >
                Next
              </button>
            </div>
          </div>
        ) : (
          <p className="problem-page-loading">Could not find this problem.</p>
        )}
      </div>
    );
  }

  return (
    <div className="sheet-container">
      <div className="sheet-toolbar">
        <div className="sheet-toolbar-left">
          <p className="sheet-note">
            Progress: <strong>{completedCount}</strong> / <strong>{totalProblems}</strong>
            {saving ? ' • Saving…' : ''}
          </p>
          {error ? <p className="error">{error}</p> : null}
        </div>
        <div className="sheet-toolbar-right">
          <input
            className="sheet-search"
            placeholder="Search topics or problems…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select className="sheet-filter" value={difficultyFilter} onChange={e => setDifficultyFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {chapters.map(ch => (
        <section key={ch.chapter} className="chapter-section">
          <h2 className="chapter-title">{ch.chapter}</h2>
          {ch.topics.map(topic => {
            const isExpanded = expandedTopicIds.has(topic._id);
            return (
              <section
                key={topic._id}
                className="topic-card"
                ref={el => {
                  if (el) topicRefs.current[topic._id] = el;
                }}
              >
                <div className="topic-header">
                  <div>
                    <h3>{topic.title}</h3>
                    <p>{topic.description}</p>
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => {
                      if (isExpanded) {
                        setExpandedTopicIds(prev => {
                          const next = new Set(prev);
                          next.delete(topic._id);
                          return next;
                        });
                        return;
                      }

                      setExpandedTopicIds(prev => new Set(prev).add(topic._id));
                      setResumeTopicId(topic._id);
                      persistLastVisited(topic._id);
                    }}
                  >
                    {isExpanded ? 'Hide' : 'Show'}
                  </button>
                </div>

                {isExpanded ? (
                  <div className="problem-list">
                    {topic.problems.map(problem => (
                      <div
                        key={problem._id}
                        className="problem-row"
                        role="button"
                        tabIndex={0}
                        onClick={() => openProblem(topic._id, problem._id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') openProblem(topic._id, problem._id);
                        }}
                      >
                        <label className="problem-title">
                          <input
                            type="checkbox"
                            checked={completed.has(problem._id)}
                            onClick={e => e.stopPropagation()}
                            onChange={() => toggleProblem(problem._id)}
                          />
                          <span>{problem.title}</span>
                        </label>
                        <div className="problem-meta">
                          <span className={`difficulty ${String(problem.difficulty || '').toLowerCase()}`}>
                            {problem.difficulty}
                          </span>
                          {problem.youtubeLink ? (
                            <a
                              href={problem.youtubeLink}
                              target="_blank"
                              rel="noreferrer"
                              onClick={e => e.stopPropagation()}
                            >
                              YouTube
                            </a>
                          ) : null}
                          {problem.practiceLink ? (
                            <a
                              href={problem.practiceLink}
                              target="_blank"
                              rel="noreferrer"
                              onClick={e => e.stopPropagation()}
                            >
                              Practice
                            </a>
                          ) : null}
                          {problem.articleLink ? (
                            <a
                              href={problem.articleLink}
                              target="_blank"
                              rel="noreferrer"
                              onClick={e => e.stopPropagation()}
                            >
                              Article
                            </a>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })}
        </section>
      ))}
    </div>
  );
};

export default DsaSheet;
