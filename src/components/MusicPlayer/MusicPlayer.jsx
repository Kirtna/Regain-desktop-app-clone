import React from 'react';
import styles from './MusicPlayer.module.css';

const MusicPlayer = () => {
  return (
    <div className={styles.playerCard}>
      <h3 className={styles.header}>Focus Music</h3>
      <div className={styles.videoWrapper}>
        <iframe
          src="https://www.youtube.com/embed/jfKfPfyJRdk?si=V-q_n_gD6kX_b_Yd"
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
};

export default MusicPlayer;