import React from "react";
import { MD3LightTheme, MD3DarkTheme, PaperProvider } from "react-native-paper";
import { useColorScheme } from "react-native";

const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#7C3AED",
    primaryContainer: "#EDE9FE",
    secondary: "#06B6D4",
    secondaryContainer: "#CFFAFE",
    tertiary: "#10B981",
    tertiaryContainer: "#D1FAE5",
    error: "#EF4444",
    errorContainer: "#FEE2E2",
    background: "#F9FAFB",
    surface: "#FFFFFF",
    surfaceVariant: "#F3F4F6",
    outline: "#D1D5DB",
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#A78BFA",
    primaryContainer: "#5B21B6",
    secondary: "#22D3EE",
    secondaryContainer: "#0E7490",
    tertiary: "#34D399",
    tertiaryContainer: "#047857",
    error: "#F87171",
    errorContainer: "#991B1B",
    background: "#111827",
    surface: "#1F2937",
    surfaceVariant: "#374151",
    outline: "#4B5563",
  },
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? darkTheme : lightTheme;

  return <PaperProvider theme={theme}>{children}</PaperProvider>;
};

export { lightTheme, darkTheme };
