/**
 * User Management Page
 * 
 * Users list with filters, user details, suspend/ban actions
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { adminService } from '@/services/adminService';
import { UserWarning } from '@/types/admin';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './AdminUserManagement.css';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  accountStatus: string;
  createdAt: Date;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [warnings, setWarnings] = useState<UserWarning[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showSuspendModal, setShowSuspendModal] = useState<boolean>(false);
  const [showBanModal, setShowBanModal] = useState<boolean>(false);
  const [suspendReason, setSuspendReason] = useState<string>('');
  const [banReason, setBanReason] = useState<string>('');

  useEffect(() => {
    // In a real app, you'd fetch users from an API
    // For now, we'll use a placeholder
    setLoading(false);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      loadUserWarnings(selectedUser.id);
    }
  }, [selectedUser]);

  const loadUserWarnings = async (userId: string) => {
    try {
      const response = await adminService.getUserWarnings(userId);
      if (response.success && response.data) {
        setWarnings(response.data);
      }
    } catch (error) {
      console.error('Failed to load warnings:', error);
    }
  };

  const handleSuspend = async () => {
    if (!selectedUser || !suspendReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    try {
      const response = await adminService.suspendUser(selectedUser.id, suspendReason);
      if (response.success) {
        toast.success('User suspended successfully');
        setShowSuspendModal(false);
        setSuspendReason('');
        // Refresh user list
      } else {
        toast.error(response.message || 'Failed to suspend user');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to suspend user');
    }
  };

  const handleBan = async () => {
    if (!selectedUser || !banReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    try {
      const response = await adminService.banUser(selectedUser.id, banReason);
      if (response.success) {
        toast.success('User banned successfully');
        setShowBanModal(false);
        setBanReason('');
        // Refresh user list
      } else {
        toast.error(response.message || 'Failed to ban user');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to ban user');
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>User Management - Admin Panel - LeetCode</title>
        <meta name="description" content="Manage users, view activity, and take moderation actions" />
      </Helmet>

      <div className="admin-user-management">
        <div className="admin-user-management-header">
          <h1>User Management</h1>
          <div className="admin-user-filters">
            <input
              type="text"
              placeholder="Search users..."
              className="admin-user-search"
            />
            <select className="admin-user-filter">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="banned">Banned</option>
            </select>
          </div>
        </div>

        <div className="admin-user-management-content">
          <div className="admin-user-list">
            <div className="admin-user-list-header">
              <div className="admin-user-list-col">Email</div>
              <div className="admin-user-list-col">Name</div>
              <div className="admin-user-list-col">Status</div>
              <div className="admin-user-list-col">Joined</div>
              <div className="admin-user-list-col">Actions</div>
            </div>

            {loading ? (
              <div className="admin-user-loading">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="admin-user-empty">
                <p>No users found. User list API integration needed.</p>
              </div>
            ) : (
              users.map((user) => (
                <div
                  key={user.id}
                  className={`admin-user-item ${selectedUser?.id === user.id ? 'selected' : ''}`}
                  onClick={() => setSelectedUser(user)}
                >
                  <div className="admin-user-list-col">{user.email}</div>
                  <div className="admin-user-list-col">{user.firstName} {user.lastName}</div>
                  <div className="admin-user-list-col">
                    <span className={`admin-user-status admin-user-status-${user.accountStatus}`}>
                      {user.accountStatus}
                    </span>
                  </div>
                  <div className="admin-user-list-col">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                  <div className="admin-user-list-col">
                    <button
                      className="admin-user-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUser(user);
                        setShowSuspendModal(true);
                      }}
                    >
                      Suspend
                    </button>
                    <button
                      className="admin-user-action-btn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUser(user);
                        setShowBanModal(true);
                      }}
                    >
                      Ban
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedUser && (
            <div className="admin-user-details">
              <h2>User Details</h2>
              <div className="admin-user-details-content">
                <div className="admin-user-detail-item">
                  <label>Email:</label>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="admin-user-detail-item">
                  <label>Name:</label>
                  <span>{selectedUser.firstName} {selectedUser.lastName}</span>
                </div>
                <div className="admin-user-detail-item">
                  <label>Status:</label>
                  <span className={`admin-user-status admin-user-status-${selectedUser.accountStatus}`}>
                    {selectedUser.accountStatus}
                  </span>
                </div>
                <div className="admin-user-detail-item">
                  <label>Joined:</label>
                  <span>{new Date(selectedUser.createdAt).toLocaleString()}</span>
                </div>

                <div className="admin-user-warnings">
                  <h3>Warnings ({warnings.length})</h3>
                  {warnings.length === 0 ? (
                    <p className="admin-user-no-warnings">No warnings</p>
                  ) : (
                    <div className="admin-user-warnings-list">
                      {warnings.map((warning) => (
                        <div key={warning.id} className="admin-user-warning-item">
                          <div className="admin-user-warning-header">
                            <span className={`admin-user-warning-type admin-user-warning-type-${warning.warningType}`}>
                              {warning.warningType}
                            </span>
                            <span className="admin-user-warning-date">
                              {new Date(warning.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="admin-user-warning-reason">{warning.warningReason}</div>
                          {warning.warningDescription && (
                            <div className="admin-user-warning-description">{warning.warningDescription}</div>
                          )}
                          {warning.expiresAt && (
                            <div className="admin-user-warning-expires">
                              Expires: {new Date(warning.expiresAt).toLocaleString()}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suspend Modal */}
        {showSuspendModal && selectedUser && (
          <div className="admin-modal-overlay" onClick={() => setShowSuspendModal(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <h2>Suspend User</h2>
              <p>Suspend user: <strong>{selectedUser.email}</strong></p>
              <div className="admin-modal-form">
                <label>Reason:</label>
                <textarea
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="Enter reason for suspension..."
                  rows={4}
                />
              </div>
              <div className="admin-modal-actions">
                <Button variant="outline" onClick={() => setShowSuspendModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSuspend}>
                  Suspend User
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Ban Modal */}
        {showBanModal && selectedUser && (
          <div className="admin-modal-overlay" onClick={() => setShowBanModal(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <h2>Ban User</h2>
              <p>Ban user: <strong>{selectedUser.email}</strong></p>
              <div className="admin-modal-form">
                <label>Reason:</label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Enter reason for ban..."
                  rows={4}
                />
              </div>
              <div className="admin-modal-actions">
                <Button variant="outline" onClick={() => setShowBanModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleBan} className="danger">
                  Ban User
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default UserManagement;



