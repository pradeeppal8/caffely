import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Prayer: undefined;
  Quran: undefined;
  Donate: undefined;
  More: undefined;
};

export type CoffeeTabParamList = {
  Home: undefined;
  Shop: undefined;
  Orders: undefined;
  Wallet: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  /** Coffee app home (bottom tabs) — where the auth flow lands. */
  CoffeeMain: NavigatorScreenParams<CoffeeTabParamList> | undefined;
  Notifications: undefined;
  PopularMenu: undefined;
  NearbyShops: undefined;
  ShopDetail: { shopId: string };
  /** `lineId` = edit that basket line; `shopId` = shop the item is ordered from. */
  ProductDetail: { itemId: string; shopId?: string; lineId?: string };
  Checkout: undefined;
  VouchersAvailable: undefined;
  ChoosePayment: undefined;
  OrderDetail: { orderId: string };
  TransactionHistory: undefined;
  TopUpAmount: undefined;
  TopUpMethod: { amount: number };
  SavedAddress: undefined;
  /** `addressId` = change an existing address. */
  AddAddress: { addressId?: string };
  AddressDetails: { line: string; addressId?: string };
  PaymentMethods: undefined;
  AddPayment: undefined;
  PersonalInfo: undefined;
  NotificationSettings: undefined;
  Security: undefined;
  Language: undefined;
  HelpCenter: undefined;
  About: undefined;
  SearchingDriver: { orderId: string };
  DriverTracking: { orderId: string };
  DriverInfo: { orderId: string };
  EarnPoints: { orderId: string };
  Mood: { orderId: string };
  RateDriver: { orderId: string };
  Tip: { orderId: string; rating: number };
  RateShop: { orderId: string };
  FeedbackThanks: undefined;
  Chat: { roomId: string; role: 'customer' | 'driver'; peerName: string; title?: string };
  Call: {
    roomId: string;
    role: 'customer' | 'driver';
    video: boolean;
    incoming: boolean;
    callId: string;
    peerName: string;
  };
  DriverMode: undefined;
  Vouchers: undefined;
  Points: undefined;
  Rewards: undefined;
  FavoriteCoffee: undefined;
  Splash: undefined;
  Onboarding: undefined;
  AuthWelcome: undefined;
  PasswordSignIn: undefined;
  /** `referral` comes from a scanned referral QR / invite link. */
  SignUp: { referral?: string } | undefined;
  ForgotPassword: { email?: string } | undefined;
  OtpVerification: { email: string };
  /** mode 'change' (from Security) goes back instead of signing in. */
  CreateNewPassword: { email: string; mode?: 'reset' | 'change' };
  CompleteProfile: undefined;
  AllSet: undefined;
  Welcome: undefined;
  SignIn: undefined;
  EnterCode: { destination: string; method: 'email' | 'mobile' };
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Profile: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
