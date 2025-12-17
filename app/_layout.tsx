import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)/login" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="invite/[code]" />
      <Stack.Screen name="group/[id]/expenses" />
      <Stack.Screen name="group/[id]/expense-new" />
      <Stack.Screen name="group/[id]/settle" />
      <Stack.Screen name="group/[id]/tasks" />
      <Stack.Screen name="group/[id]/task-new" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
