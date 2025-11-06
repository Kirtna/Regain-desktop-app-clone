import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { db, auth } from '../../firebase';
import { doc, setDoc, deleteDoc, updateDoc, increment } from 'firebase/firestore';
import styles from './Timer.module.css';

const timerModes = { pomodoro: 25, shortBreak: 5, longBreak: 15 };

// Removed 'isStudyAlone' from props
const Timer = ({ blockedApps, user }) => { 
  const [mode, setMode] = useState('pomodoro');
  const [timeLeft, setTimeLeft] = useState(timerModes[mode] * 60);
  const [isActive, setIsActive] = useState(false);

  // Updated Study Room logic
  useEffect(() => {
    if (!user) return;
    const sessionDocRef = doc(db, 'active_sessions', user.uid);

    // Removed the '!isStudyAlone' check
    if (isActive && mode === 'pomodoro') {
      setDoc(sessionDocRef, { email: user.email, uid: user.uid });
    } else {
      deleteDoc(sessionDocRef);
    }
  }, [isActive, mode, user]); // Removed 'isStudyAlone' from dependency array

  // ... (The rest of the file is identical) ...
  useEffect(() => { let interval = null; if (isActive && timeLeft > 0) { interval = setInterval(() => { setTimeLeft(prevTime => prevTime - 1); }, 1000); } else if (isActive && timeLeft === 0) { setIsActive(false); if (mode === 'pomodoro' && user) { const userDocRef = doc(db, 'users', user.uid); updateDoc(userDocRef, { totalFocusTime: increment(timerModes.pomodoro) }); alert('Focus session complete! Your time has been logged.'); } } return () => clearInterval(interval); }, [isActive, timeLeft, user, mode]);
  useEffect(() => { let blockInterval = null; if (isActive && mode === 'pomodoro') { blockInterval = setInterval(async () => { try { const runningProcesses = await invoke('get_running_processes'); const isBlockedAppRunning = blockedApps.some(blockedApp => runningProcesses.includes(blockedApp)); if (isBlockedAppRunning) { alert("Stay Focused! A blocked application is running."); } } catch (error) { console.error("Error calling Rust command:", error); } }, 5000); } return () => clearInterval(blockInterval); }, [isActive, blockedApps, mode]);
  const handleModeChange = (newMode) => { setMode(newMode); setTimeLeft(timerModes[newMode] * 60); setIsActive(false); };
  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setTimeLeft(timerModes[mode] * 60); };
  const initialTime = timerModes[mode] * 60;
  const progress = (timeLeft / initialTime) * 100;
  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const formatTime = (seconds) => { const minutes = Math.floor(seconds / 60); const remainingSeconds = seconds % 60; return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`; };
  return ( <div className={styles.timerCard}><div className={styles.timerDisplay}><svg className={styles.progressRing} width="200" height="200"><circle className={styles.progressRingBg} r={radius} cx="100" cy="100" /><circle className={styles.progressRingFg} r={radius} cx="100" cy="100" style={{ strokeDasharray: circumference, strokeDashoffset: offset, }} /></svg><div className={styles.timeText}>{formatTime(timeLeft)}</div></div><div className={styles.controls}><button onClick={toggleTimer} className={styles.mainButton}>{isActive ? 'Pause' : 'Start'}</button><button onClick={resetTimer} className={styles.resetButton}>↺</button></div></div> );
};

export default Timer;