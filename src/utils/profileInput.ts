import { Alert, Keyboard } from 'react-native';
import { ImagePickerResponse, launchCamera, launchImageLibrary } from 'react-native-image-picker';

/* ------------------------------------------------------------------ */
/* Date of birth (MM/DD/YYYY)                                          */
/* ------------------------------------------------------------------ */

export const MIN_DOB = new Date(1900, 0, 1);
export const DEFAULT_DOB = new Date(2000, 0, 1);

/** "12271995" -> "12/27/1995" while typing. */
export function formatDob(text: string) {
  const d = text.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) {
    return d;
  }
  if (d.length <= 4) {
    return `${d.slice(0, 2)}/${d.slice(2)}`;
  }
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** "MM/DD/YYYY" -> Date if it is a real calendar date, else null. */
export function parseDob(value: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!m) {
    return null;
  }
  const [month, day, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return real ? date : null;
}

/** Real date, not in the future, not before 1900. */
export function isValidDob(value: string) {
  const date = parseDob(value);
  return !!date && date >= MIN_DOB && date <= new Date();
}

const pad2 = (n: number) => String(n).padStart(2, '0');
export const toDob = (d: Date) => `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${d.getFullYear()}`;

/* ------------------------------------------------------------------ */
/* Profile photo                                                       */
/* ------------------------------------------------------------------ */

const PICKER_OPTIONS = {
  mediaType: 'photo',
  maxWidth: 800,
  maxHeight: 800,
  quality: 0.8,
} as const;

/** Shows "Take Photo / Choose from Gallery / Cancel" and calls `onPicked` with the image URI. */
export function pickProfilePhoto(onPicked: (uri: string) => void) {
  const handle = (res: ImagePickerResponse) => {
    if (res.didCancel) {
      return;
    }
    if (res.errorCode) {
      Alert.alert('Could not open photos', res.errorMessage ?? res.errorCode);
      return;
    }
    const uri = res.assets?.[0]?.uri;
    if (uri) {
      onPicked(uri);
    }
  };
  Keyboard.dismiss();
  Alert.alert('Profile photo', undefined, [
    { text: 'Take Photo', onPress: () => launchCamera(PICKER_OPTIONS).then(handle) },
    {
      text: 'Choose from Gallery',
      onPress: () => launchImageLibrary({ ...PICKER_OPTIONS, selectionLimit: 1 }).then(handle),
    },
    { text: 'Cancel', style: 'cancel' },
  ]);
}
