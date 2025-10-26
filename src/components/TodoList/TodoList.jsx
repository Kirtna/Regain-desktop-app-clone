import React, { useState, useEffect } from 'react';
import { db } from '../../firebase'; // Import our database connection
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import styles from './TodoList.module.css';

const TodoList = ({ user, onTasksUpdate }) => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');

  // Effect to fetch tasks from Firestore in real-time
  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'users', user.uid, 'tasks'));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        let tasksArray = [];
        querySnapshot.forEach((doc) => {
          tasksArray.push({ ...doc.data(), id: doc.id });
        });
        setTasks(tasksArray);
        
        // Update the stats in the parent component
        const total = tasksArray.length;
        const completed = tasksArray.filter(task => task.completed).length;
        onTasksUpdate({ total, completed });
      });

      return () => unsubscribe();
    }
  }, [user, onTasksUpdate]);

  // Add a new task to Firestore
  const handleAddTask = async () => {
    if (inputValue.trim() === '') return;
    await addDoc(collection(db, 'users', user.uid, 'tasks'), {
      text: inputValue,
      completed: false,
    });
    setInputValue('');
  };

  // Toggle a task's 'completed' status in Firestore
  const handleToggleTask = async (task) => {
    const taskDoc = doc(db, 'users', user.uid, 'tasks', task.id);
    await updateDoc(taskDoc, {
      completed: !task.completed
    });
  };

  // Delete a task from Firestore
  const handleDeleteTask = async (id) => {
    const taskDoc = doc(db, 'users', user.uid, 'tasks', id);
    await deleteDoc(taskDoc);
  };

  return (
    <div className={styles.todoCard}>
      <h2 className={styles.header}>Your Tasks</h2>
      <div className={styles.inputContainer}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
          placeholder="What needs to be done?"
          className={styles.taskInput}
        />
        <button onClick={handleAddTask} className={styles.addButton}>+</button>
      </div>
      <ul className={styles.taskList}>
        {tasks.map((task) => (
          <li
            key={task.id}
            className={`${styles.taskItem} ${task.completed ? styles.completed : ''}`}
          >
            <label className={styles.checkboxContainer}>
              <input type="checkbox" checked={task.completed} onChange={() => handleToggleTask(task)} />
              <span className={styles.checkmark}></span>
            </label>
            <span className={styles.taskText}>{task.text}</span>
            <button onClick={() => handleDeleteTask(task.id)} className={styles.deleteButton}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TodoList;