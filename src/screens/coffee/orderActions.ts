import { Alert } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';

/** When live tracking started per order, so leaving and coming back keeps progress (demo trip). */
export const tripStart = new Map<string, number>();

type Nav = Pick<NativeStackNavigationProp<RootStackParamList>, 'navigate'>;

/** "Track Driver": search for a driver first, or jump back into a trip in progress. */
export function openTracking(navigation: Nav, orderId: string) {
  if (tripStart.has(orderId)) {
    navigation.navigate('DriverTracking', { orderId });
  } else {
    navigation.navigate('SearchingDriver', { orderId });
  }
}

export function confirmCancel(onYes: () => void) {
  Alert.alert('Cancel order?', 'Are you sure you want to cancel this order?', [
    { text: 'No', style: 'cancel' },
    { text: 'Yes, Cancel', style: 'destructive', onPress: onYes },
  ]);
}
