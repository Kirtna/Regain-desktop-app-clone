import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { 
  collection, query, where, onSnapshot, addDoc, serverTimestamp, 
  doc, updateDoc, arrayUnion, getDocs, getDoc, deleteDoc 
} from 'firebase/firestore';
import styles from './Groups.module.css';

const Groups = ({ setCurrentPage, user }) => {
  const [groupName, setGroupName] = useState('');
  const [myGroups, setMyGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [groupMembers, setGroupMembers] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'groups'), where("members", "array-contains", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMyGroups(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!selectedGroup) return;
    const fetchMemberDetails = async () => {
      const memberPromises = selectedGroup.members.map(memberId => getDoc(doc(db, 'users', memberId)));
      const memberDocs = await Promise.all(memberPromises);
      const membersData = memberDocs
        .filter(doc => doc.exists()) // Make sure the user document exists
        .map(doc => doc.data())
        .sort((a, b) => b.totalFocusTime - a.totalFocusTime);
      setGroupMembers(membersData);
    };
    fetchMemberDetails();
  }, [selectedGroup]);

  useEffect(() => {
    const q = query(collection(db, 'active_sessions'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setActiveSessions(snapshot.docs.map(doc => doc.id));
    });
    return () => unsubscribe();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    const newGroupName = groupName.trim();
    if (newGroupName === '') return;
    try {
      const groupsRef = collection(db, 'groups');
      const q = query(groupsRef, where("name", "==", newGroupName));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        alert(`A group named "${newGroupName}" already exists.`);
        return;
      }
      await addDoc(collection(db, 'groups'), { name: newGroupName, createdAt: serverTimestamp(), ownerId: user.uid, members: [user.uid] });
      setGroupName('');
      alert(`Group "${newGroupName}" created successfully!`);
    } catch (error) {
      console.error("Error creating group: ", error);
      alert("Failed to create group.");
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (inviteEmail.trim() === '') return;
    try {
      const q = query(collection(db, 'users'), where("email", "==", inviteEmail.trim()));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        alert("User not found.");
        return;
      }
      const userToInvite = querySnapshot.docs[0];
      const groupDocRef = doc(db, 'groups', selectedGroup.id);
      await updateDoc(groupDocRef, { members: arrayUnion(userToInvite.id) });
      alert(`User ${inviteEmail} invited successfully!`);
      setInviteEmail('');
    } catch (error) {
      console.error("Error inviting user: ", error);
      alert("Failed to send invite.");
    }
  };

  const handleDeleteGroup = async (groupId, groupName) => {
    if (window.confirm(`Are you sure you want to delete the group "${groupName}"? This cannot be undone.`)) {
      try {
        await deleteDoc(doc(db, 'groups', groupId));
        if (selectedGroup && selectedGroup.id === groupId) {
          setSelectedGroup(null);
        }
      } catch (error) {
        console.error("Error deleting group:", error);
        alert("Failed to delete group.");
      }
    }
  };

  if (selectedGroup) {
    return (
      <div className={styles.groupsCard}>
        <button className={styles.backButton} onClick={() => setSelectedGroup(null)}>&larr; Back to Groups</button>
        <h2 className={styles.header}>{selectedGroup.name}</h2>
        <h3 className={styles.subHeader}>Group Leaderboard</h3>
        <table className={styles.leaderboardTable}>
          <thead><tr><th>Rank</th><th>User</th><th>Status</th><th>Focus Time (min)</th></tr></thead>
          <tbody>
            {groupMembers.map((member, index) => (
              <tr key={member.uid}>
                <td>{index + 1}</td>
                <td>{member.username}</td>
                <td>
                  <span className={`${styles.statusDot} ${activeSessions.includes(member.uid) ? styles.active : ''}`}></span>
                  {activeSessions.includes(member.uid) ? 'Focusing' : 'Idle'}
                </td>
                <td>{member.totalFocusTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <hr className={styles.divider} />
        <div className={styles.inviteSection}>
          <h3>Invite a Friend</h3>
          <form onSubmit={handleInvite} className={styles.form}>
            <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="Enter friend's email..." className={styles.groupInput} />
            <button type="submit" className={styles.createButton}>Invite</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.groupsCard}>
      <button className={styles.backButton} onClick={() => setCurrentPage('dashboard')}>&larr; Back to Dashboard</button>
      <h2 className={styles.header}>My Study Groups</h2>
      <div className={styles.createGroupSection}>
        <h3>Create a New Group</h3>
        <form onSubmit={handleCreateGroup} className={styles.form}>
          <input type="text" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Enter group name..." className={styles.groupInput} />
          <button type="submit" className={styles.createButton}>Create</button>
        </form>
      </div>
      <hr className={styles.divider} />
      <div className={styles.myGroupsSection}>
        <h3>Your Groups</h3>
        {myGroups.length > 0 ? (
          <div className={styles.groupList}>
            {myGroups.map(group => (
              <div key={group.id} className={styles.groupItem}>
                <div className={styles.groupName} onClick={() => setSelectedGroup(group)}>
                  <span>{group.name}</span>
                  <span>&rarr;</span>
                </div>
                {user.uid === group.ownerId && (
                  <button onClick={() => handleDeleteGroup(group.id, group.name)} className={styles.deleteButton}>
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>You haven't joined or created any groups yet.</p>
        )}
      </div>
    </div>
  );
};

export default Groups;