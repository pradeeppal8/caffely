import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, LayoutChangeEvent, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Bottom padding that keeps a sticky footer above the on-screen keyboard.
 *
 * Replaces KeyboardAvoidingView, which on Android 15 (edge-to-edge) leaves a gap the
 * height of the navigation bar after the keyboard closes. Works whether or not the
 * OS resizes the window: if the container already shrank (adjustResize), that amount
 * is subtracted so the footer is never pushed up twice.
 *
 * Usage: `<View style={{ flex: 1, paddingBottom: padding }} onLayout={onLayout}>`
 */
export default function useKeyboardPadding() {
  const insets = useSafeAreaInsets();
  const [keyboard, setKeyboard] = useState(0);
  const [height, setHeight] = useState(0);
  const fullHeight = useRef(0);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvt, e => setKeyboard(e.endCoordinates.height));
    const hide = Keyboard.addListener(hideEvt, () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const h = e.nativeEvent.layout.height;
      // Remember the un-shrunk height while the keyboard is closed.
      if (keyboard === 0 || h > fullHeight.current) {
        fullHeight.current = h;
      }
      setHeight(h);
    },
    [keyboard],
  );

  const shrunkByOs = fullHeight.current > 0 && height > 0 ? fullHeight.current - height : 0;
  // +8 keeps a little breathing room between the footer and the keyboard's top edge.
  const padding = keyboard > 0 ? Math.max(0, keyboard - insets.bottom - shrunkByOs + 8) : 0;

  return { padding, onLayout };
}
