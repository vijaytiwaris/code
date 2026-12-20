/**
 * Exam page for a student: countdown + the exam's problems.
 * Solving happens on the normal problem page, opened in exam mode (?exam=<id>)
 * so that submissions are scored for this exam.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { hiringService } from '@/services/hiringService';
import { ROUTES } from '@/constants/routes';
import { ExamPlay as ExamPlayData } from '@/types/hiring';
import { errMsg } from '../Company/utils';
import '../Company/Hiring.css';

const fmt = (total: number): string => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

const ExamPlay: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const [play, setPlay] = useState<ExamPlayData | null>(null);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(0);
  const deadlineRef = useRef<number>(0);

  const load = useCallback(async () => {
    try {
      const res = await hiringService.getExamPlay(id);
      if (res.success && res.data) {
        setPlay(res.data);
        // Count down against the server's deadline, not the browser's idea of "now" at load time
        deadlineRef.current = Date.now() + res.data.secondsRemaining * 1000;
        setRemaining(res.data.secondsRemaining);
      }
    } catch (e: any) {
      setError(errMsg(e, 'Could not open this exam'));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => {
      setRemaining(Math.max(0, Math.round((deadlineRef.current - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [play]);

  if (error) {
    return (
      <>
        <Header />
        <div className="hiring-page">
          <p className="hiring-error">{error}</p>
          <Link to={ROUTES.MY_EXAMS}>← Back to my exams</Link>
        </div>
      </>
    );
  }
  if (!play) return <div className="hiring-page">Loading…</div>;

  const over = remaining <= 0;

  return (
    <>
      <Helmet>
        <title>{play.exam.name}</title>
      </Helmet>
      <Header />
      <div className="hiring-page">
        <Link to={ROUTES.MY_EXAMS} className="hiring-muted">
          ← My exams
        </Link>
        <div className="hiring-head">
          <div>
            <h1>{play.exam.name}</h1>
            <p className="hiring-sub">
              {play.exam.companyName} · {play.exam.durationMinutes} minutes
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className={`hiring-timer ${remaining <= 300 ? 'low' : ''}`} role="timer" aria-live="off">
              {over ? 'Time is up' : fmt(remaining)}
            </div>
            <div className="hiring-muted">time left</div>
          </div>
        </div>

        {play.exam.description && <div className="hiring-card">{play.exam.description}</div>}

        {over && <div className="hiring-banner warn">Your time is over: new submissions are no longer accepted.</div>}

        {play.bugHunt && play.bugHunt.length > 0 && (
          <div className="hiring-card">
            <h2>Bug Hunt: find and fix the AI&apos;s bug</h2>
            <table className="hiring-table">
              <tbody>
                {play.bugHunt.map((b) => (
                  <tr key={b.challengeId}>
                    <td>{b.order}</td>
                    <td>{b.title}</td>
                    <td>{b.difficulty}</td>
                    <td>{b.points} pts</td>
                    <td>
                      {b.solved ? (
                        <span className="hiring-chip green">solved</span>
                      ) : over ? (
                        <span className="hiring-muted">Closed</span>
                      ) : (
                        <Link className="hiring-btn" to={`${ROUTES.BUG_HUNT}?exam=${play.exam.id}&challenge=${b.challengeId}`}>
                          Open
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="hiring-card">
          <h2>Problems</h2>
          <table className="hiring-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Problem</th>
                <th>Difficulty</th>
                <th>Points</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {play.problems.map((p) => (
                <tr key={p.problemId}>
                  <td>{p.order}</td>
                  <td>{p.title}</td>
                  <td>{p.difficulty}</td>
                  <td>{p.points}</td>
                  <td>
                    {over ? (
                      <span className="hiring-muted">Closed</span>
                    ) : (
                      <Link className="hiring-btn" to={`${ROUTES.PROBLEM_BY_SLUG}/${p.slug}?exam=${play.exam.id}`}>
                        Solve
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hiring-muted" style={{ fontSize: '0.85rem' }}>
            Only your first accepted answer to each problem scores. Each wrong answer before it adds a time penalty. Your ranking
            is finalized by the company after the exam closes.
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ExamPlay;
