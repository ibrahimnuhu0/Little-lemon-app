import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const logoUri = 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Little_lemon_logo.png';

export default function Onboarding() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const navigation = useNavigation();

  const isValidFirstName = () => {
    const nameRegex = /^[A-Za-z]+$/;
    return firstName.length > 0 && nameRegex.test(firstName);
  };

  const isValidEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isFormValid = isValidFirstName() && isValidEmail();

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem('onboardingCompleted', 'true');
      navigation.replace('Profile'); 
    } catch (e) {
      console.error('Failed to save onboarding status:', e);
    }
  };

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerText}>Little Lemon</Text>
        <Image source={{ uri: logoUri }} style={styles.logo} />
      </View>

      <TextInput
        style={[styles.input, !isValidFirstName() && firstName.length > 0 ? styles.inputError : null]}
        placeholder="First Name"
        value={firstName}
        onChangeText={setFirstName}
        autoCapitalize="words"
      />
      {firstName.length > 0 && !isValidFirstName() && (
        <Text style={styles.errorText}>Please enter a valid name (letters only).</Text>
      )}

      <TextInput
        style={[styles.input, !isValidEmail() && email.length > 0 ? styles.inputError : null]}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {email.length > 0 && !isValidEmail() && (
        <Text style={styles.errorText}>Please enter a valid email address.</Text>
      )}

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        style={[styles.button, !isFormValid ? styles.buttonDisabled : null]}
        disabled={!isFormValid}
        onPress={completeOnboarding}
      >
        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#495E57',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
