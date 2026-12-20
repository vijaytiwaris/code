/**
 * Company Dashboard
 *
 * Exams, talent search and student requests for a company account.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { hiringService } from '@/services/hiringService';
import { ROUTES } from '@/constants/routes';
import { CompanyProfile, CompanyExamSummary, TalentRow, CompanyInterestRow } from '@/types/hiring';
import { fmtDateTime, fullName, errMsg, examPhase } from './utils';
import './Hiring.css';

type Tab = 'exams' | 'talent' | 'requests';

const phaseChip = (phase: string) => (phase === 'live' ? 'green' : phase === 'upcoming' ? 'orange' : '');

const CompanyDashboard: React.FC = () => {
  const [tab, setTab] = useState<Tab>('exams');
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [exams, setExams] = useState<CompanyExamSummary[]>([]);
  const [talent, setTalent] = useState<TalentRow[]>([]);
  const [interests, setInterests] = useState<CompanyInterestRow[]>([]);
  const [minSolved, setMinSolved] = useState('');
  const [minPoints, setMinPoints] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExams = useCallback(async () => {
    const res = await hiringService.listExams();
    if (res.success && res.data) setExams(res.data);
  }, []);

  const loadInterests = useCallback(async () => {
    const res = await hiringService.listCompanyInterests();
    if (res.success && res.data) setInterests(res.data);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await hiringService.getCompany();
        if (res.success && res.data) setCompany(res.data);
        await Promise.all([loadExams(), loadInterests()]);
      } catch (e: any) {
        setError(errMsg(e, 'Failed to load your company'));
      } finally {
        setLoading(false);
      }
    })();
  }, [loadExams, loadInterests]);

  const searchTalent = useCallback(async () => {
    setError('');
    try {
      const res = await hiringService.searchTalent({
        minSolved: minSolved ? Number(minSolved) : undefined,
        minPoints: minPoints ? Number(minPoints) : undefined,
      });
      if (res.success && res.data) setTalent(res.data);
    } catch (e: any) {
      setError(errMsg(e, 'Talent search failed'));
    }
  }, [minSolved, minPoints]);

  useEffect(() => {
    if (tab === 'talent' && company?.verified) searchTalent();
    // Only re-run when the tab or verification changes; filters apply via the Search button
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, company?.verified]);

  const approach = async (student: TalentRow) => {
    const message = window.prompt(
      `Message to ${fullName(student.first_name, student.last_name)}. They can accept or decline, and your contact request stays private until they respond:`,
      'We liked your profile and would like to talk about an opportunity.'
    );
    if (message === null) return;
    try {
      await hiringService.expressInterest({ studentId: student.student_id, message });
      toast.success('Request sent');
      await loadInterests();
    } catch (e: any) {
      toast.error(errMsg(e, 'Could not send request'));
    }
  };

  if (loading) return <div className="hiring-page">Loading…</div>;

  return (
    <>
      <Helmet>
        <title>Company Dashboard</title>
      </Helmet>
      <Header />
      <div className="hiring-page">
        <div className="hiring-head">
          <div>
            <h1>{company?.companyName || 'Company'}</h1>
            <p className="hiring-sub">Run online exams, rank candidates, and reach out to the best students.</p>
          </div>
          <Link to={ROUTES.COMPANY_EXAM_NEW} className="hiring-btn">
            + New exam
          </Link>
        </div>

        {company && !company.verified && (
          <div className="hiring-banner warn">
            Your company is <strong>awaiting admin verification</strong>. You can create exams and invite students now;
            finding talent and sending requests unlock once you are verified.
          </div>
        )}
        {error && <p className="hiring-error">{error}</p>}

        <div className="hiring-tabs">
          {(['exams', 'talent', 'requests'] as Tab[]).map((t) => (
            <button key={t} className={`hiring-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'exams' ? 'Exams' : t === 'talent' ? 'Find talent' : `Requests (${interests.length})`}
            </button>
          ))}
        </div>

        {tab === 'exams' && (
          <div className="hiring-card">
            {exams.length === 0 ? (
              <p className="hiring-muted">No exams yet. Create one and invite students by email.</p>
            ) : (
              <table className="hiring-table">
                <thead>
                  <tr>
                    <th>Exam</th>
                    <th>Window</th>
                    <th>Duration</th>
                    <th>Invited</th>
                    <th>Started</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((x) => {
                    const phase = examPhase(x.start_date, x.end_date, x.status);
                    return (
                      <tr key={x.id}>
                        <td>
                          <Link to={`${ROUTES.COMPANY_EXAM_DETAIL}/${x.id}`}>{x.name}</Link>
                        </td>
                        <td>
                          {fmtDateTime(x.start_date)} – {fmtDateTime(x.end_date)}
                        </td>
                        <td>{x.duration_minutes} min</td>
                        <td>{x.invited}</td>
                        <td>{x.started}</td>
                        <td>
                          <span className={`hiring-chip ${phaseChip(phase)}`}>{phase}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'talent' && (
          <div className="hiring-card">
            {!company?.verified ? (
              <p className="hiring-muted">Available once an admin verifies your company.</p>
            ) : (
              <>
                <div className="hiring-form hiring-row" style={{ alignItems: 'end' }}>
                  <div>
                    <label htmlFor="minSolved">Min problems solved</label>
                    <input id="minSolved" type="number" min={0} value={minSolved} onChange={(e) => setMinSolved(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="minPoints">Min points</label>
                    <input id="minPoints" type="number" min={0} value={minPoints} onChange={(e) => setMinPoints(e.target.value)} />
                  </div>
                  <div>
                    <button className="hiring-btn" onClick={searchTalent}>
                      Search
                    </button>
                  </div>
                </div>
                <p className="hiring-muted" style={{ fontSize: '0.85rem' }}>
                  Only students who chose “open to opportunities” appear here. Contact details stay hidden until a student accepts your request.
                </p>
                <table className="hiring-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Solved</th>
                      <th>Points</th>
                      <th>Streak</th>
                      <th>Level</th>
                      <th>Exams</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {talent.length === 0 && (
                      <tr>
                        <td colSpan={7} className="hiring-muted">
                          No matching students.
                        </td>
                      </tr>
                    )}
                    {talent.map((s) => (
                      <tr key={s.student_id}>
                        <td>
                          <strong>{fullName(s.first_name, s.last_name)}</strong>
                          {s.headline && <div className="hiring-muted">{s.headline}</div>}
                          {s.preferred_roles && <div className="hiring-muted">Roles: {s.preferred_roles}</div>}
                          {s.bug_hunt_solved != null && (
                            <div className="hiring-muted">
                              Bug Hunt: {s.bug_hunt_solved} solved
                              {s.bug_hunt_top && s.bug_hunt_top.length > 0
                                ? ` (best: ${s.bug_hunt_top.map((t) => `${t.category.replace(/-/g, ' ')} ×${t.solved}`).join(', ')})`
                                : ''}
                            </div>
                          )}
                        </td>
                        <td>{s.problems_solved}</td>
                        <td>{s.total_points}</td>
                        <td>🔥 {s.current_streak}</td>
                        <td>{s.level_name}</td>
                        <td>{s.exams_taken}</td>
                        <td>
                          <button className="hiring-btn secondary" onClick={() => approach(s)}>
                            Approach
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {tab === 'requests' && (
          <div className="hiring-card">
            {interests.length === 0 ? (
              <p className="hiring-muted">You have not approached any student yet.</p>
            ) : (
              <table className="hiring-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Message</th>
                    <th>Sent</th>
                    <th>Status</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {interests.map((i) => (
                    <tr key={i.id}>
                      <td>{fullName(i.first_name, i.last_name)}</td>
                      <td>{i.message}</td>
                      <td>{fmtDateTime(i.created_at)}</td>
                      <td>
                        <span className={`hiring-chip ${i.status === 'accepted' ? 'green' : i.status === 'declined' ? 'red' : 'orange'}`}>
                          {i.status}
                        </span>
                      </td>
                      <td>{i.email ? <a href={`mailto:${i.email}`}>{i.email}</a> : <span className="hiring-muted">hidden</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default CompanyDashboard;
