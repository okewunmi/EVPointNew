// import React, { useState } from 'react';
// import { TextInput, Pressable, Alert } from 'react-native';
// import { Link, router } from 'expo-router';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import { useAuth } from '@/context/AuthContext';

// export default function SignInScreen() {
//   const { signIn, signInWithGoogle } = useAuth();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [submitting, setSubmitting] = useState(false);

//   const handleSignIn = async () => {
//     setSubmitting(true);
//     const { error } = await signIn(email, password);
//     setSubmitting(false);

//     if (error) {
//       Alert.alert('Sign in failed', error.message);
//       return;
//     }
//     router.replace('/(tabs)');
//   };

//   const handleGoogleSignIn = async () => {
//     const { error } = await signInWithGoogle();
//     if (error) {
//       Alert.alert('Google sign-in failed', error.message);
//       return;
//     }
//     router.replace('/(tabs)');
//   };

//   return (
//     <ThemedView style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
//       <ThemedText type="title" style={{ marginBottom: 24 }}>Sign In</ThemedText>

//       <TextInput
//         placeholder="Email"
//         autoCapitalize="none"
//         keyboardType="email-address"
//         value={email}
//         onChangeText={setEmail}
//         style={{ borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12 }}
//       />
//       <TextInput
//         placeholder="Password"
//         secureTextEntry
//         value={password}
//         onChangeText={setPassword}
//         style={{ borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 20 }}
//       />

//       <Pressable onPress={handleSignIn} disabled={submitting} style={{ backgroundColor: '#0a7ea4', padding: 14, borderRadius: 8, alignItems: 'center' }}>
//         <ThemedText style={{ color: '#fff' }}>{submitting ? 'Signing in…' : 'Sign In'}</ThemedText>
//       </Pressable>
//       <Pressable
//         onPress={handleGoogleSignIn}
//         style={{ borderWidth: 1, borderColor: '#ccc', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 12 }}
//       >
//         <ThemedText>Continue with Google</ThemedText>
//       </Pressable>

//       <Link href="/(auth)/sign-up" style={{ marginTop: 16, textAlign: 'center' }}>
//         <ThemedText type="link">Don't have an account? Sign up</ThemedText>
//       </Link>
//     </ThemedView>
//   );
// }
import { useState } from 'react';
import { Pressable, Image, StyleSheet, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function SignInScreen() {
  const { signInWithGoogle } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const buttonColor = useThemeColor({}, 'button');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({ light: '#E0E0E0', dark: '#3A3D46' }, 'icon');

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    const { error } = await signInWithGoogle();
    setSubmitting(false);

    if (error) {
      Alert.alert('Google sign-in failed', error.message);
      return;
    }
    // The (tabs) layout sends users with an incomplete profile to onboarding
    router.replace('/(tabs)');
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Image
          source={require('@/assets/images/signin-illustration.png')}
          style={styles.illustration}
          resizeMode="contain"
        />

        <ThemedText type="title" style={styles.heading}>Let's you in</ThemedText>

        <Pressable
          style={[styles.socialButton, { borderColor }]}
          onPress={handleGoogleSignIn}
          disabled={submitting}
        >
          <Ionicons name="logo-google" size={20} color="#4285F4" />
          <ThemedText style={styles.socialButtonText}>
            {submitting ? 'Signing in…' : 'Continue with Google'}
          </ThemedText>
        </Pressable>

        <Pressable style={[styles.socialButton, { borderColor, opacity: 0.5 }]} disabled>
          <Ionicons name="logo-facebook" size={20} color="#1877F2" />
          <ThemedText style={styles.socialButtonText}>Continue with Facebook</ThemedText>
        </Pressable>

        <Pressable style={[styles.socialButton, { borderColor, opacity: 0.5 }]} disabled>
          <Ionicons name="logo-apple" size={20} color={textColor} />
          <ThemedText style={styles.socialButtonText}>Continue with Apple</ThemedText>
        </Pressable>

        <ThemedView style={styles.dividerRow}>
          <ThemedView style={[styles.dividerLine, { backgroundColor: borderColor }]} />
          <ThemedText style={styles.dividerText}>or</ThemedText>
          <ThemedView style={[styles.dividerLine, { backgroundColor: borderColor }]} />
        </ThemedView>

        <Pressable
          style={[styles.emailButton, { backgroundColor: buttonColor }]}
          onPress={() => router.push('/(auth)/verify-email')}
        >
          <ThemedText style={styles.emailButtonText}>Sign in with Email</ThemedText>
        </Pressable>

        <ThemedView style={styles.footerRow}>
          <ThemedText>Don't have an account? </ThemedText>
          <Pressable onPress={() => router.push('/(auth)/verify-email')}>
            <ThemedText style={{ color: buttonColor, fontWeight: '700' }}>Sign up</ThemedText>
          </Pressable>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40, alignItems: 'center' },
  illustration: { width: 240, height: 240, marginBottom: 20 },
  heading: { fontSize: 32, marginBottom: 28 },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 14,
    width: '100%',
    marginBottom: 14,
  },
  socialButtonText: { fontSize: 16, fontWeight: '500' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginVertical: 18 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: 12, opacity: 0.6 },
  emailButton: { width: '100%', borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
  emailButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  footerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24 },
});