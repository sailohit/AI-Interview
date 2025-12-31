import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';

// Simple mock component to test wrapping
const MockApp = () => (
    <ToastProvider>
        <BrowserRouter>
            <div>Test App</div>
        </BrowserRouter>
    </ToastProvider>
);

describe('App', () => {
    it('renders without crashing', () => {
        render(<MockApp />);
        expect(screen.getByText('Test App')).toBeDefined();
    });
});
