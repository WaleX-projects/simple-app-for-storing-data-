import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        // Global styles for all screens
        headerStyle: {
          backgroundColor: '#007AFF', // Clean blue theme
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      {/* The 'index' screen refers to your grid/list. 
        We can set its specific title here.
      */}
      <Stack.Screen 
        name="index" 
        options={{ 
          title: "My Information Grid" 
        }} 
      />

      {/* The 'details' screen (make sure your file is named details.tsx)
      */}
      <Stack.Screen 
        name="details" 
        options={{ 
          title: "Detailed View",
          headerBackTitle: "Back" 
        }} 
      />
    </Stack>
  );
}