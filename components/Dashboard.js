import React, { useContext, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  StatusBar,
  Platform,
} from "react-native";
import { AuthContext } from "../config/AuthContext";

const { width } = Dimensions.get("window");
const isPhone = width < 768;

const sliderImages = [
  require("../assets/slide1.jpg"),
  require("../assets/slide2.jpg"),
  require("../assets/slide3.jpg"),
];

const postRoutes = [
  { id: 1, name: "Predict Soccer", screen: "CreatePrediction" },
  { id: 2, name: "Predict Number", screen: "CreateNumberPrediction" },
    { id: 3, name: "Post Code", screen: "CreateCode" },
    
];

export default function Dashboard({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const sliderRef = useRef(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  const isWeb = Platform.OS === "web";

  // Auto slider
  useEffect(() => {
    const interval = setInterval(() => {
      const next = (sliderIndex + 1) % sliderImages.length;
      setSliderIndex(next);
      sliderRef.current?.scrollTo({
        x: next * width * 0.8,
        animated: true,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [sliderIndex]);

  if (!user) return null;

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b0b" }}>
      <StatusBar barStyle="light-content" backgroundColor="#111" />

      {/* ===== TOP HEADER ===== */}
      <View style={styles.topHeader}>
        <Text style={styles.logo}>⚽ ZAPIRO APP</Text>

        <View style={styles.headerActions}>
          <Text style={styles.balance}>R {user.balance || "0.00"}</Text>

          <TouchableOpacity style={styles.signOutBtn} onPress={logout}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ===== NAV BAR ===== */}
      <View style={styles.navBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {postRoutes.map(route => (
            <TouchableOpacity
              key={route.id}
              style={styles.navBtn}
              onPress={() => navigation.navigate(route.screen)}
            >
              <Text numberOfLines={1} style={styles.navItem}>
                {route.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* PROFILE BUTTON */}
        {isWeb ? (
          <TouchableOpacity
            style={styles.accountButton}
            onMouseEnter={() => setMenuOpen(true)}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <Text style={styles.profileText}>👤 Profile</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.accountButton}
            onPress={() => setMenuOpen(prev => !prev)}
          >
            <Text style={styles.profileText}>👤 Profile</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ===== MAIN CONTENT ===== */}
      <ScrollView>

        {/* SLIDER */}
        <ScrollView
          ref={sliderRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ marginVertical: 15 }}
          contentContainerStyle={{ paddingHorizontal: 10 }}
        >
          {sliderImages.map((img, idx) => (
            <Image key={idx} source={img} style={styles.sliderImage} />
          ))}
        </ScrollView>

        {/* ===== DASHBOARD ===== */}
        <View style={styles.dashboardMain}>

          {/* LEFT PANEL */}
          <View style={styles.panel}>
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => navigation.navigate("SoccerPrediction")}
              >
                <Text
                  style={styles.cardTitle}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  View Popular Matches Predictions 
                </Text>
              </TouchableOpacity>

               <TouchableOpacity onPress={() => navigation.navigate("ViewCode")}>
                <Text style={styles.cardItem}>⚽Codes Predictions</Text>
              </TouchableOpacity>


              <TouchableOpacity onPress={() => navigation.navigate("SoccerPrediction")}>
                <Text style={styles.cardItem}>⚽Soccers Predictions|Sport Stake|Soccer13</Text>
              </TouchableOpacity>
                 
          

              <Text
                  style={styles.cardTitle}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  <></>
                  
                   Other Related Soccer Predictions
                </Text>
                     {/* ===== SPORT STAKE ===== */}
              <TouchableOpacity onPress={() => navigation.navigate("CreatePrediction")}>
                <Text style={styles.cardItem}>⚽ Create Sport Stake PRedictions</Text>
              </TouchableOpacity>


              <TouchableOpacity onPress={() => navigation.navigate("SoccerPrediction")}>
                <Text style={styles.cardItem}>⚽ View all  Sport Stake Predictions</Text>
              </TouchableOpacity>


                   {/* ===== SOCCER 13===== */}
              <TouchableOpacity onPress={() => navigation.navigate("CreatePrediction")}>
                <Text style={styles.cardItem}> ⚽ Create Soccer 13 Predictions</Text>
              </TouchableOpacity>

             <TouchableOpacity onPress={() => navigation.navigate("SoccerPrediction")}>
                <Text style={styles.cardItem}>⚽ View  all Soccer  13 Predictions</Text>
              </TouchableOpacity>

            </View>
          </View>

          {/* CENTER PANEL */}
          <View style={styles.panel}>
            <Image
              source={require("../assets/soccer.jpg")}
              style={styles.centerImage}
            />
          </View>

          {/* RIGHT PANEL */}
          <View style={styles.panel}>
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => navigation.navigate("NumberPrediction")}
              >
                <Text
                  style={styles.cardTitle}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  Some Popular Numbers Predictions
                </Text>
              </TouchableOpacity>
              
                  <TouchableOpacity onPress={() => navigation.navigate("NumberPrediction")}>
                <Text style={styles.cardItem}>⚽ View  Numbers Predictions</Text>
              </TouchableOpacity>

            </View>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 ZAPIRO APP</Text>
        </View>
      </ScrollView>

      {/* ===== PROFILE DROPDOWN ===== */}
      {menuOpen && (
        <View
          style={styles.accountDropdown}
          onMouseEnter={() => isWeb && setMenuOpen(true)}
          onMouseLeave={() => isWeb && setMenuOpen(false)}
        >
          <View style={styles.accountInfo}>
            <Text style={styles.accountInfoText}>Email: {user.email}</Text>
            <Text style={styles.accountInfoText}>
              Username: {user.username || "N/A"}
            </Text>
          </View>

          {["Deposit", "Withdraw", "My Details", "My Statements", "Change Password"].map(item => (
            <TouchableOpacity key={item} style={styles.accountItem}>
              <Text style={styles.accountItemText}>{item}</Text>
            </TouchableOpacity>
          ))}

          {!isWeb && (
            <TouchableOpacity
              style={[styles.accountItem, { backgroundColor: "#333" }]}
              onPress={() => setMenuOpen(false)}
            >
              <Text style={[styles.accountItemText, { color: "#ffd700" }]}>
                Close
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
 topHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  paddingHorizontal: 15,
  paddingVertical: 10, // smaller vertical padding
  paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 20) : 10, // less push
  backgroundColor: "#111",
  borderBottomWidth: 2,
  borderBottomColor: "#ffd700",
  marginBottom: 4, // adds space below header so it doesn't block
  zIndex: 1, // keep low so other headers are below properly
},


  logo: { color: "#ffd700", fontSize: 20, fontWeight: "bold" },

  headerActions: { flexDirection: "row", alignItems: "center" },
  balance: {
    color: "#fff",
    backgroundColor: "#222",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },

  signOutBtn: {
    backgroundColor: "#d32f2f",
    padding: 8,
    borderRadius: 6,
  },
  signOutText: { color: "#fff", fontWeight: "bold" },

  navBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#222",
    paddingVertical: 8,
  },

  navBtn: { paddingHorizontal: 10 },
  navItem: { color: "#fff", fontWeight: "bold", fontSize: 12 },

  accountButton: {
    backgroundColor: "#333",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 6,
  },

  profileText: { color: "#fff", fontWeight: "bold" },

  sliderImage: {
    width: width * 0.8,
    height: 180,
    borderRadius: 10,
    marginRight: 10,
  },

  // ===== DASHBOARD =====
  dashboardMain: {
  flexDirection: isPhone ? "column" : "row",
  padding: 12,
  gap: 12,
  marginTop: 50, // increase top margin to push dashboard down
},

  panel: { width: "100%" },

  card: {
    backgroundColor: "#1c1c1c",
    borderRadius: 10,
    padding: 15,
  },

  cardTitle: {
    color: "#ffd700",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
  },

  cardItem: {
    color: "#fff",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },

  centerImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },

  footer: {
    padding: 15,
    alignItems: "center",
    backgroundColor: "#111",
    marginTop: 20,
  },

  footerText: { color: "#fff" },

  accountDropdown: {
    position: "absolute",
    top: Platform.OS === "android" ? 120 : 100,
    right: 10,
    width: 240,
    backgroundColor: "#222",
    borderRadius: 8,
    zIndex: 9999,
    elevation: 20,
  },

  accountInfo: {
    padding: 12,
    backgroundColor: "#333",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },

  accountInfoText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },

  accountItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },

  accountItemText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
