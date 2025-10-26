import React, { useState } from 'react';
import styles from './Settings.module.css';

const Settings = ({ setCurrentPage, blockedApps, setBlockedApps }) => {
  // State to manage the text in the input field
  const [inputValue, setInputValue] = useState('');

  // Function to add a new app to the list
  const handleAddApp = () => {
    if (inputValue.trim() === '' || blockedApps.includes(inputValue.trim())) {
      setInputValue('');
      return; // Don't add empty or duplicate apps
    }
    setBlockedApps([...blockedApps, inputValue.trim()]);
    setInputValue(''); // Clear the input field after adding
  };

  // Function to delete an app from the list
  const handleDeleteApp = (appToDelete) => {
    setBlockedApps(blockedApps.filter(app => app !== appToDelete));
  };

  return (
    <div className={styles.settingsCard}>
      <button className={styles.backButton} onClick={() => setCurrentPage('dashboard')}>
        &larr; Back to Dashboard
      </button>
      
      <h2 className={styles.header}>App Block List</h2>
      <p className={styles.subheader}>
        Add the exact process name of the apps you want to block (e.g., "slack.exe").
      </p>

      <div className={styles.inputContainer}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddApp()}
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