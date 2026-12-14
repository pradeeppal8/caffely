import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { CoffeeTabParamList, RootStackParamList, TabParamList } from './types';
import CoffeeTabBar from '../components/coffee/CoffeeTabBar';
import CoffeeHomeScreen from '../screens/coffee/CoffeeHomeScreen';
import NotificationsScreen from '../screens/coffee/NotificationsScreen';
import PopularMenuScreen from '../screens/coffee/PopularMenuScreen';
import NearbyShopsScreen from '../screens/coffee/NearbyShopsScreen';
import ShopDetailScreen from '../screens/coffee/ShopDetailScreen';
import ProductDetailScreen from '../screens/coffee/ProductDetailScreen';
import VouchersScreen from '../screens/coffee/VouchersScreen';
import PointsScreen from '../screens/coffee/PointsScreen';
import RewardsScreen from '../screens/coffee/RewardsScreen';
import FavoriteCoffeeScreen from '../screens/coffee/FavoriteCoffeeScreen';
import OrdersScreen from '../screens/coffee/OrdersScreen';
import ShopTabScreen from '../screens/coffee/ShopTabScreen';
import {
  TopUpAmountScreen,
  TopUpMethodScreen,
  TransactionHistoryScreen,
  WalletScreen,
} from '../screens/coffee/WalletScreens';
import CheckoutScreen from '../screens/coffee/CheckoutScreen';
import VouchersAvailableScreen from '../screens/coffee/VouchersAvailableScreen';
import ChoosePaymentScreen from '../screens/coffee/ChoosePaymentScreen';
import OrderDetailScreen from '../screens/coffee/OrderDetailScreen';
import { AddAddressScreen, AddressDetailsScreen, SavedAddressScreen } from '../screens/coffee/AddressScreens';
import { AddPaymentScreen, PaymentMethodsScreen } from '../screens/coffee/PaymentScreens';
import {
  AboutScreen,
  HelpCenterScreen,
  LanguageScreen,
  NotificationSettingsScreen,
  PersonalInfoScreen,
  SecurityScreen,
} from '../screens/coffee/SettingsScreens';
import AccountScreen from '../screens/coffee/AccountScreen';
import TabBar from '../components/TabBar';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignInScreen from '../screens/SignInScreen';
import EnterCodeScreen from '../screens/EnterCodeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HomeScreen from '../screens/home/HomeScreen';
import PrayerTimesScreen from '../screens/tabs/PrayerTimesScreen';
import QuranScreen from '../screens/tabs/QuranScreen';
import DonateScreen from '../screens/tabs/DonateScreen';
import MoreScreen from '../screens/tabs/MoreScreen';
import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import AuthWelcomeScreen from '../screens/auth/AuthWelcomeScreen';
import PasswordSignInScreen from '../screens/auth/PasswordSignInScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OtpVerificationScreen from '../screens/auth/OtpVerificationScreen';
import CreateNewPasswordScreen from '../screens/auth/CreateNewPasswordScreen';
import CompleteProfileScreen from '../screens/auth/CompleteProfileScreen';
import AllSetScreen from '../screens/auth/AllSetScreen';
import { useAppTheme } from '../context/ThemeContext';
import { CallProvider } from '../context/CallContext';
import { navigationRef } from './navigationRef';
import ReferralLinkHandler from './ReferralLinkHandler';
import ResponsiveFrame from '../components/ResponsiveFrame';
import {
  DriverInfoScreen,
  DriverTrackingScreen,
  EarnPointsScreen,
  FeedbackThanksScreen,
  MoodScreen,
  RateDriverScreen,
  RateShopScreen,
  SearchingDriverScreen,
  TipScreen,
} from '../screens/coffee/DeliveryScreens';
import ChatScreen from '../screens/coffee/ChatScreen';
import CallScreen from '../screens/coffee/CallScreen';
import DriverModeScreen from '../screens/coffee/DriverModeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => <TabBar {...props} />;

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Prayer" component={PrayerTimesScreen} options={{ title: 'Prayer times' }} />
      <Tab.Screen name="Quran" component={QuranScreen} options={{ title: "Qur'an" }} />
      <Tab.Screen name="Donate" component={DonateScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}

const CoffeeTab = createBottomTabNavigator<CoffeeTabParamList>();

const renderCoffeeTabBar = (props: React.ComponentProps<typeof CoffeeTabBar>) => (
  <CoffeeTabBar {...props} />
);

function CoffeeTabs() {
  const { colors } = useAppTheme();
  return (
    <CoffeeTab.Navigator
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={renderCoffeeTabBar}>
      <CoffeeTab.Screen name="Home" component={CoffeeHomeScreen} />
      <CoffeeTab.Screen name="Shop" component={ShopTabScreen} />
      <CoffeeTab.Screen name="Orders" component={OrdersScreen} />
      <CoffeeTab.Screen name="Wallet" component={WalletScreen} />
      <CoffeeTab.Screen name="Account" component={AccountScreen} />
    </CoffeeTab.Navigator>
  );
}

