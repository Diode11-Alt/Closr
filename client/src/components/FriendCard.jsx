export default function FriendCard({ user, type, onAccept, onReject, onCancel, onSendRequest, timeAgo }) {
  if (type === 'incoming') {
    return (
      <div className="bg-surface-container-lowest p-5 rounded-xl shadow-[0px_12px_32px_rgba(43,52,55,0.04)] hover:shadow-lg transition-shadow duration-300 flex flex-col border border-outline-variant/10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-full bg-surface-container-high overflow-hidden">
            {user.profilePicture ? (
              <img className="w-full h-full object-cover" src={user.profilePicture} alt={user.username} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary text-xl font-bold">
                {user.username?.[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-bold text-on-surface">{user.username}</h3>
            <p className="text-xs text-on-surface-variant">@{user.username?.toLowerCase()}</p>
          </div>
        </div>
        {user.bio && (
          <p className="text-sm text-on-surface-variant mb-6 line-clamp-2 italic">"{user.bio}"</p>
        )}
        <div className="flex gap-2 mt-auto">
          <button onClick={onAccept} className="flex-1 py-2 bg-primary text-on-primary rounded-lg text-sm font-semibold hover:bg-primary-dim active:scale-95 transition-all">Accept</button>
          <button onClick={onReject} className="flex-1 py-2 bg-secondary-container text-on-secondary-container rounded-lg text-sm font-semibold hover:bg-surface-container-high active:scale-95 transition-all">Ignore</button>
        </div>
      </div>
    );
  }

  if (type === 'outgoing') {
    return (
      <div className="flex items-center justify-between group">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden border-2 border-surface-container-lowest shadow-sm">
            {user.profilePicture ? (
              <img className="w-full h-full object-cover" src={user.profilePicture} alt={user.username} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary text-sm font-bold">
                {user.username?.[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-on-surface">{user.username}</div>
            <div className="text-[10px] text-on-surface-variant">{timeAgo || 'Sent recently'}</div>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="text-on-surface-variant hover:text-error transition-colors p-2 hover:bg-white rounded-lg opacity-0 group-hover:opacity-100"
        >
          <span className="material-symbols-outlined text-sm">cancel</span>
        </button>
      </div>
    );
  }

  // Suggestion card
  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-surface-container-high overflow-hidden">
          {user.profilePicture ? (
            <img className="w-full h-full object-cover" src={user.profilePicture} alt={user.username} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-primary text-sm font-bold">
              {user.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-bold leading-none mb-1">{user.username}</p>
          {user.bio && <p className="text-[10px] text-on-surface-variant">{user.bio}</p>}
        </div>
      </div>
      <button
        onClick={onSendRequest}
        className="p-2 bg-surface-container-high rounded-full hover:bg-primary-container text-on-surface-variant hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-lg">person_add</span>
      </button>
    </div>
  );
}

