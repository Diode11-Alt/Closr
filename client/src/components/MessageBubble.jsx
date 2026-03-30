export default function MessageBubble({ message, isOwn, senderImage, senderName }) {
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isOwn) {
    return (
      <div className="flex flex-col items-end gap-1 ml-auto max-w-[80%]">
        <div className="message-gradient text-on-primary px-4 py-3 rounded-xl rounded-br-sm shadow-md">
          <p className="text-sm leading-relaxed">{message.text}</p>
        </div>
        <div className="flex items-center gap-1.5 mr-1">
          <span className="text-[10px] text-on-surface-variant">{time}</span>
          <span className="material-symbols-outlined text-primary text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            {message.read ? 'done_all' : 'done'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 max-w-[80%]">
      <div className="w-8 h-8 rounded-full overflow-hidden mt-auto shrink-0">
        {senderImage ? (
          <img alt={senderName} className="w-full h-full object-cover" src={senderImage} />
        ) : (
          <div className="w-full h-full bg-surface-container-high flex items-center justify-center text-primary text-xs font-bold">
            {senderName?.[0]?.toUpperCase() || '?'}
          </div>
        )}
      </div>
      <div>
        <div className="bg-secondary-container text-on-secondary-container px-4 py-3 rounded-xl rounded-bl-sm shadow-sm">
          <p className="text-sm leading-relaxed">{message.text}</p>
        </div>
        <span className="text-[10px] text-on-surface-variant mt-1 ml-1">{time}</span>
      </div>
    </div>
  );
}

