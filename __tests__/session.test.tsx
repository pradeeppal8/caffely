/**
 * Login is remembered on the phone: after sign in the app reopens signed in; sign out forgets it.
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, SESSION_KEY, useApp } from '../src/context/AppContext';

type Api = ReturnType<typeof useApp>;

async function mount() {
  const ref: { current: Api | null } = { current: null };
  function Probe() {
    ref.current = useApp();
    return null;
  }
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
  });
  return { ref, unmount: () => ReactTestRenderer.act(() => tree!.unmount()) };
}

beforeEach(() => AsyncStorage.clear());

test('a signed-in session survives an app restart', async () => {
  const first = await mount();
  expect(first.ref.current!.ready).toBe(true);
  expect(first.ref.current!.signedIn).toBe(false);

  await ReactTestRenderer.act(async () => {
    first.ref.current!.signIn({ email: 'pradeep@example.com' });
  });
  await ReactTestRenderer.act(async () => {
    first.ref.current!.updateProfile({ firstName: 'Pradeep' });
  });
  expect(JSON.parse((await AsyncStorage.getItem(SESSION_KEY))!).signedIn).toBe(true);
  await first.unmount();

  // "Reload": a fresh provider reads the saved session.
  const second = await mount();
  expect(second.ref.current!.signedIn).toBe(true);
  expect(second.ref.current!.profile.email).toBe('pradeep@example.com');
  expect(second.ref.current!.profile.firstName).toBe('Pradeep');

  await ReactTestRenderer.act(async () => {
    second.ref.current!.signOut();
  });
  expect(await AsyncStorage.getItem(SESSION_KEY)).toBeNull();
  await second.unmount();

  const third = await mount();
  expect(third.ref.current!.signedIn).toBe(false);
  await third.unmount();
});
