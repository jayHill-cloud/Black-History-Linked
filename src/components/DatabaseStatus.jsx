import { useEffect, useState } from 'react';

export default function DatabaseStatus() {
  const [message, setMessage] = useState('Checking database connection...');

  useEffect(() => {
    let active = true;

    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('Connection failed');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setMessage(`Database connected — ${data.eventCount} historical events stored.`);
        }
      })
      .catch(() => {
        if (active) setMessage('Database connection unavailable.');
      });

    return () => { active = false; };
  }, []);

  return <p role="status">{message}</p>;
}
