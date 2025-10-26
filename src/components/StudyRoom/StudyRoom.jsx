import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import styles from './StudyRoom.module.css';

const StudyRoom = () => {
  const [activeUsers, setActiveUsers] = useState([]);

  useEffect(() => {
    // CHANGE THIS: Listen to the 'active_sessions' collection
    const q = query(collection(db, 'active_sessions'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push(doc.data());
      });
      setActiveUsers(users);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className={styles.studyRoomCard}>
      <h3 className={styles.header}>Currently Focusing</h3>
      <ul className={styles.userList}>
        {activeUsers.length > 0 ? (
          activeUsers.map((user) => (
            <li key={user.uid} className={styles.userItem}>
              {user.email}
            </li>
          ))
        ) : (
          <li className={styles.noUsers}>The room is quiet. Start a session to join!</li>
        )}
      </ul>
    </div>
  );
};

export default StudyRoom;