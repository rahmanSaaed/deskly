import { healthSchema } from '@deskly/shared';
import { useEffect, useState } from 'react';

type ApiState = 'checking' | 'up' | 'down';

export function App() {
  const [api, setApi] = useState<ApiState>('checking');

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json())
      .then((json: unknown) => setApi(healthSchema.safeParse(json).success ? 'up' : 'down'))
      .catch(() => setApi('down'));
  }, []);

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 48 }}>
      <h1>Deskly</h1>
      <p>Helpdesk and CRM for an online fashion store.</p>
      <p>
        API: <strong data-testid="api-status">{api}</strong>
      </p>
    </main>
  );
}
