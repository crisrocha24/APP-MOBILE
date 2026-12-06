
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { LifestyleProvider } from "../context/LifestyleContext";
import { cores } from "../styles/tema";

/*
 * Layout principal do LifeStyle.
 *
 * Organiza a navegação inferior, os nomes e os ícones
 * de cada tela do aplicativo.
 *
 * O LifestyleProvider compartilha os dados entre as telas.
 */

export default function RootLayout() {
  return (
    <LifestyleProvider>
      <Tabs
        screenOptions={{
          // Oculta o cabeçalho superior.
          headerShown: false,

          // Cores dos ícones e textos das abas.
          tabBarActiveTintColor: cores.verdeClaro,
          tabBarInactiveTintColor: cores.textoSecundario,

          // Aparência da barra inferior.
          tabBarStyle: {
            backgroundColor: cores.superficie,
            borderTopColor: cores.borda,
            height: 68,
            paddingTop: 6,
            paddingBottom: 6,
          },

          // Aparência dos nomes das abas.
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "600",
          },
        }}
      >
        <Tabs.Screen
          name="perfil"
          options={{
            title: "Perfil",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="index"
          options={{
            title: "Início",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="agua"
          options={{
            title: "Água",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="water-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="cafe"
          options={{
            title: "Café",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cafe-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="estudos"
          options={{
            title: "Estudos",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="book-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="metas"
          options={{
            title: "Metas",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flag-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="historico"
          options={{
            title: "Histórico",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="time-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </LifestyleProvider>
  );
}
