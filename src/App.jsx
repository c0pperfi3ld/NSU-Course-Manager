import { useState, useEffect, useCallback, useRef } from 'react';
import useAppStore from './store/useAppStore';
import Sidebar from './components/Sidebar';
import CourseDetail from './components/CourseDetail';
import Dashboard from './components/Dashboard';
import Faculty from './components/Faculty';
import RoutineMaker from './components/RoutineMaker';
import RoomTracker from './components/RoomTracker';
import SettingsPanel from './components/SettingsPanel';
import ContextMenu from './components/ContextMenu';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const settings = useAppStore(s => s.settings);
  const loadData = useAppStore(s => s.loadData);
  const loadSettings = useAppStore(s => s.loadSettings);
  const getSerializableData = useAppStore(s => s.getSerializableData);
  const courses = useAppStore(s => s.courses);
  const faculty = useAppStore(s => s.faculty);
  const routines = useAppStore(s => s.routines);
  const addCourse = useAppStore(s => s.addCourse);
  const sidebarOpen = useAppStore(s => s.sidebarOpen);
  const toggleSidebar = useAppStore(s => s.toggleSidebar);
  const toggleSettings = useAppStore(s => s.toggleSettings);
  const mainView = useAppStore(s => s.mainView);
  const setMainView = useAppStore(s => s.setMainView);
  const selectCourse = useAppStore(s => s.selectCourse);
  const selectFaculty = useAppStore(s => s.selectFaculty);

  const [backupStatus, setBackupStatus] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const saveTimeoutRef = useRef(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Load data on mount
  useEffect(() => {
    async function init() {
      try {
        if (window.electronAPI) {
          const settingsResult = await window.electronAPI.loadSettings();
          if (settingsResult.success && settingsResult.data) {
            loadSettings(settingsResult.data);
          }
          const dataResult = await window.electronAPI.loadData();
          if (dataResult.success && dataResult.data) {
            loadData(dataResult.data);
          }
        } else {
          // Fallback to localStorage for web dev
          const savedSettings = localStorage.getItem('rt-settings');
          if (savedSettings) loadSettings(JSON.parse(savedSettings));
          const savedData = localStorage.getItem('rt-data');
          if (savedData) loadData(JSON.parse(savedData));
        }
      } catch (e) {
        console.error('Failed to load data:', e);
      }
      setLoaded(true);
    }
    init();
  }, []);

  // Auto-save on data change (debounced)
  useEffect(() => {
    if (!loaded) return;

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const data = getSerializableData();
      if (window.electronAPI) {
        window.electronAPI.saveData(data);
      } else {
        localStorage.setItem('rt-data', JSON.stringify(data));
      }
    }, 300);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [courses, faculty, routines, loaded]);

  // Save settings when they change
  useEffect(() => {
    if (!loaded) return;
    if (window.electronAPI) {
      window.electronAPI.saveSettings(settings);
    } else {
      localStorage.setItem('rt-settings', JSON.stringify(settings));
    }
  }, [settings, loaded]);

  // Listen for backup status
  useEffect(() => {
    if (window.electronAPI?.onBackupStatus) {
      window.electronAPI.onBackupStatus((status) => {
        setBackupStatus(status);
        setTimeout(() => setBackupStatus(null), 2000);
      });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        addCourse();
      }
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
      if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        toggleSettings();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addCourse, toggleSidebar, toggleSettings]);

  if (!loaded) {
    return (
      <div className="empty-state" style={{ height: '100vh' }}>
        <div className="empty-state-title">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <div className="titlebar-drag" />
      <ErrorBoundary>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            <div className="main-header">
              <button
                className="btn btn-ghost btn-icon"
                onClick={toggleSidebar}
                data-tooltip={sidebarOpen ? 'Hide sidebar (Ctrl+B)' : 'Show sidebar (Ctrl+B)'}
              >
                {sidebarOpen ? '◀' : '▶'}
              </button>
              <div className="main-header-tabs">
                <button
                  className={`main-header-tab ${mainView === 'courses' ? 'active' : ''}`}
                  onClick={() => { setMainView('courses'); selectFaculty(null); }}
                  data-tooltip="Course view"
                >
                  Courses
                </button>
                <button
                  className={`main-header-tab ${mainView === 'dashboard' ? 'active' : ''}`}
                  onClick={() => { setMainView('dashboard'); selectFaculty(null); }}
                  data-tooltip="CGPA dashboard"
                >
                  Dashboard
                </button>
                <button
                  className={`main-header-tab ${mainView === 'faculty' ? 'active' : ''}`}
                  onClick={() => { setMainView('faculty'); selectCourse(null); }}
                  data-tooltip="Faculty pages"
                >
                  Faculty
                </button>
                <button
                  className={`main-header-tab ${mainView === 'routine' ? 'active' : ''}`}
                  onClick={() => { setMainView('routine'); selectFaculty(null); }}
                  data-tooltip="Routine Maker"
                >
                  Routine
                </button>
                <button
                  className={`main-header-tab ${mainView === 'rooms' ? 'active' : ''}`}
                  onClick={() => { setMainView('rooms'); selectFaculty(null); }}
                  data-tooltip="Room Tracker"
                >
                  Rooms
                </button>
              </div>
              <div style={{ flex: 1 }} />
              <button
                className="btn btn-ghost btn-icon"
                onClick={toggleSettings}
                data-tooltip="Settings (Ctrl+,)"
              >
                ⚙
              </button>
            </div>
            <div className="main-body" id="main-scroll">
              {mainView === 'dashboard' && <Dashboard />}
              {mainView === 'courses' && <CourseDetail />}
              {mainView === 'faculty' && <Faculty />}
              {mainView === 'routine' && <RoutineMaker />}
              {mainView === 'rooms' && <RoomTracker />}
            </div>
          </main>
        </div>
      </ErrorBoundary>

      <ContextMenu />
      <SettingsPanel />

      {backupStatus && (
        <div className="backup-status">
          {backupStatus.success
            ? `✓ Backed up ${new Date(backupStatus.timestamp).toLocaleTimeString()}`
            : `✗ Backup failed: ${backupStatus.error}`}
        </div>
      )}
    </>
  );
}

export default App;
