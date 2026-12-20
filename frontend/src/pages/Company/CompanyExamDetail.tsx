/**
 * Company exam detail: invites, live ranking, finalize.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { hiringService } from '@/services/hiringService';
import { ROUTES } from '@/constants/routes';
import { CompanyExamDetail as Detail, ExamResultRow } from '@/types/hiring';
import { fmtDateTime, fullName, parseEmails, errMsg, examPhase } from './utils';
import './Hiring.css';

const FLAG_TEXT: Record<string, string> = {
  fast_solve: 'solved in <30s on first try',
  pasted_code: 'pasted several times',
  tab_switching: 'left page 5+ times',
  many_attempts: '8+ attempts',
};

const CompanyExamDetail: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [results, setResults] = useState<ExamResultRow[]>([]);
  const [moreEmails, setMoreEmails] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [d, r] = await Promise.all([hiringService.getExam(id), hiringService.getResults(id)]);
      if (d.success && d.data) setDetail(d.data);
      if (r.success && r.data) setResults(r.data);
    } catch (e: any) {
      setError(errMsg(e, 'Could not load this exam'));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const invite = async () => {
    const list = parseEmails(moreEmails);
    if (!list.length) return;
    setBusy(true);
    try {
      const res = await hiringService.inviteStudents(id, list);
      if (res.success && res.data) {
        toast.success(
          `${res.data.added} invited, ${res.data.alreadyInvited} already invited` +
            (res.data.added > 0 && !res.data.emailsEnabled ? ' (email not configured on server: ask students to open Exams & Jobs)' : '')
        );
        setMoreEmails('');
        await load();
      }
    } catch (e: any) {
      toast.error(errMsg(e, 'Invite failed'));
    } finally {
      setBusy(false);
    }
  };

  const finalize = async () => {
    if (!window.confirm('Finalize results? Final ranks are computed and students are rewarded. This happens only once.')) return;
    setBusy(true);
    try {
      const res = await hiringService.finalizeExam(id);
      if (res.success && res.data) {
        setResults(res.data);
        toast.success('Exam finalized');
        await load();
      }
    } catch (e: any) {
      toast.error(errMsg(e, 'Could not finalize'));
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <>
        <Header />
        <div className="hiring-page">
          <p className="hiring-error">{error}</p>
          <Link to={ROUTES.COMPANY_DASHBOARD}>← Back</Link>
        </div>
      </>
    );
  }
  if (!detail) return <div className="hiring-page">Loading…</div>;

  const { exam, problems, invites } = detail;
  const bugHunt = detail.bugHunt || [];
  const phase = examPhase(exam.start_date, exam.end_date, exam.status);
  const finalized = exam.status === 'ended';

  return (
    <>
      <Helmet>
        <title>{exam.name}</title>
      </Helmet>
      <Header />
      <div className="hiring-page">
        <Link to={ROUTES.COMPANY_DASHBOARD} className="hiring-muted">
          ← Back to dashboard
        </Link>
        <div className="hiring-head">
          <div>
            <h1>{exam.name}</h1>
            <p className="hiring-sub">
              {fmtDateTime(exam.start_date)} – {fmtDateTime(exam.end_date)} · {exam.duration_minutes} min per student ·{' '}
              <span className={`hiring-chip ${phase === 'live' ? 'green' : phase === 'upcoming' ? 'orange' : ''}`}>{phase}</span>
              {finalized && <span className="hiring-chip green"> finalized</span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="hiring-btn secondary" onClick={load} disabled={busy}>
              Refresh
            </button>
            {phase === 'ended' && !finalized && (
              <button className="hiring-btn" onClick={finalize} disabled={busy}>
                Finalize results
              </button>
            )}
          </div>
        </div>

        <div className="hiring-card">
          <h2>Ranking</h2>
          {results.length === 0 ? (
            <p className="hiring-muted">No one has started yet.</p>
          ) : (
            <table className="hiring-table">
              <thead>
                <tr>
                  <th>{finalized ? 'Rank' : '#'}</th>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Score</th>
                  <th>Solved</th>
                  <th>Penalty (min)</th>
                  <th title="Tab switches / window blur / paste / copy during the exam">Flags</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, idx) => (
                  <tr key={r.user_id}>
                    <td>{finalized ? r.rank ?? '-' : idx + 1}</td>
                    <td>{fullName(r.first_name, r.last_name)}</td>
                    <td>{r.email}</td>
                    <td>{r.total_score}</td>
                    <td>
                      {r.problems_solved}/{problems.length + bugHunt.length}
                    </td>
                    <td>{r.total_penalty}</td>
                    <td>
                      {r.tab_hidden + r.window_blur + r.paste + r.copy === 0 ? (
                        <span className="hiring-muted">none</span>
                      ) : (
                        <span className={`hiring-chip ${r.tab_hidden + r.paste > 5 ? 'red' : 'orange'}`}>
                          tabs {r.tab_hidden} · blur {r.window_blur} · paste {r.paste} · copy {r.copy}
                        </span>
                      )}
                      {(r.bug_hunt || []).map((b) => (
                        <div key={b.title} className="hiring-muted" style={{ fontSize: '0.8rem' }}>
                          Bug Hunt “{b.title}”: {b.solved ? 'solved' : 'not solved'}, {b.attempts} attempt(s)
                          {b.flags.map((f) => (
                            <span key={f} className="hiring-chip orange" style={{ marginLeft: '0.25rem' }}>
                              {FLAG_TEXT[f] || f}
                            </span>
                          ))}
                        </div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!finalized && results.length > 0 && (
            <p className="hiring-muted" style={{ fontSize: '0.85rem' }}>
              Flags are signals to review, not proof of cheating. Live order by score, then penalty. Official ranks are fixed when you finalize after the exam closes.
            </p>
          )}
        </div>

        <div className="hiring-card">
          <h2>Problems</h2>
          <table className="hiring-table">
            <tbody>
              {problems.map((p) => (
                <tr key={p.problem_id}>
                  <td>{p.problem_order}.</td>
                  <td>{p.title}</td>
                  <td>{p.difficulty_level}</td>
                  <td>{p.problem_points} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {bugHunt.length > 0 && (
          <div className="hiring-card">
            <h2>Bug Hunt challenges</h2>
            <table className="hiring-table">
              <tbody>
                {bugHunt.map((b) => (
                  <tr key={b.challenge_id}>
                    <td>{b.position}.</td>
                    <td>{b.title}</td>
                    <td>{b.difficulty}</td>
                    <td>{b.points} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="hiring-card">
          <h2>Invites ({invites.length})</h2>
          <table className="hiring-table">
            <tbody>
              {invites.map((i) => (
                <tr key={i.email}>
                  <td>{i.email}</td>
                  <td>{i.started ? <span className="hiring-chip green">started</span> : <span className="hiring-chip">not started</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {phase !== 'ended' && (
            <div className="hiring-form">
              <label htmlFor="more">Invite more students</label>
              <textarea id="more" value={moreEmails} onChange={(e) => setMoreEmails(e.target.value)} placeholder="a@example.com, b@example.com" />
              <button className="hiring-btn" onClick={invite} disabled={busy || !moreEmails.trim()}>
                Send invites
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CompanyExamDetail;
