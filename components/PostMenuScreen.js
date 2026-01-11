import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  StatusBar,
} from "react-native";

const { width } = Dimensions.get("window");

export default function PostMenuScreen({ navigation }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoverDropdown, setHoverDropdown] = useState(false);
  const sliderRef = useRef();
  const [sliderIndex, setSliderIndex] = useState(0);

  // Dummy user for display
  const user = {
    email: "user@example.com",
    username: "User123",
    balance: "500.00",
  };

  // Slider images
  const sliderImages = [
    require("../assets/slide1.jpg"),
    require("../assets/slide2.jpg"),
    require("../assets/slide3.jpg"),
  ];

  // Slider auto-scroll
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (sliderIndex + 1) % sliderImages.length;
      setSliderIndex(nextIndex);
      sliderRef.current?.scrollTo({ x: nextIndex * width * 0.8, animated: true });
    }, 3000);
    return () => clearInterval(interval);
  }, [sliderIndex]);

  const postRoutes = [
    { id: 1, name: "Post Soccer Prediction", icon: "⚽", screen: "PostSoccerPredictions" },
    { id: 2, name: "Post Numbers Prediction", icon: "🔢", screen: "PostNumberPredictions" },
    { id: 3, name: "Post a Property To Sell or Rent", icon: "🏠", screen: "PostProperty" },
    { id: 4, name: "Post as a Professional", icon: "🏠", screen: "PostProfessional" },
  ];

  const handleSignOut = () => {
    // Example sign-out
    alert("Sign Out clicked!");
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#111" />

      {/* MAIN SCROLLVIEW */}
      <ScrollView
        style={styles.container}
        onScroll={() => setMenuOpen(false)}
        scrollEventThrottle={16}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <Text style={styles.logo}>⚽ZAPIRO PREDICTIONS APP</Text>
          <View style={styles.headerActions}>
            <Text style={styles.balance}>
              Balance: <Text style={{ fontWeight: "bold" }}>R {user.balance || "0.00"}</Text>
            </Text>
            <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Navigation Bar */}
        <View style={styles.navBar}>
          {postRoutes.map((route) => (
            <TouchableOpacity
              key={route.id}
              onPress={() => navigation.navigate(route.screen)}
            >
              <Text style={styles.navItem}>{route.name}</Text>
            </TouchableOpacity>
          ))}

          {/* USER PROFILE BUTTON */}
          <TouchableOpacity
            style={styles.accountButton}
            onPress={() => setMenuOpen(!menuOpen)}
            onMouseEnter={() => setMenuOpen(true)}
            onMouseLeave={() => { if (!hoverDropdown) setMenuOpen(false); }}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>👤 User Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Slider */}
        <ScrollView
          ref={sliderRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ marginVertical: 15 }}
          contentContainerStyle={{ paddingHorizontal: 10 }}
        >
          {sliderImages.map((img, index) => (
            <Image key={index} source={img} style={styles.sliderImage} />
          ))}
        </ScrollView>

        {/* Dashboard Panels */}
        <View style={styles.dashboardMain}>
          {/* LEFT */}
          <View style={styles.leftPanel}>
            <View style={[styles.card, { marginTop: 10 }]}>
              <Text style={styles.cardTitle}>Soccer Predictions</Text>
              <Text style={styles.cardItem}>⚽ Soccer 13</Text>
              <Text style={styles.cardItem}>⚽ Soccer 10</Text>
              <Text style={styles.cardItem}>⚽ Soccer 6</Text>
              <Text style={styles.cardItem}>⚽ Soccer 4</Text>
            </View>
          </View>

          {/* CENTER */}
          <View style={styles.centerPanel}>
            <Image
              source={require("../assets/soccer.jpg")}
              style={styles.centerImage}
              resizeMode="cover"
            />
          </View>

          {/* RIGHT */}
          <View style={styles.rightPanel}>
            <View style={[styles.card, { marginTop: 10 }]}>
              <Text style={styles.cardTitle}>Number Predictions</Text>
              <Text style={styles.cardItem}>🔢 UK49</Text>
              <Text style={styles.cardItem}>🔢 PowerBall</Text>
              <Text style={styles.cardItem}>🔢 EuroMillions</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* DROPDOWN OUTSIDE SCROLLVIEW */}
      {menuOpen && (
        <View
          style={styles.accountDropdown}
          onMouseEnter={() => setHoverDropdown(true)}
          onMouseLeave={() => { setHoverDropdown(false); setMenuOpen(false); }}
        >
          <View style={styles.accountInfo}>
            <Text style={styles.accountInfoText}>Email: {user.email}</Text>
            <Text style={styles.accountInfoText}>Username: {user.username}</Text>
          </View>

          <TouchableOpacity style={styles.accountItem}>
            <Text style={styles.accountItemText}>Deposit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accountItem}>
            <Text style={styles.accountItemText}>Withdraw</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accountItem}>
            <Text style={styles.accountItemText}>My Details</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accountItem}>
            <Text style={styles.accountItemText}>My Statements</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accountItem}>
            <Text style={styles.accountItemText}>Change Password</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0b0b" },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#111",
    padding: 15,
    borderBottomWidth: 2,
    borderBottomColor: "#ffd700",
  },
  logo: { fontSize: 22, fontWeight: "bold", color: "#ffd700" },
  headerActions: { flexDirection: "row", alignItems: "center" },
  balance: { backgroundColor: "#222", padding: 8, borderRadius: 8, color: "#fff", fontWeight: "bold", marginHorizontal: 10 },
  signOutBtn: { backgroundColor: "#d32f2f", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  signOutText: { color: "#fff", fontWeight: "bold" },

  navBar: { flexDirection: "row", justifyContent: "space-around", backgroundColor: "#222", paddingVertical: 10 },
  navItem: { color: "#fff", fontWeight: "bold" },
  accountButton: { backgroundColor: "#222", padding: 6, borderRadius: 6 },

  dashboardMain: { flexDirection: "row", padding: 15, justifyContent: "space-between" },
  leftPanel: { flex: 1, marginRight: 5 },
  centerPanel: { flex: 1, marginHorizontal: 0, justifyContent: "center", alignItems: "center" },
  rightPanel: { flex: 1, marginLeft: 5 },

  card: { backgroundColor: "#1c1c1c", borderWidth: 1, borderColor: "#333", borderRadius: 10, padding: 15, marginBottom: 10 },
  cardTitle: { color: "#ffd700", fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  cardItem: { color: "#fff", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: "#333" },

  centerImage: { width: "100%", height: 200, borderRadius: 10 },
  sliderImage: { width: width * 0.8, height: 200, borderRadius: 10, marginRight: 10 },

  accountDropdown: {
    position: "absolute",
    top: 70,
    right: 10,
    width: 220,
    backgroundColor: "#222",
    borderRadius: 6,
    zIndex: 9999,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    paddingVertical: 5,
  },
  accountInfo: { paddingVertical: 10, paddingHorizontal: 15, backgroundColor: "#333", borderRadius: 6, marginBottom: 5 },
  accountInfoText: { color: "#fff", fontWeight: "bold", fontSize: 14, marginBottom: 2 },
  accountItem: { paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: "#555", backgroundColor: "#222" },
  accountItemText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
