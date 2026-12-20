/**
 * Student "Exams & Jobs" page:
 *  - exams companies invited me to
 *  - opt in/out of being found by companies
 *  - requests from companies (accept / decline)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { hiringService } from '@/services/hiringService';
import { ROUTES } from '@/constants/routes';
import { StudentInvite, StudentInterestRow, TalentProfile } from '@/types/hiring';
import { fmtDateTime, errMsg, examPhase } from '../Company/utils';
import '../Company/Hiring.css';

const MyExams: React.FC = () => {
  const navigate = useNavigate();
  const [invites, setInvites] = useState<StudentInvite[]>([]);
  const [interests, setInterests] = useState<StudentInterestRow[]>([]);
  const [profile, setProfile] = useState<TalentProfile | null>(null);
  const [open, setOpen] = useState(false);
  const [headline, setHeadline] = useState('');
  const [roles, setRoles] = useState('');
  const [shareBh, setShareBh] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [inv, prof, ints] = await Promise.all([
        hiringService.myInvites(),
        hiringService.getTalentProfile(),
        hiringService.myInterests(),
      ]);
      if (inv.success && inv.data) setInvites(inv.data);
      if (ints.success && ints.data) setInterests(ints.data);
      if (prof.success && prof.data) {
        setProfile(prof.data);
        setOpen(Boolean(prof.data.open_to_opportunities));
        setHeadline(prof.data.headline || '');
        setRoles(prof.data.preferred_roles || '');
        setShareBh(Boolean(prof.data.share_bug_hunt));
      }
    } catch (e: any) {
      toast.error(errMsg(e, 'Failed to load'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const start = async (invite: StudentInvite) => {
    const alreadyStarted = Boolean(invite.started_at);
    if (
      !alreadyStarted &&
      !window.confirm(
        `Start “${invite.name}”? Your ${invite.duration_minutes}-minute timer begins now and cannot be paused.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = alreadyStarted ? await hiringService.getExamPlay(invite.id) : await hiringService.startExam(invite.id);
      if (res.success) navigate(`${ROUTES.EXAM_PLAY}/${invite.id}`);
    } catch (e: any) {
      toast.error(errMsg(e, 'Could not start the exam'));
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async () => {
    setBusy(true);
    try {
      await hiringService.updateTalentProfile({ openToOpportunities: open, headline, preferredRoles: roles, shareBugHunt: shareBh });
      toast.success(open ? 'Companies can now find you' : 'You are hidden from companies');
      await load();
    } catch (e: any) {
      toast.error(errMsg(e, 'Could not save'));
    } finally {
      setBusy(false);
    }
  };

  const respond = async (id: string, accept: boolean) => {
    setBusy(true);
    try {
      await hiringService.respondToInterest(id, accept);
      toast.success(accept ? 'Accepted: the company can now see your email' : 'Declined');
      await load();
    } catch (e: any) {
      toast.error(errMsg(e, 'Could not respond'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="hiring-page">Loading…</div>;

  const pending = interests.filter((i) => i.status === 'pending');

  return (
    <>
      <Helmet>
        <title>Exams &amp; Jobs</title>
      </Helmet>
      <Header />
      <div className="hiring-page">
        <h1>Exams &amp; Jobs</h1>
        <p className="hiring-sub">Take company exams, climb the ranking, and let good companies find you.</p>

        {pending.length > 0 && (
          <div className="hiring-banner ok">
            You have {pending.length} new request{pending.length > 1 ? 's' : ''} from companies below.
          </div>
        )}

        <div className="hiring-card">
          <h2>My exams</h2>
          {invites.length === 0 ? (
            <p className="hiring-muted">
              No invites yet. Companies invite you by email: make sure your account email matches the one they used.
            </p>
          ) : (
            <table className="hiring-table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Company</th>
                  <th>Window</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {invites.map((i) => {
                  const phase = examPhase(i.start_date, i.end_date, i.status);
                  const started = Boolean(i.started_at);
                  const canTake = phase === 'live' && !(started && new Date(i.started_at as string).getTime() + i.duration_minutes * 60000 < Date.now());
                  return (
                    <tr key={i.id}>
                      <td>
                        <strong>{i.name}</strong>
                        {i.description && <div className="hiring-muted">{i.description}</div>}
                      </td>
                      <td>{i.company_name}</td>
                      <td>
                        {fmtDateTime(i.start_date)} – {fmtDateTime(i.end_date)}
                      </td>
                      <td>{i.duration_minutes} min</td>
                      <td>
                        <span className={`hiring-chip ${phase === 'live' ? 'green' : phase === 'upcoming' ? 'orange' : ''}`}>{phase}</span>
                        {started && (
                          <div className="hiring-muted">
                            Score {i.total_score ?? 0} · solved {i.problems_solved ?? 0}
                            {i.rank ? ` · rank #${i.rank}` : ''}
                          </div>
                        )}
                      </td>
                      <td>
                        {canTake ? (
                          <button className="hiring-btn" disabled={busy} onClick={() => start(i)}>
                            {started ? 'Continue' : 'Start'}
                          </button>
                        ) : (
                          <span className="hiring-muted">{phase === 'upcoming' ? 'Not open yet' : started ? 'Finished' : 'Closed'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="hiring-card hiring-form">
          <h2>Be found by companies</h2>
          <p className="hiring-muted" style={{ marginTop: 0 }}>
            When on, verified companies can see your name, problems solved, points and streak. Your email and phone are never shown
            unless you accept a company&apos;s request.
          </p>
          <div className="hiring-toggle">
            <input id="open" type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
            <label htmlFor="open" style={{ margin: 0 }}>
              I&apos;m open to opportunities {profile?.open_to_opportunities ? '(currently visible)' : '(currently hidden)'}
            </label>
          </div>
          <label htmlFor="headline">Headline</label>
          <input id="headline" maxLength={200} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Final-year CS student, loves graphs" />
          <label htmlFor="roles">Roles I&apos;m looking for</label>
          <input id="roles" maxLength={1000} value={roles} onChange={(e) => setRoles(e.target.value)} placeholder="e.g. Backend intern, SDE-1" />
          <div className="hiring-toggle" style={{ marginTop: '0.75rem' }}>
            <input id="sharebh" type="checkbox" checked={shareBh} onChange={(e) => setShareBh(e.target.checked)} />
            <label htmlFor="sharebh" style={{ margin: 0 }}>
              Also show my Bug Hunt skills (challenges solved and my strongest bug categories)
            </label>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <button className="hiring-btn" disabled={busy} onClick={saveProfile}>
              Save
            </button>
          </div>
        </div>

        <div className="hiring-card">
          <h2>Requests from companies</h2>
          {interests.length === 0 ? (
            <p className="hiring-muted">No requests yet. Strong exam results and a good streak get you noticed.</p>
          ) : (
            <table className="hiring-table">
              <tbody>
                {interests.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <strong>{i.company_name}</strong> {i.verified && <span className="hiring-chip green">verified</span>}
                      {i.website && (
                        <div className="hiring-muted">
                          <a href={i.website} target="_blank" rel="noopener noreferrer">
                            {i.website}
                          </a>
                        </div>
                      )}
                    </td>
                    <td>{i.message}</td>
                    <td>{fmtDateTime(i.created_at)}</td>
                    <td>
                      {i.status === 'pending' ? (
                        <span style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="hiring-btn" disabled={busy} onClick={() => respond(i.id, true)}>
                            Accept
                          </button>
                          <button className="hiring-btn danger" disabled={busy} onClick={() => respond(i.id, false)}>
                            Decline
                          </button>
                        </span>
                      ) : (
                        <span className={`hiring-chip ${i.status === 'accepted' ? 'green' : 'red'}`}>{i.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {pending.length > 0 && (
            <p className="hiring-muted" style={{ fontSize: '0.85rem' }}>
              Accepting shares your account email with that company so they can contact you.
            </p>
          )}
        </div>
        <Link to={ROUTES.PROBLEMS} className="hiring-muted">
          Practice more problems →
        </Link>
      </div>
      <Footer />
    </>
  );
};

export default MyExams;
