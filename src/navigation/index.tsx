import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import { colors } from '../constants/colors';
import { DashboardStackParamList, RootStackParamList, ProfileStackParamList, MainTabsParamList } from '../types/navigation.types';

import { useAuth } from '../contexts/AuthContext';

import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
// @ts-ignore
import AddAddressScreen from '../screens/Auth/AddAddressScreen';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
// @ts-ignore
import NewPetScreen from '../screens/Dashboard/NewPetScreen';
import PetCardScreen from '../screens/Dashboard/PetCardScreen';
// @ts-ignore
import EditPetScreen from '../screens/Dashboard/EditPetScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import EditProfileScreen from '../screens/Profile/EditProfileScreen';
import NotificationsScreen from '../screens/Profile/NotificationsScreen';
import PrivacyScreen from '../screens/Profile/PrivacyScreen';
import HelpScreen from '../screens/Profile/HelpScreen';
import ManageAddressesScreen from '../screens/Profile/ManageAddressesScreen';
import SearchScreen from '../screens/Search/SearchScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const DashboardStack_Navigator = createNativeStackNavigator<DashboardStackParamList>();
const ProfileStack_Navigator = createNativeStackNavigator<ProfileStackParamList>();
const Tab = createBottomTabNavigator<MainTabsParamList>();

function AuthStack() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 300,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="AddAddress" component={AddAddressScreen} />
    </Stack.Navigator>
  );
}

function DashboardStack() {
  return (
    <DashboardStack_Navigator.Navigator 
      screenOptions={{ 
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 300,
      }}
    >
      <DashboardStack_Navigator.Screen name="Dashboard" component={DashboardScreen} />
      <DashboardStack_Navigator.Screen name="NewPet" component={NewPetScreen} />
      <DashboardStack_Navigator.Screen name="PetCard" component={PetCardScreen} options={{ animation: 'fade_from_bottom' }} />
      <DashboardStack_Navigator.Screen name="EditPet" component={EditPetScreen} />
    </DashboardStack_Navigator.Navigator>
  );
}

function ProfileStack() {
  return (
    <ProfileStack_Navigator.Navigator 
      screenOptions={{ 
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 300,
      }}
    >
      <ProfileStack_Navigator.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack_Navigator.Screen name="EditProfile" component={EditProfileScreen} />
      <ProfileStack_Navigator.Screen name="ManageAddresses" component={ManageAddressesScreen} />
      <ProfileStack_Navigator.Screen name="Notifications" component={NotificationsScreen} />
      <ProfileStack_Navigator.Screen name="Privacy" component={PrivacyScreen} />
      <ProfileStack_Navigator.Screen name="Help" component={HelpScreen} />
    </ProfileStack_Navigator.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'SearchTab') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={Platform.OS === 'ios' ? 28 : size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray500,
        tabBarStyle: Platform.OS === 'ios' ? {
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderTopWidth: 0,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 90,
          paddingTop: 12,
          paddingBottom: 28,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
        } : {
          backgroundColor: '#fff',
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          height: 80,
          paddingTop: 10,
          paddingBottom: 20,
        },
        tabBarLabelStyle: Platform.OS === 'ios' ? {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
        } : {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={DashboardStack}
        options={{ tabBarLabel: 'Início' }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{ tabBarLabel: 'Buscar' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  const { user, loading } = useAuth();
  const [hasAddress, setHasAddress] = useState<boolean | null>(null);
  const [checkingAddress, setCheckingAddress] = useState(true);

  useEffect(() => {
    if (user) {
      checkUserAddress();
    } else {
      setCheckingAddress(false);
    }
  }, [user]);

  const checkUserAddress = async () => {
    if (!user) return;

    setCheckingAddress(true);
    try {
      // Verifica se o usuário tem algum endereço cadastrado na tabela addresses
      const { data, error } = await supabase
        .from('addresses')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      // Se tem pelo menos um endereço cadastrado, considera que tem endereço
      setHasAddress(!!data && data.length > 0);
    } catch (error) {
      console.error('Error checking address:', error);
      setHasAddress(false);
    } finally {
      setCheckingAddress(false);
    }
  };

  // Callback para atualizar quando o endereço for salvo
  const onAddressSaved = () => {
    setHasAddress(true);
  };

  // Não renderiza nada até carregar completamente
  if (loading || checkingAddress || (user && hasAddress === null)) {
    return null;
  }

  return (
    <NavigationContainer>
      {user ? (
        hasAddress ? <MainTabs /> : <AddressOnboarding onComplete={onAddressSaved} />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}

function AddressOnboarding({ onComplete }: { onComplete: () => void }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AddAddress">
        {(props) => <AddAddressScreen {...props} onComplete={onComplete} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
