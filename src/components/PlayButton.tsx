interface PlayButtonProps {
  onClick: () => void;
  status: 'idle' | 'loading' | 'speaking' | 'error';
}

export default function PlayButton({ onClick, status }: PlayButtonProps) {
  const isDisabled = status === 'loading';

  return (
    <button
      className={`play-button ${status !== 'idle' ? status : ''}`}
      onClick={onClick}
      disabled={isDisabled}
      title={
        status === 'loading' ? '加载中...' :
        status === 'speaking' ? '播放中...' :
        status === 'error' ? '播放失败，请重试' :
        '朗读'
      }
    >
      {status === 'loading' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinner">
          <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="32" />
        </svg>
      ) : status === 'speaking' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
      ) : status === 'error' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      )}
    </button>
  );
}
