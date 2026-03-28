import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import FriendCard from '../components/FriendCard';
import Footer from '../components/Footer';
import api from '../utils/api';

export default function FriendRequests() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  // Listen for real-time friend request notifications
  useEffect(() => {
    if (!socket) return;
    const handleNewRequest = () => loadRequests();
    socket.on('new_friend_request', handleNewRequest);
    return () => socket.off('new_friend_request', handleNewRequest);
  }, [socket]);

  const loadRequests = async () => {
    try {
      const res = await api.get('/friends/requests');
      setIncoming(res.data.incoming);
      setOutgoing(res.data.outgoing);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await api.put(`/friends/accept/${requestId}`);
      loadRequests();
    } catch (err) {
      console.error('Failed to accept:', err);
    }
  };

  const handleReject = async (requestId) => {
    try {
      await api.put(`/friends/reject/${requestId}`);
      loadRequests();
    } catch (err) {
      console.error('Failed to reject:', err);
    }
  };

  const handleCancel = async (requestId) => {
    try {
      await api.delete(`/friends/cancel/${requestId}`);
      loadRequests();
    } catch (err) {
      console.error('Failed to cancel:', err);
    }
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await api.get(`/users/search?q=${query}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      await api.post('/friends/request', { to: userId });
      if (socket) {
        socket.emit('friend_request_sent', { to: userId, from: user });
      }
      setSearchResults(prev => prev.filter(u => u._id !== userId));
      loadRequests();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send request');
    }
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Sent today';
    if (days === 1) return 'Sent yesterday';
    if (days < 7) return `Sent ${days} days ago`;
    return `Sent ${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="pt-24 pb-12 lg:pl-72 px-6 min-h-screen">
      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <header className="mb-10">
          <h1 className="text-3xl font-black text-on-surface tracking-tighter mb-2">Friend Requests</h1>
          <p className="text-on-surface-variant max-w-md">Manage your connections in your digital sanctuary. Connect with intention.</p>
        </header>

        {/* Search Users */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">search</span>
            <input
              className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border border-outline-variant/15 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/60"
              placeholder="Search users to connect..."
              type="text"
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          {searchResults.length > 0 && (
            <div className="mt-4 bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/10 max-w-md space-y-4">
              {searchResults.map(u => (
                <FriendCard key={u._id} user={u} type="suggestion" onSendRequest={() => handleSendRequest(u._id)} />
              ))}
            </div>
          )}
          {searching && <p className="text-sm text-on-surface-variant mt-2">Searching...</p>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Incoming Requests */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Incoming Requests ({incoming.length})
            </h2>
            {loading ? (
              <p className="text-on-surface-variant text-sm">Loading...</p>
            ) : incoming.length === 0 ? (
              <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 text-center">
                <span className="material-symbols-outlined text-on-surface-variant/30 text-4xl mb-2">person_off</span>
                <p className="text-on-surface-variant">No incoming requests right now</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incoming.map(req => (
                  <FriendCard
                    key={req._id}
                    user={req.from}
                    type="incoming"
                    onAccept={() => handleAccept(req._id)}
                    onReject={() => handleReject(req._id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Outgoing Requests */}
          <aside className="lg:col-span-4 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">Sent Requests</h2>
            <div className="bg-surface-container-low rounded-2xl p-6 space-y-6">
              {outgoing.length === 0 ? (
                <p className="text-on-surface-variant text-sm text-center">No sent requests</p>
              ) : (
                outgoing.map(req => (
                  <FriendCard
                    key={req._id}
                    user={req.to}
                    type="outgoing"
                    timeAgo={timeAgo(req.createdAt)}
                    onCancel={() => handleCancel(req._id)}
                  />
                ))
              )}
              {outgoing.length > 0 && (
                <div className="pt-4 border-t border-outline-variant/10">
                  <button className="w-full py-2 text-xs font-bold text-primary uppercase tracking-widest hover:underline text-center">View All Sent</button>
                </div>
              )}
            </div>

            {/* Grow Card */}
            <div className="bg-gradient-to-br from-tertiary-container to-surface-container-high rounded-2xl p-6 relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="font-bold text-on-tertiary-container mb-2">Grow your circle</h3>
                <p className="text-xs text-on-tertiary-container/80 mb-4">Search for users above to find friends on Closr.</p>
                <button
                  onClick={() => document.querySelector('input[placeholder*="Search users"]')?.focus()}
                  className="px-4 py-2 bg-white text-tertiary font-bold text-xs rounded-lg shadow-sm active:scale-95 transition-transform"
                >
                  Find Friends
                </button>
              </div>
              <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-8xl text-tertiary-container group-hover:scale-110 transition-transform duration-500">group_add</span>
            </div>
          </aside>
        </div>

        <Footer />
      </div>
    </div>
  );
}

