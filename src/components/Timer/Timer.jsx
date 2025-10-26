import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { db, auth } from '../../firebase';
import { doc, setDoc, deleteDoc, updateDoc, increment } from 'firebase/firestore';
import styles from './Timer.module.css';

const timerModes = { pomodoro: 25, shortBreak: 5, longBreak: 15 };

const Timer = ({ blockedApps, user, isStudyAlone }) => {
  const [mode, setMode] = useState('pomodoro');
  const [timeLeft, setTimeLeft] = useState(timerModes[mode] * 60);
  const [isActive, setIsActive] = useState(false);

  // --- UPDATED DEBUGGING HOOK ---
  useEffect(() => {
    if (!user) return;
    const sessionDocRef = doc(db, 'active_sessions', user.uid);

    const joinRoom = async () => {
      console.log("Attempting to join study room with user:", user.email);
      try {
        await setDoc(sessionDocRef, { email: user.email, uid: user.uid });
        console.log("Successfully joined study room!");
      } catch (error) {
        console.error("FAILED to join study room:", error);
      }
    };

    const leaveRoom = async () => {
      console.log("Attempting to leave study room...");
      try {
        await deleteDoc(sessionDocRef);
        console.log("Successfully left study room.");
      } catch (error) {
        // This might show an error if the doc doesn't exist, which is okay.
        console.warn("Could not leave room (may have already left):", error);
      }
    };

    if (isActive && mode === 'pomodoro' && !isStudyAlone) {
      joinRoom();
    } else {
      leaveRoom();
    }
  }, [isActive, mode, isStudyAlone, user]);

  // ... (The rest of the file is identical) ...
  useEffect(() => { 
    let interval = null; 
    if (isActive && timeLeft > 0)//is active is a memory to store the time that is displayed currently
     { interval = setInterval(() => { setTimeLeft(prevTime => prevTime - 1); }, 1000); } 
    else if (isActive && timeLeft === 0) { setIsActive(false);
      if (mode === 'pomodoro' && user)
        { 
          const userDocRef = doc(db, 'users', user.uid); updateDoc(userDocRef,
            { totalFocusTime: increment(timerModes.pomodoro) });
      alert('Focus session complete! Your time has been logged.'); } } 
      return () => clearInterval(interval); }, [isActive, timeLeft, user, mode]);
  useEffect(() => {
    let blockInterval = null; 
    if (isActive && mode === 'pomodoro') 
      { blockInterval = setInterval(async () => 
        { 
        try 
        { 
          const runningProcesses = await invoke('get_running_processes');//phone call to backend
          const isBlockedAppRunning = blockedApps.some(blockedApp => runningProcesses.includes(blockedApp));
          if (isBlockedAppRunning) 
            { 
              alert("Stay Focused! A blocked application is running."); 
            } 
        }
        catch (error) 
        { 
          console.error("Error calling Rust command:", error); } }, 5000); 
        }
        return () => clearInterval(blockInterval); }, [isActive, blockedApps, mode]);
  const handleModeChange = (newMode) => { setMode(newMode); setTimeLeft(timerModes[newMode] * 60); setIsActive(false); };
  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setTimeLeft(timerModes[mode] * 60); };
  const initialTime = timerModes[mode] * 60;
  const progress = (timeLeft / initialTime) * 100;
  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const formatTime = (seconds) =>{
    const minutes = Math.floor(seconds / 60); 
    const remainingSeconds = seconds % 60; return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`; 
    };
  return ( 
  <div className={styles.timerCard}>
    <div className={styles.timerDisplay}>
      <svg className={styles.progressRing} width="200" height="200">
        <circle className={styles.progressRingBg} r={radius} cx="100" cy="100" />
        <circle className={styles.progressRingFg} r={radius} cx="100" cy="100" style={{ strokeDasharray: circumference, strokeDashoffset: offset, }} />
        </svg>
        <div className={styles.timeText}>{formatTime(timeLeft)}
        </div>
        </div>
        <div className={styles.controls}><button onClick={toggleTimer} className={styles.mainButton}>{isActive ? 'Pause' : 'Start'}
        </button>
        <button onClick={resetTimer} className={styles.resetButton}>↺</button>
        </div>
        </div> );
};
export default Timer;