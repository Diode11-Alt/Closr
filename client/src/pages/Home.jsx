import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StoryCircle from '../components/StoryCircle';
import Footer from '../components/Footer';
import api from '../utils/api';

export default function Home() {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    try {
      const res = await api.get('/friends/list');
      setFriends(res.data);
    } catch (err) {
      console.error('Failed to load friends:', err);
    }
  };

  const onlineFriends = friends.filter(f => onlineUsers.includes(f._id));

  return (
    <div className="flex pt-16 min-h-screen">
      {/* Main Content */}
      <main className="flex-1 lg:ml-64 xl:mr-80 p-6 flex flex-col items-center">
        {/* Story Bar */}
        <div className="w-full max-w-2xl overflow-x-auto custom-scrollbar flex items-center gap-4 py-4 mb-8">
          <StoryCircle isAdd />
          {friends.slice(0, 5).map(friend => (
            <StoryCircle
              key={friend._id}
              name={friend.username}
              image={friend.profilePicture}
              hasStory
            />
          ))}
          {friends.length === 0 && (
            <>
              <StoryCircle name="Elena" hasStory />
              <StoryCircle name="Marcus" hasStory />
              <StoryCircle name="David" hasStory />
              <StoryCircle name="Sarah" hasStory />
            </>
          )}
        </div>

        {/* Main Feed */}
        <div className="w-full max-w-2xl mt-10">
          <div className="relative bg-surface-container-lowest rounded-3xl p-12 overflow-hidden shadow-[0px_12px_32px_rgba(43,52,55,0.04)] text-center border border-outline-variant/10">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 bg-primary-container rounded-3xl flex items-center justify-center mb-8 rotate-3 transition-transform hover:rotate-0 cursor-default">
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>forum</span>
              </div>
              <h2 className="text-3xl font-bold text-on-surface tracking-tight mb-4">Your Sanctuary Awaits</h2>
              <p className="text-on-surface-variant text-lg leading-relaxed max-w-md mx-auto mb-10">
                The feed is quiet because we prioritize intention over noise. Start a conversation or find your close ones to begin.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/friends" className="px-8 py-3 bg-primary text-on-primary rounded-full font-bold shadow-md hover:scale-[1.02] active:scale-95 transition-all">
                  Connect with Friends
                </Link>
                <button className="px-8 py-3 bg-surface-container-high text-on-surface font-bold rounded-full hover:bg-surface-container-highest transition-all">
                  Learn about Privacy
                </button>
              </div>
            </div>
          </div>

          {/* Feed Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
            <div className="bg-surface-container-low/50 rounded-2xl p-6 border border-outline-variant/10 flex flex-col">
              <span className="material-symbols-outlined text-primary mb-4">encrypted</span>
              <h3 className="font-bold text-lg mb-2">End-to-End</h3>
              <p className="text-on-surface-variant text-sm mb-4">Every interaction is encrypted. Only you and your friends can see what's shared here.</p>
              <a className="text-primary text-xs font-bold uppercase tracking-wider mt-auto" href="#">Details</a>
            </div>
            <div className="bg-surface-container-low/50 rounded-2xl p-6 border border-outline-variant/10 flex flex-col">
              <span className="material-symbols-outlined text-primary mb-4">auto_awesome</span>
              <h3 className="font-bold text-lg mb-2">Ad-Free Feed</h3>
              <p className="text-on-surface-variant text-sm mb-4">No algorithms, no ads. Just chronological updates from the people you care about.</p>
              <a className="text-primary text-xs font-bold uppercase tracking-wider mt-auto" href="#">About Us</a>
            </div>
          </div>
        </div>

        <Footer />
      </main>

      {/* Right Sidebar */}
      <aside className="hidden xl:flex flex-col p-6 w-80 fixed right-0 top-16 h-[calc(100vh-64px)] bg-surface border-l border-outline-variant/15">
        {/* Mutual Friends */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-on-surface">Mutual Friends</h3>
            <Link to="/friends" className="text-primary text-xs font-bold">See All</Link>
          </div>
          <div className="space-y-4">
            {friends.slice(0, 3).map(friend => (
              <div key={friend._id} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-surface-container-high overflow-hidden">
                    {friend.profilePicture ? (
                      <img className="w-full h-full object-cover" src={friend.profilePicture} alt={friend.username} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary font-bold">
                        {friend.username?.[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-none mb-1">{friend.username}</p>
                    <p className="text-[10px] text-on-surface-variant">{friend.bio || 'Closr user'}</p>
                  </div>
                </div>
                <Link to="/messages" className="p-2 bg-surface-container-high rounded-full hover:bg-primary-container text-on-surface-variant hover:text-primary transition-colors">
                  <span className="material-symbols-outlined text-lg">chat_bubble</span>
                </Link>
              </div>
            ))}
            {friends.length === 0 && (
              <p className="text-sm text-on-surface-variant text-center py-4">Add friends to see them here</p>
            )}
          </div>
        </div>

        {/* Online Now */}
        <div className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-on-surface">Online Now</h3>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] text-on-surface-variant font-medium">{onlineFriends.length} Active</span>
            </div>
          </div>
          <div className="space-y-4">
            {onlineFriends.map(friend => (
              <Link key={friend._id} to="/messages" className="flex items-center gap-3 p-2 hover:bg-surface-container-low rounded-xl transition-colors cursor-pointer">
                <div className="relative">
                  <div className="h-10 w-10 rounded-full overflow-hidden border border-outline-variant/15">
                    {friend.profilePicture ? (
                      <img className="w-full h-full object-cover" src={friend.profilePicture} alt={friend.username} />
                    ) : (
                      <div className="w-full h-full bg-surface-container-high flex items-center justify-center text-primary font-bold">
                        {friend.username?.[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-surface rounded-full"></div>
                </div>
                <div>
                  <p className="text-sm font-bold leading-none mb-1">{friend.username}</p>
                  <p className="text-[10px] text-on-surface-variant">Active now</p>
                </div>
              </Link>
            ))}
            {onlineFriends.length === 0 && (
              <p className="text-sm text-on-surface-variant text-center py-4">No friends online</p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

