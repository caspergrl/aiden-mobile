import { Tabs } from 'expo-router';
import { Home, CalendarDays, ClipboardList, Shield, MessageCircle } from 'lucide-react-native';

const C = {
  rose: '#c87070',
  muted: '#9a9090',
  bg: '#f5f0ee',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.rose,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#ede8e5',
          borderTopWidth: 1,
          paddingBottom: 2,
          paddingTop: 2,
          paddingHorizontal: 26,
          height: 54,
        },
        tabBarLabelStyle: { fontSize: 9, fontWeight: '600' },
        tabBarItemStyle: { paddingHorizontal: 0 },
        tabBarIconStyle: { marginBottom: -2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Home size={22} color={color} /> }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: ({ color }) => <CalendarDays size={22} color={color} /> }} />
      <Tabs.Screen name="list" options={{ title: 'Tasks', tabBarIcon: ({ color }) => <ClipboardList size={22} color={color} /> }} />
      <Tabs.Screen name="insurance" options={{ title: 'Insurance', tabBarIcon: ({ color }) => <Shield size={22} color={color} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Ask Aiden', tabBarIcon: ({ color }) => <MessageCircle size={22} color={color} /> }} />
    </Tabs>
  );
}
