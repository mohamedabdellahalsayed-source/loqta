export function AuthPanel() {
  return (
    <aside className="panel" aria-hidden="true">
      <img
        src="/images/laqta-banner.png"
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center top',
          zIndex: 0,
        }}
      />
    </aside>
  );
}

