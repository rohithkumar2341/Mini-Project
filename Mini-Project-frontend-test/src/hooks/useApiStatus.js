import { useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';

export function useApiStatus() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [details, setDetails] = useState(null);

  const check = useCallback(async () => {
    setStatus('checking');
    try {
      const data = await authService.checkHealth();
      setDetails(data);
      setStatus(data?.status === 'healthy' ? 'online' : 'offline');
    } catch {
      setDetails(null);
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return { status, details, recheck: check };
}
