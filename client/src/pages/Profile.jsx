import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';
import Footer from '../components/Footer';
import api from '../utils/api';

export default function Profile() {
  const { user, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      setUsername(user.username || '');
    }
  }, [user]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      return alert('Please upload an image file');
    }

    const formData = new FormData();
    formData.append('profilePicture', file);

    try {
      setSaving(true);
      await api.post('/users/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await refreshProfile();
      alert('Profile picture updated!');
    } catch (err) {
      alert(err.response?.data?.error || 'Upload failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/profile', { username, bio });
      await refreshProfile();
      setEditing(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen pt-16">
      <main className="flex-1 lg:ml-64 bg-surface min-h-screen">
        <div className="max-w-4xl mx-auto px-6 md:px-12 py-16">
          {/* Profile Header */}
          <div 
            className="relative group cursor-pointer mx-auto w-fit" 
            onClick={() => fileInputRef.current?.click()}
            title="Click to update profile picture"
          >
            <ProfileCard user={user} isSelf />
            <div className="absolute top-0 right-0 p-2 bg-primary text-on-primary rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity border-2 border-surface">
              <span className="material-symbols-outlined text-sm">photo_camera</span>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*"
            />
          </div>

          {/* Edit / Action Buttons */}
          <div className="flex items-center gap-4 justify-center mt-8">
            <button
              onClick={() => setEditing(!editing)}
              className="px-8 py-3 bg-gradient-to-br from-primary to-primary-dim text-on-primary rounded-full font-semibold shadow-[0px_8px_20px_rgba(0,90,194,0.15)] hover:shadow-[0px_12px_24px_rgba(0,90,194,0.25)] transition-all active:scale-95 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">{editing ? 'close' : 'edit'}</span>
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="mt-8 bg-surface-container-lowest p-8 rounded-3xl shadow-[0px_12px_32px_rgba(43,52,55,0.03)] border border-outline-variant/10 max-w-lg mx-auto">
              <h3 className="text-lg font-bold mb-6">Edit Profile</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-on-surface mb-2">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-on-surface mb-2">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/20 rounded-xl text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                    placeholder="Tell your friends about yourself..."
                  />
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-3 bg-primary text-on-primary rounded-xl font-bold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Bento Cards */}
          <div className="grid grid-cols-12 gap-6 mt-20">
            {/* Bio Card */}
            <div className="col-span-12 md:col-span-7 bg-surface-container-lowest p-8 rounded-3xl shadow-[0px_12px_32px_rgba(43,52,55,0.03)] border border-outline-variant/10">
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 mb-4">About {user?.username}</h4>
              <p className="text-lg text-on-surface leading-relaxed italic">
                {user?.bio ? `"${user.bio}"` : '"No bio yet. Edit your profile to share something about yourself."'}
              </p>
              <div className="mt-8 flex gap-6">
                <div>
                  <span className="block text-2xl font-black text-primary">{user?.friends?.length || 0}</span>
                  <span className="text-xs font-medium text-on-surface-variant">Connections</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-primary">{user?.friends?.length || 0}</span>
                  <span className="text-xs font-medium text-on-surface-variant">Inner Circle</span>
                </div>
              </div>
            </div>

            {/* Status Card */}
            <div className="col-span-12 md:col-span-5 bg-surface-container-low p-8 rounded-3xl flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 mb-6">Member Since</h4>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">calendar_today</span>
                  <span className="text-xl font-semibold text-on-surface">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : 'Recently'}
                  </span>
                </div>
              </div>
              <div className="mt-8 flex items-center gap-2 text-on-surface-variant">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-sm font-medium">Available for a quiet chat</span>
              </div>
            </div>

            {/* Privacy Card */}
            <div className="col-span-12 bg-surface-container-lowest p-8 rounded-3xl shadow-[0px_12px_32px_rgba(43,52,55,0.03)] border border-outline-variant/10 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-primary-container/30 rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-3xl">verified_user</span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-on-surface">Privacy-First Profile</h4>
                  <p className="text-on-surface-variant">Your timeline and media are private, fostering deeper 1-on-1 connections.</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant/30 text-4xl">lock_open</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-24 text-center">
            <p className="text-on-surface-variant/40 text-sm font-medium tracking-wide">END OF PUBLIC PROFILE</p>
            <div className="w-px h-12 bg-gradient-to-b from-outline-variant/20 to-transparent mx-auto mt-4"></div>
          </div>

          <Footer />
        </div>
      </main>
    </div>
  );
}

