import React, { useState } from 'react';
import styles from './Settings.module.css';

// Removed theme and isStudyAlone props
const Settings = ({ setCurrentPage, blockedApps, setBlockedApps }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAddApp = () => {
    if (inputValue.trim() === '' || blockedApps.includes(inputValue.trim())) {
      setInputValue('');
      return;
    }
    setBlockedApps([...blockedApps, inputValue.trim()]);
    setInputValue('');
  };

  const handleDeleteApp = (appToDelete) => {
    setBlockedApps(blockedApps.filter(app => app !== appToDelete));
  };

  return (
    <div className={styles.settingsCard}>
      <button className={styles.backButton} onClick={() => setCurrentPage('dashboard')}>
        &larr; Back to Dashboard
      </button>

      {/* "Appearance" and "Privacy" sections are now gone */}

      {/* --- APP BLOCK LIST SECTION --- */}
      <h2 className={styles.header}>App Block List</h2>
      <p className={styles.subheader}>
        Add the exact process name of the apps you want to block (e.g., "slack.exe").
      </p>

      <div className={styles.inputContainer}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter app name..."
          className={styles.appInput}
        />
        <button onClick={handleAddApp} className={styles.addButton}>Add</button>
      </div>

      <div className={styles.appList}>
        {blockedApps.map((app, index) => (
          <div key={index} className={styles.appItem}>
            <span>{app}</span>
            <button onClick={() => handleDeleteApp(app)} className={styles.deleteButton}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;