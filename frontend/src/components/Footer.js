import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <p>
        &copy; {new Date().getFullYear()} All rights reserved. Developed by {' '}
        <a
          href="https://www.linkedin.com/in/shreyansh-tiwari-874582351/"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          Shreyansh Tiwari
        </a>
      </p>
    </footer>
  );
};

export default Footer;
