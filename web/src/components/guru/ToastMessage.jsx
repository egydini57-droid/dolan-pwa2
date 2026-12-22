import { useEffect, useState } from 'react';

export default function useToastMessage() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 2800);
    return () => window.clearTimeout(timer);
  }, [message]);
  const element = <div className={`toast${message ? ' is-on' : ''}`} role="status" aria-live="polite">{message}</div>;
  return [setMessage, element];
}
