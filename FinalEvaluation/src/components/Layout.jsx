import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MusicPlayer from './MusicPlayer';

export default function Layout({
  children,
  showQuotes = false,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  showPlayer = false,
  playerDefaultTitle,
  playerDefaultArtist,
  sidebarVariant = 'default',
  roleBadge = null,
}) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 900);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem('sonicflow_sidebar_collapsed') === 'true'
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    if (!isMobile && sidebarCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }

    return () => {
      document.body.classList.remove('sidebar-open');
      document.body.classList.remove('sidebar-collapsed');
    };
  }, [isMobile, sidebarOpen, sidebarCollapsed]);

  const toggleSidebar = () => {
    if (isMobile) {
      setSidebarOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => {
        const next = !prev;
        localStorage.setItem('sonicflow_sidebar_collapsed', String(next));
        return next;
      });
    }
  };

  const toggleIcon = isMobile
    ? sidebarOpen
      ? '✕'
      : '☰'
    : sidebarCollapsed
    ? '⇥'
    : '☰';

  return (
    <>
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />
      <div className="background-orb orb-three" />

      <div
        className="sidebar-backdrop"
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar
        variant={sidebarVariant}
        onNavClick={() => {
          if (isMobile) setSidebarOpen(false);
        }}
      />

      <main className="main-content">
        <Topbar
          showQuotes={showQuotes}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          onToggleSidebar={toggleSidebar}
          toggleIcon={toggleIcon}
          roleBadge={roleBadge}
        />

        {children}
      </main>

      {showPlayer && (
        <MusicPlayer
          defaultTitle={playerDefaultTitle}
          defaultArtist={playerDefaultArtist}
        />
      )}
    </>
  );
}
