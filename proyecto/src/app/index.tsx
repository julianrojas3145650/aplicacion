import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay, 
  withSpring 
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  // Animations
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(50);
  const buttonScale = useSharedValue(0.9);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 800 });
    translateY.value = withSpring(0, { damping: 12, stiffness: 90 });
    buttonScale.value = withDelay(400, withSpring(1, { damping: 10, stiffness: 100 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
    opacity: buttonScale.value,
  }));

  return (
    <View style={styles.container}>
      {/* Decorative Background Elements */}
      <View style={styles.circleTopRight} />
      <View style={styles.circleBottomLeft} />

      <Animated.View style={[styles.content, animatedStyle]}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.logo}
            contentFit="contain"
          />
        </View>

        <Text style={styles.title}>Task App</Text>
        
        <View style={styles.card}>
          <Text style={styles.welcomeText}>
            Bienvenido a tu gestor
          </Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>
            ADSO-3145650
          </Text>
          <Text style={styles.credits}>
            Desarrollado por{'\n'}
            <Text style={styles.author}>Julian Rojas Canacue</Text>
          </Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.buttonContainer, buttonAnimatedStyle]}>
        <Pressable 
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed
          ]} 
          onPress={() => router.push('/login' as any)}
        >
          <Text style={styles.buttonText}>Comenzar ahora</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // Slate 900
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleTopRight: {
    position: 'absolute',
    top: -width * 0.2,
    right: -width * 0.2,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#1e293b', // Slate 800
    opacity: 0.6,
  },
  circleBottomLeft: {
    position: 'absolute',
    bottom: -width * 0.3,
    left: -width * 0.3,
    width: width,
    height: width,
    borderRadius: width * 0.5,
    backgroundColor: '#0284c7', // Sky 600
    opacity: 0.15,
  },
  content: {
    width: '100%',
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  logoContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#ffffff',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logo: {
    width: 65,
    height: 65,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 40,
    letterSpacing: 1,
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(30, 41, 59, 0.7)', // Slate 800 with opacity
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#e2e8f0', // Slate 200
    textAlign: 'center',
  },
  divider: {
    width: 40,
    height: 3,
    backgroundColor: '#0ea5e9', // Sky 500
    borderRadius: 2,
    marginVertical: 16,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#38bdf8', // Sky 400
    marginBottom: 10,
  },
  credits: {
    fontSize: 14,
    color: '#94a3b8', // Slate 400
    textAlign: 'center',
    lineHeight: 22,
  },
  author: {
    fontWeight: 'bold',
    color: '#cbd5e1', // Slate 300
    fontSize: 16,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 50,
    width: '100%',
    paddingHorizontal: 30,
  },
  button: {
    backgroundColor: '#0ea5e9', // Sky 500
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#0ea5e9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonPressed: {
    backgroundColor: '#0284c7', // Sky 600
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});
