import React from 'react';
import styles from './StatsDashboard.module.css';

const StatsDashboard = ({ totalTasks, completedTasks }) => {
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className={styles.dashboard}>
      <div className={styles.statCard}>
        <span className={styles.label}>Total Tasks</span>
        <span className={styles.value}>{totalTasks}</span>
      </div>
      <div className={styles.statCard}>
        <span className={styles.label}>Completed</span>
        <span className={styles.value}>{completedTasks}</span>
      </div>
      <div className={styles.statCard}>
        <span className={styles.label}>Completion Rate</span>
        <span className={styles.value}>{completionRate}%</span>
      </div>
    </div>
  );
};

export default StatsDashboard;