import { healthSchema } from '@deskly/shared';
import { useEffect, useState } from 'react';
import { applyTheme, getSavedTheme, themes, type Theme } from './styles/theme';
import { Badge, Button, Card, Input, Modal } from './ui';
import './App.css';

type ApiState = 'checking' | 'up' | 'down';

const apiTone = { checking: 'neutral', up: 'success', down: 'danger' } as const;

const themeNames: Record<Theme, string> = {
  lavender: 'Lavender',
  'lavender-dark': 'Lavender dark',
  sage: 'Sage',
  'sage-dark': 'Sage dark',
};

export function App() {
  const [api, setApi] = useState<ApiState>('checking');
  const [theme, setTheme] = useState<Theme>(getSavedTheme);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json())
      .then((json: unknown) => setApi(healthSchema.safeParse(json).success ? 'up' : 'down'))
      .catch(() => setApi('down'));
  }, []);

  const chooseTheme = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
  };

  return (
    <>
      <div className="ds-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <main className="showcase">
        <header className="showcase__header">
          <div>
            <h1 className="ds-h1">Deskly UI</h1>
            <p className="ds-body-sm ds-muted">Design tokens and base components.</p>
          </div>
          <Badge tone={apiTone[api]} dot data-testid="api-status">
            API {api}
          </Badge>
        </header>

        <Card size="panel" className="showcase__section">
          <h2 className="ds-h2">Theme</h2>
          <div className="showcase__row" role="group" aria-label="Theme">
            {themes.map((id) => (
              <Button
                key={id}
                size="sm"
                variant={id === theme ? 'primary' : 'secondary'}
                aria-pressed={id === theme}
                onClick={() => chooseTheme(id)}
              >
                {themeNames[id]}
              </Button>
            ))}
          </div>
        </Card>

        <div className="showcase__grid">
          <Card size="panel" className="showcase__section">
            <h2 className="ds-h2">Buttons</h2>
            <div className="showcase__row">
              <Button variant="primary">Send reply</Button>
              <Button>Suggest reply</Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="danger">Delete</Button>
            </div>
            <div className="showcase__row">
              <Button variant="primary" size="sm">
                Add to cart
              </Button>
              <Button size="sm">Edit</Button>
              <Button size="sm" disabled>
                Disabled
              </Button>
            </div>
          </Card>

          <Card size="panel" className="showcase__section">
            <h2 className="ds-h2">Badges</h2>
            <div className="showcase__row">
              <Badge>Open</Badge>
              <Badge tone="accent">Dresses</Badge>
              <Badge tone="success" dot>
                Paid
              </Badge>
              <Badge tone="warning" dot>
                Low stock
              </Badge>
              <Badge tone="danger" dot>
                High
              </Badge>
            </div>
          </Card>

          <Card size="panel" className="showcase__section">
            <h2 className="ds-h2">Inputs</h2>
            <Input label="Email" placeholder="mona@example.com" help="We send the receipt here." />
            <Input label="Phone" defaultValue="0100" error="Enter an 11-digit number." />
          </Card>

          <Card size="panel" className="showcase__section">
            <h2 className="ds-h2">Card and modal</h2>
            <Card>
              <p className="ds-body-sm ds-muted">Order #1042 · Mona Adel</p>
              <p className="ds-price">EGP 1,250</p>
            </Card>
            <div className="showcase__row">
              <Button onClick={() => setModalOpen(true)}>Close ticket</Button>
            </div>
          </Card>

          <Card size="panel" className="showcase__section">
            <h2 className="ds-h2">Type</h2>
            <p className="ds-display">New season</p>
            <p className="ds-body-sm ds-muted">Body small · table rows and helper text</p>
            <p className="ds-caption ds-muted">Caption · 2 min ago</p>
            <p dir="rtl">الأوردر بتاعك اتشحن وهيوصل بكرة.</p>
          </Card>
        </div>
      </main>

      <Modal
        open={modalOpen}
        title="Close this ticket?"
        onClose={() => setModalOpen(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Close ticket
            </Button>
          </>
        }
      >
        The customer gets a summary and can reopen it within 7 days.
      </Modal>
    </>
  );
}