export default function RootNavigator() {
  const { colors } = useAppTheme();
  // Themed backdrop for the auth flow so transitions never flash white in dark mode.
  const authBg = { contentStyle: { backgroundColor: colors.background } };
  const authFade = { ...authBg, animation: 'fade' as const };
  return (
    <ResponsiveFrame>
    <CallProvider>
    <NavigationContainer ref={navigationRef}>
      <ReferralLinkHandler />
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Splash" component={SplashScreen} options={authFade} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} options={authFade} />
        <Stack.Screen name="AuthWelcome" component={AuthWelcomeScreen} options={authFade} />
        <Stack.Screen name="PasswordSignIn" component={PasswordSignInScreen} options={authBg} />
        <Stack.Screen name="SignUp" component={SignUpScreen} options={authBg} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={authBg} />
        <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} options={authBg} />
        <Stack.Screen name="CreateNewPassword" component={CreateNewPasswordScreen} options={authBg} />
        <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} options={authBg} />
        <Stack.Screen name="AllSet" component={AllSetScreen} options={authFade} />
        <Stack.Screen name="CoffeeMain" component={CoffeeTabs} options={authFade} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} options={authBg} />
        <Stack.Screen name="PopularMenu" component={PopularMenuScreen} options={authBg} />
        <Stack.Screen name="NearbyShops" component={NearbyShopsScreen} options={authBg} />
        <Stack.Screen name="ShopDetail" component={ShopDetailScreen} options={authBg} />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{ ...authBg, animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Vouchers" component={VouchersScreen} options={authBg} />
        <Stack.Screen name="Points" component={PointsScreen} options={authBg} />
        <Stack.Screen name="Rewards" component={RewardsScreen} options={authBg} />
        <Stack.Screen name="FavoriteCoffee" component={FavoriteCoffeeScreen} options={authBg} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={authBg} />
        <Stack.Screen name="VouchersAvailable" component={VouchersAvailableScreen} options={authBg} />
        <Stack.Screen name="ChoosePayment" component={ChoosePaymentScreen} options={authBg} />
        <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={authBg} />
        <Stack.Screen name="TransactionHistory" component={TransactionHistoryScreen} options={authBg} />
        <Stack.Screen name="TopUpAmount" component={TopUpAmountScreen} options={authBg} />
        <Stack.Screen name="TopUpMethod" component={TopUpMethodScreen} options={authBg} />
        <Stack.Screen name="SavedAddress" component={SavedAddressScreen} options={authBg} />
        <Stack.Screen name="AddAddress" component={AddAddressScreen} options={{ ...authBg, animation: 'slide_from_bottom' }} />
        <Stack.Screen name="AddressDetails" component={AddressDetailsScreen} options={authBg} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} options={authBg} />
        <Stack.Screen name="AddPayment" component={AddPaymentScreen} options={{ ...authBg, animation: 'slide_from_bottom' }} />
        <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} options={authBg} />
        <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} options={authBg} />
        <Stack.Screen name="Security" component={SecurityScreen} options={authBg} />
        <Stack.Screen name="Language" component={LanguageScreen} options={authBg} />
        <Stack.Screen name="HelpCenter" component={HelpCenterScreen} options={authBg} />
        <Stack.Screen name="About" component={AboutScreen} options={authBg} />
        <Stack.Screen name="SearchingDriver" component={SearchingDriverScreen} options={authFade} />
        <Stack.Screen name="DriverTracking" component={DriverTrackingScreen} options={authFade} />
        <Stack.Screen name="DriverInfo" component={DriverInfoScreen} options={authBg} />
        <Stack.Screen name="EarnPoints" component={EarnPointsScreen} options={authFade} />
        <Stack.Screen name="Mood" component={MoodScreen} options={authBg} />
        <Stack.Screen name="RateDriver" component={RateDriverScreen} options={authBg} />
        <Stack.Screen name="Tip" component={TipScreen} options={authBg} />
        <Stack.Screen name="RateShop" component={RateShopScreen} options={authBg} />
        <Stack.Screen name="FeedbackThanks" component={FeedbackThanksScreen} options={authFade} />
        <Stack.Screen name="Chat" component={ChatScreen} options={authBg} />
        <Stack.Screen name="Call" component={CallScreen} options={{ ...authFade, gestureEnabled: false }} />
        <Stack.Screen name="DriverMode" component={DriverModeScreen} options={authBg} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="EnterCode" component={EnterCodeScreen} />
        <Stack.Screen name="Main" component={MainTabs} options={{ animation: 'fade' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    </CallProvider>
    </ResponsiveFrame>
  );
}
