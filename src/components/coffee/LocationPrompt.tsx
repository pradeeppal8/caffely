import React, { useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { Linking, PermissionsAndroid, Platform } from 'react-native';
import SuccessModal from '../auth/SuccessModal';
import PillButton from '../auth/PillButton';

const SHOW_AFTER_MS = 2000;

const { ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION } = PermissionsAndroid.PERMISSIONS;

/** Ask at most once per app launch; "Later" brings it back on the next launch. */
let promptedThisLaunch = false;

async function hasLocationPermission() {
  if (Platform.OS !== 'android') {
    // iOS has no built-in check without a permissions library.
    return false;
  }
  const [fine, coarse] = await Promise.all([
    PermissionsAndroid.check(ACCESS_FINE_LOCATION),
    PermissionsAndroid.check(ACCESS_COARSE_LOCATION),
  ]);
  return fine || coarse;
}

async function requestLocationPermission() {
  if (Platform.OS !== 'android') {
    await Linking.openSettings();
    return;
  }
  const result = await PermissionsAndroid.requestMultiple([
    ACCESS_FINE_LOCATION,
    ACCESS_COARSE_LOCATION,
  ]);
  const values = Object.values(result);
  const granted = values.includes(PermissionsAndroid.RESULTS.GRANTED);
  if (!granted && values.includes(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)) {
    // The system dialog will not show again; send the user to the app settings.
    await Linking.openSettings();
  }
}

/** "Enable Location" dialog that appears on the home screen 2 seconds after it opens. */
export default function LocationPrompt() {
  const [visible, setVisible] = useState(false);
  const focused = useIsFocused(); // don't pop over other screens

  useEffect(() => {
    if (promptedThisLaunch) {
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      const allowed = await hasLocationPermission();
      if (!cancelled && !allowed) {
        promptedThisLaunch = true;
        setVisible(true);
      }
    }, SHOW_AFTER_MS);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  const turnOn = () => {
    setVisible(false);
    // Let the dialog fade out before the system permission prompt appears.
    setTimeout(() => {
      requestLocationPermission().catch(() => {});
    }, 250);
  };

  return (
    <SuccessModal
      visible={visible && focused}
      icon="location"
      title="Enable Location"
      message="Please activate the location to get coffee shop information around you."
      onRequestClose={() => setVisible(false)}
      actions={
        <>
          <PillButton title="Turn on Location" onPress={turnOn} />
          <PillButton title="Later" variant="secondary" onPress={() => setVisible(false)} />
        </>
      }
    />
  );
}
