/**
 * Create a company exam: pick problems, set the window and duration, invite students.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { hiringService } from '@/services/hiringService';
import { problemService } from '@/services/problemService';
import { aiService, BugHuntChallenge } from '@/services/aiService';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import { localInputToIso, toLocalInput, parseEmails, errMsg } from './utils';
import './Hiring.css';

interface Picked {
  id: string;
  title: string;
  difficulty: string;
  points: number;
}

const DEFAULT_POINTS: Record<string, number> = { Easy: 50, Medium: 100, Hard: 150, Expert: 200 };

const CompanyExamForm: React.FC = () => {
  const navigate = useNavigate();
  const inOneHour = useMemo(() => new Date(Date.now() + 60 * 60000), []);
  const inThreeHours = useMemo(() => new Date(Date.now() + 3 * 60 * 60000), []);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [start, setStart] = useState(toLocalInput(inOneHour));
  const [end, setEnd] = useState(toLocalInput(inThreeHours));
  const [duration, setDuration] = useState('60');
  const [emails, setEmails] = useState('');
  const [search, setSearch] = useState('');
  const [bhSearch, setBhSearch] = useState('');
  const [results, setResults] = useState<Problem[]>([]);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [bhAll, setBhAll] = useState<BugHuntChallenge[]>([]);
  const [bhPicked, setBhPicked] = useState<{ id: string; title: string; difficulty: string; points: number }[]>([]);

  useEffect(() => {
    aiService
      .getBugHuntChallenges()
      .then((res) => res.success && res.data && setBhAll(res.data))
      .catch(() => undefined);
  }, []);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await problemService.getAllProblems({ search: search || undefined, limit: 20 });
        if (res.success && res.data) setResults(res.data);
      } catch {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const add = (p: Problem) => {
    if (picked.some((x) => x.id === p.id)) return;
    setPicked([
      ...picked,
      { id: p.id, title: p.problemTitle, difficulty: p.difficultyLevel, points: DEFAULT_POINTS[p.difficultyLevel] || 100 },
    ]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (picked.length + bhPicked.length === 0) {
      setError('Pick at least one problem or Bug Hunt challenge');
      return;
    }
    setSaving(true);
    try {
      const res = await hiringService.createExam({
        name,
        description: description || undefined,
        startDate: localInputToIso(start),
        endDate: localInputToIso(end),
        durationMinutes: Number(duration),
        problems: picked.map((p) => ({ problemId: p.id, points: p.points })),
        bugHunt: bhPicked.map((b) => ({ challengeId: b.id, points: b.points })),
        inviteEmails: parseEmails(emails),
      });
      if (res.success && res.data) {
        toast.success(`Exam created, ${res.data.invited} invited`);
        navigate(`${ROUTES.COMPANY_EXAM_DETAIL}/${res.data.id}`);
      }
    } catch (err: any) {
      setError(errMsg(err, 'Could not create exam'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>New exam</title>
      </Helmet>
      <Header />
      <div className="hiring-page">
        <Link to={ROUTES.COMPANY_DASHBOARD} className="hiring-muted">
          ← Back to dashboard
        </Link>
        <h1>Create exam</h1>
        <p className="hiring-sub">Students can only start if you invite their email, and only inside the window below.</p>

        <form className="hiring-form" onSubmit={submit}>
          <div className="hiring-card">
            <label htmlFor="name">Exam name</label>
            <input id="name" required minLength={3} value={name} onChange={(e) => setName(e.target.value)} />
            <label htmlFor="desc">Description (shown to students)</label>
            <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} />
            <div className="hiring-row">
              <div>
                <label htmlFor="start">Opens</label>
                <input id="start" type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div>
                <label htmlFor="end">Closes</label>
                <input id="end" type="datetime-local" required value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
              <div>
                <label htmlFor="dur">Time per student (minutes)</label>
                <input id="dur" type="number" required min={1} value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="hiring-card">
            <h2>Problems ({picked.length})</h2>
            {picked.length > 0 && (
              <div className="hiring-picklist" style={{ marginBottom: '0.75rem' }}>
                {picked.map((p) => (
                  <div key={p.id} className="hiring-pickitem">
                    <span>
                      {p.title} <span className="hiring-chip">{p.difficulty}</span>
                    </span>
                    <span>
                      <input
                        aria-label={`Points for ${p.title}`}
                        type="number"
                        min={1}
                        max={1000}
                        style={{ width: '90px' }}
                        value={p.points}
                        onChange={(e) =>
                          setPicked(picked.map((x) => (x.id === p.id ? { ...x, points: Number(e.target.value) } : x)))
                        }
                      />{' '}
                      pts{' '}
                      <button type="button" className="hiring-btn danger" onClick={() => setPicked(picked.filter((x) => x.id !== p.id))}>
                        Remove
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            )}
            <label htmlFor="search">Search problems</label>
            <input id="search" placeholder="e.g. two sum, graph, dp" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="hiring-picklist" style={{ marginTop: '0.5rem' }}>
              {results.map((p) => (
                <div key={p.id} className="hiring-pickitem">
                  <span>
                    {p.problemTitle} <span className="hiring-chip">{p.difficultyLevel}</span>
                  </span>
                  <button type="button" className="hiring-btn secondary" disabled={picked.some((x) => x.id === p.id)} onClick={() => add(p)}>
                    {picked.some((x) => x.id === p.id) ? 'Added' : 'Add'}
                  </button>
                </div>
              ))}
              {results.length === 0 && <div className="hiring-pickitem hiring-muted">No problems found.</div>}
            </div>
          </div>

          <div className="hiring-card">
            <h2>Bug Hunt challenges ({bhPicked.length})</h2>
            <p className="hiring-muted" style={{ marginTop: 0, fontSize: '0.85rem' }}>
              “Find and fix the AI&apos;s bug”. A challenge counts as solved when the student passes it; it scores like a problem.
            </p>
            {bhPicked.length > 0 && (
              <div className="hiring-picklist" style={{ marginBottom: '0.75rem' }}>
                {bhPicked.map((b) => (
                  <div key={b.id} className="hiring-pickitem">
                    <span>
                      {b.title} <span className="hiring-chip">{b.difficulty}</span>
                    </span>
                    <span>
                      <input
                        aria-label={`Points for ${b.title}`}
                        type="number"
                        min={1}
                        max={1000}
                        style={{ width: '90px' }}
                        value={b.points}
                        onChange={(e) => setBhPicked(bhPicked.map((x) => (x.id === b.id ? { ...x, points: Number(e.target.value) } : x)))}
                      />{' '}
                      pts{' '}
                      <button type="button" className="hiring-btn danger" onClick={() => setBhPicked(bhPicked.filter((x) => x.id !== b.id))}>
                        Remove
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            )}
            <label htmlFor="bhsearch">Search challenges</label>
            <input id="bhsearch" placeholder="e.g. sql, async, await" value={bhSearch} onChange={(e) => setBhSearch(e.target.value)} />
            <div className="hiring-picklist" style={{ marginTop: '0.5rem', maxHeight: '260px', overflowY: 'auto' }}>
              {bhAll
                .filter((c) => c.title.toLowerCase().includes(bhSearch.toLowerCase()))
                .slice(0, 40)
                .map((c) => (
                  <div key={c.id} className="hiring-pickitem">
                    <span>
                      {c.title} <span className="hiring-chip">{c.difficulty}</span>
                    </span>
                    <button
                      type="button"
                      className="hiring-btn secondary"
                      disabled={bhPicked.some((x) => x.id === c.id)}
                      onClick={() =>
                        setBhPicked([...bhPicked, { id: c.id, title: c.title, difficulty: c.difficulty, points: DEFAULT_POINTS[c.difficulty] || 100 }])
                      }
                    >
                      {bhPicked.some((x) => x.id === c.id) ? 'Added' : 'Add'}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className="hiring-card">
            <h2>Invite students</h2>
            <label htmlFor="emails">Emails (comma, space or new line separated)</label>
            <textarea id="emails" value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="a@example.com, b@example.com" />
            <p className="hiring-muted" style={{ fontSize: '0.85rem' }}>
              Invites are not e-mailed yet: students see the exam under “Exams &amp; Jobs” after logging in with this address. You can add more later.
            </p>
          </div>

          {error && <p className="hiring-error">{error}</p>}
          <button className="hiring-btn" disabled={saving}>
            {saving ? 'Creating…' : 'Create exam'}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
};

export default CompanyExamForm;
