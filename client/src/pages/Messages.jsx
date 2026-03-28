import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessageBubble from '../components/MessageBubble';
import Footer from '../components/Footer';
import api from '../utils/api';

export default function Messages() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  // Listen for real-time messages
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      // Update active chat messages
      if (activeChat && (message.sender._id === activeChat._id || message.receiver._id === activeChat._id)) {
        setMessages(prev => [...prev, message]);
      }
      // Refresh conversations list
      loadConversations();
    };

    const handleMessageSent = (message) => {
      setMessages(prev => [...prev, message]);
      loadConversations();
    };

    const handleTyping = ({ userId, username }) => {
      if (activeChat && userId === activeChat._id) {
        setTypingUser(username);
      }
    };

    const handleStopTyping = ({ userId }) => {
      if (activeChat && userId === activeChat._id) {
        setTypingUser(null);
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('message_sent', handleMessageSent);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('message_sent', handleMessageSent);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [socket, activeChat]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const res = await api.get('/messages');
      setConversations(res.data);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (friendId) => {
    try {
      const res = await api.get(`/messages/${friendId}`);
      setMessages(res.data.messages);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const openChat = async (friend) => {
    setActiveChat(friend);
    await loadMessages(friend._id);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    if (socket) {
      socket.emit('send_message', {
        receiver: activeChat._id,
        text: newMessage.trim()
      });
      socket.emit('stop_typing', { receiver: activeChat._id });
    }

    setNewMessage('');
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (socket && activeChat) {
      socket.emit('typing', { receiver: activeChat._id, username: user.username });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { receiver: activeChat._id });
      }, 2000);
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (diff < 172800000) return 'Yesterday';
    return d.toLocaleDateString([], { weekday: 'short' });
  };

  const filteredConversations = conversations.filter(c =>
    c.friend?.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isOnline = (userId) => onlineUsers.includes(userId);

  return (
    <div className="pt-16 lg:pl-64 h-screen flex">
      {/* Conversation List */}
      <section className={`w-full md:w-80 lg:w-96 flex flex-col bg-surface-container-low border-r border-outline-variant/10 ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight text-on-surface mb-4">Conversations</h1>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">search</span>
            <input
              className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border-none rounded-full text-sm focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-variant/60"
              placeholder="Search conversations..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1 custom-scrollbar">
          {loading && (
            <div className="text-center py-8 text-on-surface-variant text-sm">Loading...</div>
          )}
          {!loading && filteredConversations.length === 0 && (
            <div className="text-center py-8 text-on-surface-variant text-sm">
              {conversations.length === 0 ? 'No conversations yet. Message a friend to start!' : 'No matching conversations'}
            </div>
          )}
          {filteredConversations.map((conv) => (
            <div
              key={conv.friend._id}
              onClick={() => openChat(conv.friend)}
              className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all mx-2 ${
                activeChat?._id === conv.friend._id
                  ? 'bg-surface-container-lowest shadow-sm'
                  : 'hover:bg-surface-container-high'
              }`}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  {conv.friend.profilePicture ? (
                    <img className="w-full h-full object-cover" src={conv.friend.profilePicture} alt={conv.friend.username} />
                  ) : (
                    <div className="w-full h-full bg-primary-container flex items-center justify-center text-primary font-bold">
                      {conv.friend.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                {isOnline(conv.friend._id) && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline">
                  <h4 className="text-sm font-semibold text-on-surface truncate">{conv.friend.username}</h4>
                  <span className="text-[10px] text-on-surface-variant/70">{formatTime(conv.lastMessage?.createdAt)}</span>
                </div>
                <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-primary font-medium' : 'text-on-surface-variant'}`}>
                  {conv.lastMessage?.sender?._id === user._id ? 'You: ' : ''}
                  {conv.lastMessage?.text || 'Start chatting!'}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-[10px] text-on-primary font-bold">{conv.unreadCount}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Active Chat Window */}
      {activeChat ? (
        <section className="flex-1 flex flex-col bg-surface relative">
          {/* Chat Header */}
          <header className="glass-header h-16 flex items-center justify-between px-6 border-b border-outline-variant/10 shrink-0 sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveChat(null)} className="md:hidden p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full">
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <div className="relative">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  {activeChat.profilePicture ? (
                    <img className="w-full h-full object-cover" src={activeChat.profilePicture} alt={activeChat.username} />
                  ) : (
                    <div className="w-full h-full bg-primary-container flex items-center justify-center text-primary font-bold">
                      {activeChat.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                {isOnline(activeChat._id) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-surface-container-lowest rounded-full"></div>
                )}
              </div>
              <div>
                <h2 className="text-sm font-bold text-on-surface leading-tight">{activeChat.username}</h2>
                <span className={`text-[11px] font-medium ${isOnline(activeChat._id) ? 'text-emerald-600' : 'text-on-surface-variant'}`}>
                  {isOnline(activeChat._id) ? 'Online now' : 'Offline'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-all">
                <span className="material-symbols-outlined">call</span>
              </button>
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-all">
                <span className="material-symbols-outlined">videocam</span>
              </button>
              <button className="p-2 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-all">
                <span className="material-symbols-outlined">info</span>
              </button>
            </div>
          </header>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col custom-scrollbar">
            <div className="flex justify-center">
              <span className="bg-surface-container-high text-on-surface-variant text-[10px] px-3 py-1 rounded-full font-medium uppercase tracking-wider">
                Conversation Start
              </span>
            </div>
            {messages.map((msg) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                isOwn={msg.sender?._id === user._id || msg.sender === user._id}
                senderImage={msg.sender?.profilePicture || activeChat.profilePicture}
                senderName={msg.sender?.username || activeChat.username}
              />
            ))}
            {typingUser && (
              <div className="flex gap-2 items-center text-on-surface-variant/60 animate-pulse">
                <span className="text-xs font-medium">{typingUser} is typing</span>
                <div className="flex gap-0.5">
                  <div className="w-1 h-1 bg-current rounded-full"></div>
                  <div className="w-1 h-1 bg-current rounded-full"></div>
                  <div className="w-1 h-1 bg-current rounded-full"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <footer className="p-6 bg-surface shrink-0">
            <form onSubmit={sendMessage} className="flex items-center gap-3 bg-surface-container-lowest border border-outline-variant/15 p-2 pr-2 pl-4 rounded-full shadow-[0px_4px_20px_rgba(0,0,0,0.02)]">
              <button type="button" className="text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">add_circle</span>
              </button>
              <button type="button" className="text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">attach_file</span>
              </button>
              <input
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2"
                placeholder="Type a message..."
                type="text"
                value={newMessage}
                onChange={handleTyping}
              />
              <button type="button" className="p-2.5 text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">sentiment_satisfied</span>
              </button>
              <button
                type="submit"
                className="w-10 h-10 flex items-center justify-center bg-primary text-on-primary rounded-full shadow-lg active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
              </button>
            </form>
          </footer>
        </section>
      ) : (
        <section className="hidden md:flex flex-1 flex-col bg-surface items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-primary-container rounded-3xl flex items-center justify-center mb-6 mx-auto">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
            </div>
            <h2 className="text-2xl font-bold text-on-surface mb-2">Select a Conversation</h2>
            <p className="text-on-surface-variant">Choose a friend to start messaging</p>
          </div>
          <Footer />
        </section>
      )}
    </div>
  );
}

