import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Badge, Button, Container, Grid } from '@/components/ui';

describe('Button', () => {
  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('applies the variant and size classes', () => {
    render(
      <Button variant="danger" size="lg">
        Delete
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass('bg-danger', 'h-12');
  });

  it('calls onClick and respects disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not leak variant props into the DOM', () => {
    render(<Button fullWidth>Wide</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('fullwidth');
    expect(screen.getByRole('button')).toHaveClass('w-full');
  });
});

describe('Badge', () => {
  it('maps tone to a colour token', () => {
    render(<Badge tone="success">OK</Badge>);
    expect(screen.getByText('OK')).toHaveClass('text-success');
  });
});

describe('layout primitives', () => {
  it('Container uses the content width token by default', () => {
    const { container } = render(<Container>Body</Container>);
    expect(container.firstChild).toHaveClass('max-w-content');
  });

  it('Grid emits one class per breakpoint, mobile first', () => {
    const { container } = render(<Grid cols={{ base: 1, md: 2, lg: 3 }} />);
    const grid = container.firstChild as HTMLElement;
    expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
    expect(grid).not.toHaveClass('sm:grid-cols-2');
  });
});
