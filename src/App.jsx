import React, { useState, useEffect } from 'react';
import { auth, db }from './firebase';
import { doc, getDoc } from 'firebase/firestore';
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
import AdminPage from './components/AdminPage/AdminPage';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [taskCounts, setTaskCounts] = useState({ total: 0, completed: 0 });

  const [blockedApps, setBlockedApps] = useState(() => {
    const savedApps = localStorage.getItem('blockedApps');
    return savedApps ? JSON.parse(savedApps) : ['discord.exe', 'steam.exe'];
  });
  
  // 'theme' and 'isStudyAlone' states have been removed

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().role) {
          setUserRole(userDoc.data().role);
        } else {
          setUserRole('user');
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('blockedApps', JSON.stringify(blockedApps));
  }, [blockedApps]);

  // useEffect for theme and isStudyAlone have been removed

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (!user) {
    // Removed theme class from here
    return (
      <div className="App">
        <Auth />
      </div>
    );
  }

  const renderPage = () => {
    return (
      <>
        <div className={`dashboard-view ${currentPage !== 'dashboard' ? 'hidden' : ''}`}>
          <header className="app-header">
            <div className="dashboard-container">
              <StatsDashboard totalTasks={taskCounts.total} completedTasks={taskCounts.completed} />
            </div>
            <div className="header-controls">
              <button className="nav-button" onClick={() => setCurrentPage('groups')}>My Groups</button>
              <button className="nav-button" onClick={() => setCurrentPage('leaderboard')}>Leaderboard</button>
              <button className="nav-button" onClick={() => setCurrentPage('settings')}>Settings</button>
              {userRole === 'admin' && (
                <button className="nav-button admin-button" onClick={() => setCurrentPage('admin')}>
                  Admin
                </button>
              )}
              <button className="nav-button" onClick={handleLogout}>Logout</button>
            </div>
          </header>
          <main className="main-content">
            <div className="todo-wrapper">
              <TodoList user={user} onTasksUpdate={setTaskCounts} />
            </div>
            <div className="timer-wrapper">
              {/* Removed isStudyAlone prop */}
              <Timer user={user} blockedApps={blockedApps} />
              {/* StudyRoom is now always visible */}
              <StudyRoom /> 
              <MusicPlayer />
            </div>
          </main>
        </div>
        
        {currentPage === 'groups' && <Groups setCurrentPage={setCurrentPage} user={user} />}
        {currentPage === 'leaderboard' && <Leaderboard setCurrentPage={setCurrentPage} />}
        {currentPage === 'settings' && (
          <Settings
            setCurrentPage={setCurrentPage}
            blockedApps={blockedApps}
            setBlockedApps={setBlockedApps}
            // Removed theme and isStudyAlone props
          />
        )}
        {currentPage === 'admin' && <AdminPage setCurrentPage={setCurrentPage} currentUser={user} />}
      </>
    );
  };

  // Removed theme class from here
  return <div className="App">{renderPage()}</div>;
}

export default App;