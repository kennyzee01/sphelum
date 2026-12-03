/** Shown while an admin previews drafts: says so, and offers the way out to the live page. */
export function PreviewBar() {
  const live = () => {
    const url = new URL(location.href);
    url.searchParams.delete('preview');
    location.href = url.toString();
  };
  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 16,
        zIndex: 2147483000,
        translate: '-50% 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '8px 8px 8px 14px',
        background: '#111',
        color: '#f5f3ec',
        font: '600 11.5px/1 var(--font-mono, monospace)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        boxShadow: '0 10px 30px rgb(0 0 0 / 0.35)',
      }}
    >
      <span style={{ width: 8, height: 8, background: '#f4d84b' }} aria-hidden="true" />
      Preview · drafts shown
      <button
        type="button"
        onClick={live}
        style={{ border: 0, padding: '8px 10px', background: '#f4d84b', color: '#111', font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', cursor: 'pointer' }}
      >
        See the live site
      </button>
    </div>
  );
}
