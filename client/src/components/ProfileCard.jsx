export default function ProfileCard({ user, isSelf }) {
  return (
    <div className="flex flex-col items-center text-center space-y-8">
      {/* Large Profile Picture */}
      <div className="relative group">
        <div className="absolute inset-0 bg-primary-container/20 rounded-full blur-2xl group-hover:blur-3xl transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
        {user?.profilePicture ? (
          <img alt={user.username} className="relative w-48 h-48 rounded-full object-cover shadow-2xl border-4 border-surface-container-lowest" src={user.profilePicture} />
        ) : (
          <div className="relative w-48 h-48 rounded-full shadow-2xl border-4 border-surface-container-lowest bg-primary-container flex items-center justify-center">
            <span className="text-6xl font-black text-primary">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
          </div>
        )}
      </div>

      {/* User Identity */}
      <div className="space-y-4 max-w-lg">
        <h1 className="text-4xl font-black text-on-surface tracking-tighter">{user?.username || 'User'}</h1>
        {user?.bio && (
          <p className="text-xl text-on-surface-variant font-medium leading-relaxed">{user.bio}</p>
        )}
      </div>

      {/* Action Buttons */}
      {!isSelf && (
        <div className="flex items-center gap-4 pt-4">
          <button className="px-8 py-3 bg-gradient-to-br from-primary to-primary-dim text-on-primary rounded-full font-semibold shadow-[0px_8px_20px_rgba(0,90,194,0.15)] hover:shadow-[0px_12px_24px_rgba(0,90,194,0.25)] transition-all active:scale-95 flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            Add Friend
          </button>
          <button className="px-8 py-3 bg-surface-container-lowest text-primary border border-outline-variant/15 rounded-full font-semibold shadow-sm hover:bg-surface-container-low transition-all active:scale-95 flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
            Message
          </button>
        </div>
      )}
    </div>
  );
}

