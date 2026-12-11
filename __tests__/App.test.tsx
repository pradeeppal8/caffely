/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { APP_NAME } from '../src/context/ThemeContext';

test('renders the splash screen', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<App />);
  });
  const text = JSON.stringify(tree!.toJSON());
  expect(text).toContain(APP_NAME);
  await ReactTestRenderer.act(() => {
    tree!.unmount();
  });
});
