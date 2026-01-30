/**
 * Teams Page
 * 
 * Displays teams list, create team, and team management
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { socialService } from '@/services/socialService';
import { UserTeam, UserTeamMember, CreateTeamData } from '@/types/social';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './Teams.css';

const Teams: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [teams, setTeams] = useState<UserTeam[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<UserTeam | null>(null);
  const [members, setMembers] = useState<UserTeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [teamCode, setTeamCode] = useState('');
  const [createFormData, setCreateFormData] = useState<CreateTeamData>({
    teamName: '',
    teamDescription: '',
    teamType: 'study_group',
    isPublic: false,
    maxMembers: 10,
  });

  useEffect(() => {
    loadTeams();
  }, []);

  useEffect(() => {
    if (selectedTeam) {
      loadTeamMembers(selectedTeam.id);
    }
  }, [selectedTeam]);

  const loadTeams = async () => {
    try {
      setIsLoading(true);
      const response = await socialService.getTeams();
      if (response.success && response.data) {
        setTeams(response.data);
      }
    } catch (error: any) {
      toast.error('Failed to load teams');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTeamMembers = async (teamId: string) => {
    try {
      const response = await socialService.getTeamMembers(teamId);
      if (response.success && response.data) {
        setMembers(response.data);
      }
    } catch (error: any) {
      toast.error('Failed to load team members');
    }
  };

  const handleCreateTeam = async () => {
    if (!createFormData.teamName.trim()) {
      toast.error('Team name is required');
      return;
    }

    try {
      const response = await socialService.createTeam(createFormData);
      if (response.success && response.data) {
        toast.success('Team created successfully!');
        setShowCreateForm(false);
        setCreateFormData({
          teamName: '',
          teamDescription: '',
          teamType: 'study_group',
          isPublic: false,
          maxMembers: 10,
        });
        loadTeams();
      } else {
        toast.error(response.message || 'Failed to create team');
      }
    } catch (error: any) {
      toast.error('Failed to create team');
    }
  };

  const handleJoinByCode = async () => {
    if (!teamCode.trim()) {
      toast.error('Please enter a team code');
      return;
    }

    try {
      const response = await socialService.joinTeamByCode(teamCode.trim());
      if (response.success) {
        toast.success('Joined team successfully!');
        setShowJoinForm(false);
        setTeamCode('');
        loadTeams();
      } else {
        toast.error(response.message || 'Failed to join team');
      }
    } catch (error: any) {
      toast.error('Failed to join team');
    }
  };

  const handleJoinTeam = async (teamId: string) => {
    try {
      const response = await socialService.joinTeam(teamId);
      if (response.success) {
        toast.success('Joined team successfully!');
        loadTeams();
        if (selectedTeam?.id === teamId) {
          loadTeamMembers(teamId);
        }
      } else {
        toast.error(response.message || 'Failed to join team');
      }
    } catch (error: any) {
      toast.error('Failed to join team');
    }
  };

  const handleLeaveTeam = async (teamId: string) => {
    if (!window.confirm('Are you sure you want to leave this team?')) {
      return;
    }

    try {
      const response = await socialService.leaveTeam(teamId);
      if (response.success) {
        toast.success('Left team successfully');
        loadTeams();
        if (selectedTeam?.id === teamId) {
          setSelectedTeam(null);
          setMembers([]);
        }
      } else {
        toast.error(response.message || 'Failed to leave team');
      }
    } catch (error: any) {
      toast.error('Failed to leave team');
    }
  };

  const isMember = (team: UserTeam): boolean => {
    return members.some((m) => m.userId === user?.id && m.status === 'active');
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="teams-container">
          <div className="loading">Loading teams...</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Teams - LeetCode</title>
        <meta name="description" content="Manage your teams and study groups" />
      </Helmet>

      <Header />

      <div className="teams-container">
        <div className="teams-header">
          <h1>Teams</h1>
          <div className="header-actions">
            <button className="btn-primary" onClick={() => setShowCreateForm(true)}>
              Create Team
            </button>
            <button className="btn-secondary" onClick={() => setShowJoinForm(true)}>
              Join by Code
            </button>
          </div>
        </div>

        {/* Create Team Modal */}
        {showCreateForm && (
          <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Create Team</h2>
              <div className="form-group">
                <label>Team Name *</label>
                <input
                  type="text"
                  value={createFormData.teamName}
                  onChange={(e) => setCreateFormData({ ...createFormData, teamName: e.target.value })}
                  placeholder="Enter team name"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={createFormData.teamDescription || ''}
                  onChange={(e) => setCreateFormData({ ...createFormData, teamDescription: e.target.value })}
                  placeholder="Enter team description"
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label>Team Type</label>
                <select
                  value={createFormData.teamType}
                  onChange={(e) => setCreateFormData({ ...createFormData, teamType: e.target.value as any })}
                >
                  <option value="study_group">Study Group</option>
                  <option value="competition_team">Competition Team</option>
                  <option value="project_team">Project Team</option>
                </select>
              </div>
              <div className="form-group">
                <label>Max Members</label>
                <input
                  type="number"
                  min="2"
                  max="100"
                  value={createFormData.maxMembers}
                  onChange={(e) => setCreateFormData({ ...createFormData, maxMembers: parseInt(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={createFormData.isPublic}
                    onChange={(e) => setCreateFormData({ ...createFormData, isPublic: e.target.checked })}
                  />
                  Public Team
                </label>
              </div>
              <div className="modal-actions">
                <button className="btn-primary" onClick={handleCreateTeam}>
                  Create
                </button>
                <button className="btn-secondary" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Join by Code Modal */}
        {showJoinForm && (
          <div className="modal-overlay" onClick={() => setShowJoinForm(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Join Team by Code</h2>
              <div className="form-group">
                <label>Team Code</label>
                <input
                  type="text"
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                  placeholder="Enter team code"
                  maxLength={8}
                />
              </div>
              <div className="modal-actions">
                <button className="btn-primary" onClick={handleJoinByCode}>
                  Join
                </button>
                <button className="btn-secondary" onClick={() => setShowJoinForm(false)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Teams List */}
        <div className="teams-list">
          {teams.length === 0 ? (
            <div className="empty-state">No teams yet. Create or join a team to get started!</div>
          ) : (
            teams.map((team) => (
              <div key={team.id} className="team-card">
                <div className="team-info">
                  <h3>{team.teamName}</h3>
                  {team.teamDescription && <p className="team-description">{team.teamDescription}</p>}
                  <div className="team-meta">
                    <span>Type: {team.teamType.replace('_', ' ')}</span>
                    <span>Members: {team.currentMembers} / {team.maxMembers}</span>
                    {team.teamCode && <span>Code: {team.teamCode}</span>}
                  </div>
                </div>
                <div className="team-actions">
                  <button
                    className="btn-view"
                    onClick={() => {
                      setSelectedTeam(team);
                      loadTeamMembers(team.id);
                    }}
                  >
                    View Details
                  </button>
                  {selectedTeam?.id === team.id ? (
                    <button
                      className="btn-leave"
                      onClick={() => handleLeaveTeam(team.id)}
                    >
                      Leave
                    </button>
                  ) : (
                    <button
                      className="btn-join"
                      onClick={() => handleJoinTeam(team.id)}
                    >
                      Join
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Team Details Sidebar */}
        {selectedTeam && (
          <div className="team-details-sidebar">
            <div className="sidebar-header">
              <h2>{selectedTeam.teamName}</h2>
              <button className="btn-close" onClick={() => setSelectedTeam(null)}>×</button>
            </div>
            <div className="sidebar-content">
              {selectedTeam.teamDescription && (
                <p className="team-description">{selectedTeam.teamDescription}</p>
              )}
              <div className="team-stats">
                <div className="stat">
                  <span className="stat-label">Type:</span>
                  <span className="stat-value">{selectedTeam.teamType.replace('_', ' ')}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Members:</span>
                  <span className="stat-value">{selectedTeam.currentMembers} / {selectedTeam.maxMembers}</span>
                </div>
                {selectedTeam.teamCode && (
                  <div className="stat">
                    <span className="stat-label">Code:</span>
                    <span className="stat-value">{selectedTeam.teamCode}</span>
                  </div>
                )}
              </div>
              <h3>Members</h3>
              <div className="members-list">
                {members.length === 0 ? (
                  <p className="empty">No members</p>
                ) : (
                  members.map((member) => (
                    <div key={member.id} className="member-item">
                      <div className="member-avatar">
                        {member.userId.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="member-info">
                        <span className="member-id">User {member.userId.substring(0, 8)}...</span>
                        <span className="member-role">{member.role}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default Teams;



