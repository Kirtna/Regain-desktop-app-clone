import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import styles from './AdminPage.module.css';

const UserReport = ({ user, onBack }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user) return;
     try {
          const tasksQuery = query(
            collection(db, 'users', user.uid, 'tasks')
          );
// ...
        const querySnapshot = await getDocs(tasksQuery);
        const tasksList = querySnapshot.docs.map(doc => doc.data());
        setTasks(tasksList);
      } catch (e) {
        console.error("Error fetching user tasks: ", e);
        alert("Could not load user tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [user]);

  if (loading) {
    return <div>Loading report...</div>;
  }

  return (
    <div>
      <button className={styles.backButton} onClick={onBack}>
        &larr; Back to Admin Dashboard
      </button>
      <h3 className={styles.subHeader}>User Report: {user.username} ({user.email})</h3>
      
      <h4 className={styles.reportSectionHeader}>To-Do List ({tasks.length})</h4>
      <div className={styles.reportTaskList}>
        {tasks.length === 0 && <p>This user has no tasks.</p>}
        {tasks.map((task, index) => (
          <div key={index} className={task.completed ? styles.reportTaskCompleted : styles.reportTask}>
            <span>{task.text}</span>
            <span>{task.completed ? "Completed" : "Pending"}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserReport;