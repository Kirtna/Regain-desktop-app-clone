import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import styles from './Leaderboard.module.css';

const Leaderboard = ({ setCurrentPage }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const usersCollection = collection(db, 'users');
      const q = query(usersCollection, orderBy('totalFocusTime', 'desc'));

      const querySnapshot = await getDocs(q);
      const usersData = querySnapshot.docs.map(doc => doc.data());
      
      setUsers(usersData);
      setLoading(false);
    };

    fetchUsers();
  }, []);

  return (
    <div className={styles.leaderboardCard}>
      <button className={styles.backButton} onClick={() => setCurrentPage('dashboard')}>
        &larr; Back to Dashboard
      </button>
      <h2 className={styles.header}>Global Leaderboard</h2>

      {loading ? (
        <p>Loading leaderboard...</p>
      ) : (
        <table className={styles.leaderboardTable}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>User</th>
              <th>Focus Time (minutes)</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.uid}>
                <td>{index + 1}</td>
                <td>{user.username}</td>
                <td>{user.totalFocusTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Leaderboard;