import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, SafeAreaView } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function Footer() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.navigate("Dashboard")} style={styles.button}>
          <Text style={styles.link}>🏠 Home</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Profile")} style={styles.button}>
          <Text style={styles.link}>👤 Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Settings")} style={styles.button}>
          <Text style={styles.link}>⚙️ Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const FOOTER_HEIGHT = 60;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#fff",
    paddingBottom: Platform.OS === "android" ? 4 : 0,
  },
  container: {
    height: FOOTER_HEIGHT,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  link: {
    fontSize: 16,
    color: "#090909ff",
    fontWeight: "600",
  },
});
