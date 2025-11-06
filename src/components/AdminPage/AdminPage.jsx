import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../../firebase';
import { collection, query, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import styles from './AdminPage.module.css';
import UserReport from './UserReport';
import AdminAnalytics from './AdminAnalytics';

const AdminPage = ({ setCurrentPage, currentUser }) => {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingUser, setViewingUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [sortConfig, setSortConfig] = useState({ key: 'totalFocusTime', direction: 'descending' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersQuery = query(collection(db, 'users'));
      const usersSnapshot = await getDocs(usersQuery);
      const usersList = usersSnapshot.docs.map(doc => doc.data());
      setUsers(usersList);

      const groupsQuery = query(collection(db, 'groups'));
      const groupsSnapshot = await getDocs(groupsQuery);
      const groupsList = groupsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGroups(groupsList);
    } catch (error) {
      console.error("Error fetching data: ", error);
      alert("You do not have permission to view this page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- UPDATED SORTING FUNCTION ---
  const sortedUsers = useMemo(() => {
    let sortableUsers = [...users];
    if (sortConfig.key) {
      sortableUsers.sort((a, b) => {
        // 1. Get the values
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        // 2. Handle missing roles or string comparison
        if (sortConfig.key === 'role' || sortConfig.key === 'username' || sortConfig.key === 'email') {
          // If the key is a string-based field, default undefined values to a string
          aValue = (aValue || '').toString().toLowerCase();
          bValue = (bValue || '').toString().toLowerCase();
        } else {
          // Otherwise, it's a number field (like totalFocusTime)
          aValue = aValue || 0;
          bValue = bValue || 0;
        }

        // 3. Now the comparison is safe
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [users, sortConfig]);

  // --- Function to request a new sort ---
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  // --- Helper to get the sort arrow icon ---
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕';
    if (sortConfig.direction === 'ascending') return '↑';
    return '↓';
  };

  const handleMakeAdmin = async (uid) => {
    if (window.confirm("Are you sure you want to make this user an admin?")) {
      try {
        const userDocRef = doc(db, 'users', uid);
        await updateDoc(userDocRef, { role: "admin" });
        alert("User promoted to admin!");
        fetchData(); 
      } catch (error) {
        console.error("Error promoting user: ", error);
        alert("Failed to promote user.");
      }
    }
  };

  const handleDeleteGroup = async (groupId, groupName) => {
    if (window.confirm(`Are you sure you want to delete the group "${groupName}"? This is permanent.`)) {
      try {
        await deleteDoc(doc(db, 'groups', groupId));
        alert("Group deleted successfully.");
        fetchData();
      } catch (error) {
        console.error("Error deleting group: ", error);
        alert("Failed to delete group.");
      }
    }
  };
  
  const handleDeleteUser = (uid) => {
    alert(`This would delete user ${uid}. We are only implementing group deletion for now.`);
  };

  const renderCurrentView = () => {
    if (loading) return <div>Loading data...</div>;

    switch (currentView) {
      case 'dashboard':
        return <AdminAnalytics />;
      case 'users':
        return (
          <table className={styles.adminTable}>
            <thead>
              <tr>
                <th onClick={() => requestSort('username')}>
                  Username {getSortIcon('username')}
                </th>
                <th onClick={() => requestSort('email')}>
                  Email {getSortIcon('email')}
                </th>
                <th onClick={() => requestSort('totalFocusTime')}>
                  Focus Time (min) {getSortIcon('totalFocusTime')}
                </th>
                <th onClick={() => requestSort('role')}>
                  Role {getSortIcon('role')}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map((userInList) => (
                <tr key={userInList.uid}>
                  <td className={styles.clickableUser} onClick={() => setViewingUser(userInList)}>
                    {userInList.username}
                  </td>
                  <td>{userInList.email}</td>
                  <td>{userInList.totalFocusTime}</td>
                  <td>{userInList.role || 'user'}</td>
                  <td>
                    {userInList.role !== 'admin' && (
                      <button onClick={() => handleMakeAdmin(userInList.uid)} className={styles.makeAdminButton}>Make Admin</button>
                    )}
                    {currentUser.uid !== userInList.uid && (
                      <button onClick={() => handleDeleteUser(userInList.uid)} className={styles.deleteButton}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'groups':
        return (
          <table className={styles.adminTable}>
            <thead><tr><th>Group Name</th><th>Owner ID</th><th>Member Count</th><th>Actions</th></tr></thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id}>
                  <td>{group.name}</td>
                  <td>{group.ownerId}</td>
                  <td>{group.members ? group.members.length : 0}</td>
                  <td>
                    <button onClick={() => handleDeleteGroup(group.id, group.name)} className={styles.deleteButton}>
                      Delete Group
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        return <AdminAnalytics />;
    }
  };

  if (viewingUser) {
    return (
      <div className={styles.adminCard}>
        <UserReport user={viewingUser} onBack={() => setViewingUser(null)} />
      </div>
    );
  }

  return (
    <div className={styles.adminCard}>
      <button className={styles.backButton} onClick={() => setCurrentPage('dashboard')}>
        &larr; Back to Dashboard
      </button>
      <h2 className={styles.header}>Admin Dashboard</h2>
      <div className={styles.adminNav}>
        <button 
          className={currentView === 'dashboard' ? styles.navButtonActive : styles.navButton}
          onClick={() => setCurrentView('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={currentView === 'users' ? styles.navButtonActive : styles.navButton}
          onClick={() => setCurrentView('users')}
        >
          User Management
        </button>
        <button 
          className={currentView === 'groups' ? styles.navButtonActive : styles.navButton}
          onClick={() => setCurrentView('groups')}
        >
          Group Moderation
        </button>
      </div>
      {renderCurrentView()}
    </div>
  );
};

export default AdminPage;