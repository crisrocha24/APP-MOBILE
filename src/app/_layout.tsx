
import { Tabs } from "expo-router";

import { LifestyleProvider } from "../context/LifestyleContext";

/*
 * Layout principal do LifeStyle.
 *
 * O LifestyleProvider disponibiliza os dados compartilhados
 * para todas as telas do aplicativo.
 */
export default function RootLayout() {
  return (
    <LifestyleProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
        }}
      />
    </LifestyleProvider>
  );
}
