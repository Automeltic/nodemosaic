import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { store } from './store';
import App from './App';

const theme = createTheme({ palette: { mode: 'dark' } });

test('renders login page when not authenticated', () => {
  render(
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <App />
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
  expect(screen.getByText(/NodeMosaic/i)).toBeInTheDocument();
});
