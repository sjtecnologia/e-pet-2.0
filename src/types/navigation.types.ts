import { Pet } from './database.types';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  AddAddress: undefined;
  MainTabs: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
  NewPet: undefined;
  PetCard: { pet: Pet };
  EditPet: { pet: Pet };
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  EditProfile: undefined;
  ManageAddresses: undefined;
  Notifications: undefined;
  Privacy: undefined;
  Help: undefined;
};

export type SearchStackParamList = {
  Search: undefined;
};

export type MainTabsParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  ProfileTab: undefined;
};
