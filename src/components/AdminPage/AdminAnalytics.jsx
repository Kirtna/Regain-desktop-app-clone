import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, getCountFromServer, query, where, Timestamp } from 'firebase/firestore';
import styles from './AdminAnalytics.module.css';

const AdminAnalytics = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGroups: 0,
    totalFocusTime: 0,
    activeSessions: 0,
    newUsersWeekly: 0, // <-- New Stat
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // --- Get Timestamps for the last 7 days ---
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sevenDaysAgoTimestamp = Timestamp.fromDate(sevenDaysAgo);

        // --- Define all our collection queries ---
        const usersCol = collection(db, 'users');
        const groupsCol = collection(db, 'groups');
        const activeCol = collection(db, 'active_sessions');
        
        // --- NEW Query: Get users created in the last 7 days ---
        const newUsersQuery = query(usersCol, where("createdAt", ">=", sevenDaysAgoTimestamp));

        // --- Run all queries in parallel ---
        const [
          userSnapshot,
          groupSnapshot,
          activeSnapshot,
          newUsersSnapshot,
          allUserDocs
        ] = await Promise.all([
          getCountFromServer(usersCol),
          getCountFromServer(groupsCol),
          getCountFromServer(activeCol),
          getCountFromServer(newUsersQuery),
          getDocs(usersCol) // We still need this to sum focus time
        ]);

        // --- Calculate Total Focus Time ---
        let totalFocusTime = 0;
        allUserDocs.forEach(doc => {
          totalFocusTime += doc.data().totalFocusTime || 0;
        });

        // --- Set all stats at once ---
        setStats({
          totalUsers: userSnapshot.data().count,
          totalGroups: groupSnapshot.data().count,
          totalFocusTime: totalFocusTime,
          activeSessions: activeSnapshot.data().count,
          newUsersWeekly: newUsersSnapshot.data().count,
        });

      } catch (error) {
        console.error("Error fetching admin stats: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div>Loading analytics...</div>;
  }

  return (
    <div className={styles.statsGrid}>
      {/* Real-time Health */}
      <div className={styles.statCard}>
        <span>Users Focusing Now</span>
        <strong>{stats.activeSessions}</strong>
      </div>
      {/* Growth Metric */}
      <div className={styles.statCard}>
        <span>New Users (Last 7 Days)</span>
        <strong>{stats.newUsersWeekly}</strong>
      </div>
      {/* Volume Metrics */}
      <div className={styles.statCard}>
        <span>Total Users</span>
        <strong>{stats.totalUsers}</strong>
      </div>
      <div className={styles.statCard}>
        <span>Total Groups</span>
        <strong>{stats.totalGroups}</strong>
      </div>
      {/* Engagement Metric */}
      <div className={styles.statCardFull}>
        <span>Total Focus Time (All Users)</span>
        <strong>{stats.totalFocusTime.toLocaleString()} min</strong>
      </div>
    </div>
  );
};

export default AdminAnalytics;