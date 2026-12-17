// SVG icon sprite as React components — mirrors the HTML #i-* symbols
export function Icon({ name, className = '', style }) {
  const icons = {
    grid:     <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    file:     <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></>,
    gallery:  <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 18 5-5 4 3 3-3 4 5"/></>,
    users:    <><circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14.2a4.6 4.6 0 0 1 3.5 4.5"/></>,
    image:    <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 18 5.5-5.5L13 16l2.5-2.5L20 18"/></>,
    chart:    <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19 14.8a1.6 1.6 0 0 0 .3 1.8l.2.2-2.7 2.7-.2-.2a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.3h-3.7v-.3a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.2.2-2.7-2.7.2-.2a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3v-3.7h.3a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.2-.2 2.7-2.7.2.2a1.6 1.6 0 0 0 1.8.3 1.6 1.6 0 0 0 1-1.5V3h3.7v.3a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.2-.2 2.7 2.7-.2.2a1.6 1.6 0 0 0-.3 1.8 1.6 1.6 0 0 0 1.5 1h.3v3.7h-.3a1.6 1.6 0 0 0-1.5 1Z"/></>,
    search:   <><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></>,
    bell:     <><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    plus:     <><path d="M12 5v14M5 12h14"/></>,
    chevron:  <><path d="m9 18 6-6-6-6"/></>,
    arrow:    <><path d="M5 12h13M13 6l6 6-6 6"/></>,
    more:     <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
    menu:     <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    panelLeft:<><rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M9 5v14"/></>,
    signout:  <><path d="M10 5H5v14h5"/><path d="M13 8l4 4-4 4M9 12h8"/></>,
    close:    <><path d="m6 6 12 12M18 6 6 18"/></>,
    check:    <><path d="m5 12 4.5 4.5L19 7"/></>,
    spark:    <><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/></>,
    upload:   <><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></>,
    filter:   <><path d="M4 6h16M7 12h10M10 18h4"/></>,
    edit:     <><path d="m4 20 4.2-1 10.3-10.3-3.2-3.2L5 15.8zM13.8 7l3.2 3.2"/></>,
    archive:  <><path d="M4 7h16v13H4zM3 4h18v3H3zM10 12h4"/></>,
    trash:    <><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/></>,
    eye:      <><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
    log:      <><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></>,
    role:     <><circle cx="12" cy="8" r="3"/><path d="M6 20a6 6 0 0 1 12 0M19 5v4M17 7h4"/></>,
    command:  <><path d="M9 7V5a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v14a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/></>,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name] ?? null}
    </svg>
  );
}
