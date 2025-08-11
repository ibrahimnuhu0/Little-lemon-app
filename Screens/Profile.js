import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView, 
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';

export default function Profile() {
  const navigation = useNavigation();


  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [notifyOrder, setNotifyOrder] = useState(false);
  const [notifyPassword, setNotifyPassword] = useState(false);
  const [notifySpecial, setNotifySpecial] = useState(false);

  
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const storedFirstName = await AsyncStorage.getItem('firstName');
        const storedEmail = await AsyncStorage.getItem('email');
        const storedLastName = await AsyncStorage.getItem('lastName');
        const storedPhone = await AsyncStorage.getItem('phoneNumber');
        const storedAvatar = await AsyncStorage.getItem('avatar');
        const storedNotifyOrder = await AsyncStorage.getItem('notifyOrder');
        const storedNotifyPassword = await AsyncStorage.getItem('notifyPassword');
        const storedNotifySpecial = await AsyncStorage.getItem('notifySpecial');

        if (storedFirstName) setFirstName(storedFirstName);
        if (storedEmail) setEmail(storedEmail);
        if (storedLastName) setLastName(storedLastName);
        if (storedPhone) setPhoneNumber(storedPhone);
        if (storedAvatar) setAvatar(storedAvatar);
        if (storedNotifyOrder) setNotifyOrder(storedNotifyOrder === 'true');
        if (storedNotifyPassword) setNotifyPassword(storedNotifyPassword === 'true');
        if (storedNotifySpecial) setNotifySpecial(storedNotifySpecial === 'true');
      } catch (e) {
        console.error('Failed to load profile data', e);
      }
    };
    loadProfile();
  }, []);

 
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'You need to allow access to your photos.');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  
  const saveChanges = async () => {
    if (!/^\+?1?\d{10}$/.test(phoneNumber)) {
      Alert.alert('Invalid Phone', 'Please enter a valid US phone number.');
      return;
    }
    try {
      await AsyncStorage.setItem('firstName', firstName);
      await AsyncStorage.setItem('lastName', lastName);
      await AsyncStorage.setItem('email', email);
      await AsyncStorage.setItem('phoneNumber', phoneNumber);
      if (avatar) await AsyncStorage.setItem('avatar', avatar);
      await AsyncStorage.setItem('notifyOrder', notifyOrder.toString());
      await AsyncStorage.setItem('notifyPassword', notifyPassword.toString());
      await AsyncStorage.setItem('notifySpecial', notifySpecial.toString());
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e) {
      console.error('Failed to save profile data', e);
    }
  };

 
  const logout = async () => {
    await AsyncStorage.clear();
    navigation.replace('Onboarding');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Profile</Text>

      
      <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              {firstName ? firstName[0] : 'U'}{lastName ? lastName[0] : ''}
            </Text>
          </View>
        )}
        <Text style={styles.changePhoto}>Change Photo</Text>
      </TouchableOpacity>

   
      <Text style={styles.label}>First Name</Text>
      <TextInput
        style={styles.input}
        value={firstName}
        onChangeText={setFirstName}
      />

      
      <Text style={styles.label}>Last Name</Text>
      <TextInput
        style={styles.input}
        value={lastName}
        onChangeText={setLastName}
      />

    
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

     
      <Text style={styles.label}>Phone Number (US)</Text>
      <TextInput
        style={styles.input}
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
      />

    
      <Text style={styles.label}>Email Notifications</Text>
      <TouchableOpacity onPress={() => setNotifyOrder(!notifyOrder)}>
        <Text style={styles.checkbox}>
          {notifyOrder ? '✅' : '⬜'} Order updates
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setNotifyPassword(!notifyPassword)}>
        <Text style={styles.checkbox}>
          {notifyPassword ? '✅' : '⬜'} Password changes
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setNotifySpecial(!notifySpecial)}>
        <Text style={styles.checkbox}>
          {notifySpecial ? '✅' : '⬜'} Special offers
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveButton} onPress={saveChanges}>
        <Text style={styles.saveButtonText}>Save Changes</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  avatarContainer: { alignItems: 'center', marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  placeholder: { 
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#ccc', 
    justifyContent: 'center', alignItems: 'center' 
  },
  placeholderText: { fontSize: 36, fontWeight: 'bold', color: '#fff' },
  changePhoto: { color: '#495E57', marginTop: 8 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 10 },
  input: { 
    borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, 
    fontSize: 16, marginTop: 5 
  },
  checkbox: { fontSize: 16, marginTop: 8 },
  saveButton: {
    backgroundColor: '#495E57',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 20
  },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  logoutButton: {
    backgroundColor: '#E74C3C',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10
  },
  logoutButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' }
});
