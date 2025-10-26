import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Auth from './components/Auth/Auth';
import Timer from './components/Timer/Timer';
import TodoList from './components/TodoList/TodoList';
import StatsDashboard from './components/StatsDashboard/StatsDashboard';
import Settings from './components/Settings/Settings';
import Leaderboard from './components/Leaderboard/Leaderboard';
import Groups from './components/Groups/Groups';
import StudyRoom from './components/StudyRoom/StudyRoom';
import MusicPlayer from './components/MusicPlayer/MusicPlayer';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [taskCounts, setTaskCounts] = useState({ total: 0, completed: 0 });

  const [blockedApps, setBlockedApps] = useState(() => {
    const savedApps = localStorage.getItem('blockedApps');
    return savedApps ? JSON.parse(savedApps) : ['discord.exe', 'steam.exe'];
  });

  const [isStudyAlone, setIsStudyAlone] = useState(() => {
    const savedMode = localStorage.getItem('isStudyAlone');
    return savedMode ? JSON.parse(savedMode) : false;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('blockedApps', JSON.stringify(blockedApps));
  }, [blockedApps]);

  useEffect(() => {
    localStorage.setItem('isStudyAlone', JSON.stringify(isStudyAlone));
  }, [isStudyAlone]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (!user) {
    return <Auth />;
  }

  const renderPage = () => {
    return (
      <>
        {/* --- Main Dashboard --- */}
        {/* This section is always rendered but hidden with CSS when not active */}
        <div className={`dashboard-view ${currentPage !== 'dashboard' ? 'hidden' : ''}`}>
          <header className="app-header">
            <div className="dashboard-container">
              <StatsDashboard totalTasks={taskCounts.total} completedTasks={taskCounts.completed} />
            </div>
            <div className="header-controls">
              <button className="nav-button" onClick={() => setCurrentPage('groups')}>My Groups</button>
              <button className="nav-button" onClick={() => setCurrentPage('leaderboard')}>Leaderboard</button>
              <button className="nav-button" onClick={() => setCurrentPage('settings')}>Settings</button>
              <button className="nav-button" onClick={handleLogout}>Logout</button>
            </div>
          </header>
          <main className="main-content">
            <div className="todo-wrapper">
              <TodoList user={user} onTasksUpdate={setTaskCounts} />
            </div>
            <div className="timer-wrapper">
              <Timer user={user} blockedApps={blockedApps} isStudyAlone={isStudyAlone} />
              {!isStudyAlone && <StudyRoom />}
              <MusicPlayer />
            </div>
          </main>
        </div>

        {/* --- Other Pages --- */}
        {/* These components are only rendered when their page is active */}
        {currentPage === 'groups' && <Groups setCurrentPage={setCurrentPage} user={user} />}
        {currentPage === 'leaderboard' && <Leaderboard setCurrentPage={setCurrentPage} />}
        {currentPage === 'settings' && (
          <Settings
            setCurrentPage={setCurrentPage}
            blockedApps={blockedApps}
            setBlockedApps={setBlockedApps}
            isStudyAlone={isStudyAlone}
            setIsStudyAlone={setIsStudyAlone}
          />
        )}
      </>
    );
  };

  return <div className="App">{renderPage()}</div>;
}

export default App;