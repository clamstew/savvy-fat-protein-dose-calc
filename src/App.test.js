import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders fat protein dose calculator', () => {
  render(<App />);
  const headerElement = screen.getByText(/Fat protein dose/i);
  expect(headerElement).toBeInTheDocument();
});
