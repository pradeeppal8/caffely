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

test('the name comes from the email you log in with', async () => {
  const app = await mount();
  await ReactTestRenderer.act(async () => {
    app.ref.current!.signIn({ email: 'shyam@gmail.com' });
  });
  expect(app.ref.current!.profile.firstName).toBe('Shyam');
  expect(app.ref.current!.profile.lastName).toBe('');

  // Same account again keeps a name the user edited.
  await ReactTestRenderer.act(async () => {
    app.ref.current!.updateProfile({ firstName: 'Shyam', lastName: 'Verma' });
  });
  await ReactTestRenderer.act(async () => {
    app.ref.current!.signIn({ email: 'shyam@gmail.com' });
  });
  expect(app.ref.current!.profile.lastName).toBe('Verma');

  // Another account gets its own name (not the previous user's).
  await ReactTestRenderer.act(async () => {
    app.ref.current!.signIn({ email: 'pradeep.pal@gmail.com' });
  });
  expect(app.ref.current!.profile.firstName).toBe('Pradeep');
  expect(app.ref.current!.profile.lastName).toBe('Pal');
  expect(app.ref.current!.profile.email).toBe('pradeep.pal@gmail.com');
  await app.unmount();
});

test('a saved session with the demo name is renamed from its email', async () => {
  await AsyncStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ signedIn: true, profile: { firstName: 'Andrew', lastName: 'Ainsley', email: 'shyam@gmail.com' } }),
  );
  const app = await mount();
  expect(app.ref.current!.profile.firstName).toBe('Shyam');
  await app.unmount();
});
