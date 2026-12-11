import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

/** Lets non-screen code (e.g. the incoming-call listener) navigate. */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
