export default function StoryCircle({ name, image, isAdd, hasStory }) {
  if (isAdd) {
    return (
      <div className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group">
        <div className="h-16 w-16 rounded-full border-2 border-dashed border-outline-variant flex items-center justify-center bg-surface-container-low group-hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-primary">add</span>
        </div>
        <span className="text-xs text-on-surface-variant font-medium">Add Story</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer">
      <div className={`h-16 w-16 rounded-full p-[2px] ${hasStory ? 'bg-gradient-to-tr from-primary to-primary-container' : 'bg-surface-container-high'}`}>
        <div className="h-full w-full rounded-full border-2 border-surface overflow-hidden bg-surface-container-low">
          {image ? (
            <img alt={`${name}'s story`} className="w-full h-full object-cover" src={image} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-primary font-bold text-lg">
              {name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
        </div>
      </div>
      <span className="text-xs text-on-surface font-medium">{name}</span>
    </div>
  );
}

