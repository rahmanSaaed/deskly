import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Badge, Button, Card, Input, Modal } from '.';

describe('Button', () => {
  it('renders the variant and size and handles clicks', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" size="sm" onClick={onClick}>
        Send reply
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Send reply' });
    expect(button).toHaveClass('ds-btn--primary', 'ds-btn--sm');
    expect(button).toHaveAttribute('type', 'button');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not fire when disabled', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Input', () => {
  it('links the label and the help text', () => {
    render(<Input label="Email" help="We never share it" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAccessibleDescription('We never share it');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('shows the error instead of the help text', () => {
    render(<Input label="Email" help="We never share it" error="Enter a valid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email');
    expect(screen.queryByText('We never share it')).not.toBeInTheDocument();
  });
});

describe('Badge and Card', () => {
  it('renders the tone and the dot', () => {
    render(
      <Badge tone="success" dot>
        Paid
      </Badge>,
    );
    expect(screen.getByText('Paid')).toHaveClass('ds-badge--success');
  });

  it('renders a glass panel', () => {
    render(<Card size="panel">Inbox</Card>);
    expect(screen.getByText('Inbox')).toHaveClass('ds-glass', 'ds-glass--panel');
  });
});

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal open={false} title="Close this ticket?" onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is labelled by its title and closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Close this ticket?" onClose={onClose}>
        The customer will get a summary.
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Close this ticket?' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes when the backdrop is clicked, not the dialog', () => {
    const onClose = vi.fn();
    render(<Modal open title="Delete product?" onClose={onClose} />);
    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
