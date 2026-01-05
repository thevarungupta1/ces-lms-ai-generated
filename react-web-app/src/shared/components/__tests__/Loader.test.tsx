import { render, screen } from '@testing-library/react';
import { Loader, InlineLoader, PageLoader, CardLoader } from '../Loader';

describe('Loader components', () => {
  it('renders default Loader with text', () => {
    render(<Loader text="Loading data" />);
    expect(screen.getByText('Loading data')).toBeInTheDocument();
  });

  it('renders fullScreen Loader', () => {
    const { container } = render(<Loader fullScreen text="Please wait" />);
    expect(container.firstChild).toHaveClass('fixed', 'inset-0');
    expect(screen.getByText('Please wait')).toBeInTheDocument();
  });

  it('renders InlineLoader with text', () => {
    render(<InlineLoader text="Inline loading" />);
    expect(screen.getByText('Inline loading')).toBeInTheDocument();
  });

  it('renders PageLoader with default text', () => {
    render(<PageLoader />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders CardLoader with skeleton rows when no text', () => {
    const { container } = render(<CardLoader rows={2} />);
    const skeletons = container.querySelectorAll('.h-20.bg-muted.animate-pulse.rounded-lg');
    expect(skeletons.length).toBe(2);
  });
});


