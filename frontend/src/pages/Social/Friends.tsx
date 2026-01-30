/**
 * Friends Page
 * 
 * Displays friends list, friend requests, and friend activity
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { socialService } from '@/services/socialService';
import { UserFriend } from '@/types/social';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './Friends.css';

const Friends: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [friends, setFriends] = useState<UserFriend[]>([]);
  const [requests, setRequests] = useState<UserFriend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [friendIdInput, setFriendIdInput] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [friendsResponse, requestsResponse] = await Promise.all([
        socialService.getFriends(),
        socialService.getFriendRequests(),
      ]);

      if (friendsResponse.success && friendsResponse.data) {
        setFriends(friendsResponse.data);
      }

      if (requestsResponse.success && requestsResponse.data) {
        setRequests(requestsResponse.data);
      }
    } catch (error: any) {
      toast.error('Failed to load friends data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendRequest = async () => {
    if (!friendIdInput.trim()) {
      toast.error('Please enter a user ID');
      return;
    }

    try {
      const response = await socialService.sendFriendRequest(friendIdInput.trim());
      if (response.success) {
        toast.success('Friend request sent!');
        setFriendIdInput('');
        loadData();
      } else {
        toast.error(response.message || 'Failed to send friend request');
      }
    } catch (error: any) {
      toast.error('Failed to send friend request');
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      const response = await socialService.acceptFriendRequest(requestId);
      if (response.success) {
        toast.success('Friend request accepted!');
        loadData();
      } else {
        toast.error(response.message || 'Failed to accept friend request');
      }
    } catch (error: any) {
      toast.error('Failed to accept friend request');
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    if (!window.confirm('Are you sure you want to remove this friend?')) {
      return;
    }

    try {
      const response = await socialService.removeFriend(friendId);
      if (response.success) {
        toast.success('Friend removed');
        loadData();
      } else {
        toast.error(response.message || 'Failed to remove friend');
      }
    } catch (error: any) {
      toast.error('Failed to remove friend');
    }
  };

  const getFriendId = (friendship: UserFriend): string => {
    // Return the other user's ID (not the current user's)
    return friendship.userId === user?.id ? friendship.friendId : friendship.userId;
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="friends-container">
          <div className="loading">Loading friends...</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Friends - LeetCode</title>
        <meta name="description" content="Manage your friends and friend requests" />
      </Helmet>

      <Header />

      <div className="friends-container">
        <div className="friends-header">
          <h1>Friends</h1>
        </div>

        {/* Add Friend Section */}
        <div className="add-friend-section">
          <h2>Add Friend</h2>
          <div className="add-friend-form">
            <input
              type="text"
              placeholder="Enter user ID"
              value={friendIdInput}
              onChange={(e) => setFriendIdInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendRequest()}
            />
            <button onClick={handleSendRequest}>Send Request</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveTab('friends')}
          >
            Friends ({friends.length})
          </button>
          <button
            className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            Requests ({requests.length})
          </button>
        </div>

        {/* Friends List */}
        {activeTab === 'friends' && (
          <div className="friends-list">
            {friends.length === 0 ? (
              <div className="empty-state">No friends yet. Send friend requests to get started!</div>
            ) : (
              friends.map((friendship) => {
                const friendId = getFriendId(friendship);
                return (
                  <div key={friendship.id} className="friend-card">
                    <div className="friend-info">
                      <div className="friend-avatar">
                        {friendId.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="friend-details">
                        <h3>User {friendId.substring(0, 8)}...</h3>
                        <p className="friend-meta">
                          Friends since {new Date(friendship.acceptedAt || '').toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveFriend(friendId)}
                    >
                      Remove
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Friend Requests */}
        {activeTab === 'requests' && (
          <div className="requests-list">
            {requests.length === 0 ? (
              <div className="empty-state">No pending friend requests</div>
            ) : (
              requests.map((request) => {
                const requesterId = request.userId;
                return (
                  <div key={request.id} className="request-card">
                    <div className="request-info">
                      <div className="request-avatar">
                        {requesterId.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="request-details">
                        <h3>User {requesterId.substring(0, 8)}...</h3>
                        <p className="request-meta">
                          Sent {new Date(request.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="request-actions">
                      <button
                        className="btn-accept"
                        onClick={() => handleAcceptRequest(request.id)}
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default Friends;



