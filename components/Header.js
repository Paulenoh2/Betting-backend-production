import React from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Text,
  Platform,
  StatusBar,
} from "react-native";
import { MaterialCommunityIcons, FontAwesome5, Ionicons } from "@expo/vector-icons";

export default function Header() {
  const openLink = (url) => {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open URL:", err)
    );
  };

  return (
    <View style={styles.safeArea}>
      <View style={styles.container}>
        {/* Left: Logo + Welcome */}
        <View style={styles.logoContainer}>
          <Image source={require("../assets/logo1.jpg")} style={styles.logo} />
          <Text style={styles.welcomeText}>Welcome!</Text>
        </View>

        {/* Right: Social Media Icons */}
        <View style={styles.iconsContainer}>
          <TouchableOpacity onPress={() => openLink("https://www.facebook.com/yourpage")}>
            <MaterialCommunityIcons name="facebook" size={24} color="#1877F2" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openLink("https://m.me/yourusername")}>
            <MaterialCommunityIcons name="facebook-messenger" size={24} color="#006AFF" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openLink("https://wa.me/1234567890")}>
            <FontAwesome5 name="whatsapp" size={24} color="#25D366" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openLink("https://www.instagram.com/yourusername")}>
            <Ionicons name="logo-instagram" size={24} color="#E4405F" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openLink("https://twitter.com/yourusername")}>
            <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
const ICON_SIZE = 24; // height of icons, logo, and text

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#141313ff",
    paddingTop: Platform.OS === "android" 
      ? StatusBar.currentHeight + 8 // push down slightly on Android
      : 8, // iOS safe area
  },
  container: {
    height: ICON_SIZE, // header height = icon height
    backgroundColor: "#030303ff",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    alignItems: "center",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    resizeMode: "contain",
  },
  welcomeText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    height: ICON_SIZE,
    textAlignVertical: "center",
  },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});