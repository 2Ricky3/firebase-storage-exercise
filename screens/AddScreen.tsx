import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';


// I was trying to use the BucketService but it was not working as expected, so I reverted to using the Firebase Storage directly.
// What I tried to do was to create a service that would handle the image upload, but I found it easier to manage directly in the AddScreen component.
// The bucket service on firebase was broken so I do apologize for this semi-incomplete service.

import * as ImagePicker from 'expo-image-picker';

import { db, Storage } from '../firebase'; 
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const AddScreen = () => {
  const [title, setTitle] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Permission to access media library is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error picking image', (error as Error).message);
    }
  };

  const uploadImageAsync = async (uri: string): Promise<string> => {
    setUploading(true);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();

      const filename = uri.substring(uri.lastIndexOf('/') + 1);
      const storageRef = ref(Storage, `images/${filename}`);

      await uploadBytes(storageRef, blob);

      const url = await getDownloadURL(storageRef);
      return url;
    } catch (error) {
      Alert.alert('Upload failed', (error as Error).message);
      return '';
    } finally {
      setUploading(false);
    }
  };

  const addMemory = async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Please enter a title');
      return;
    }
    if (!image) {
      Alert.alert('Validation', 'Please select an image');
      return;
    }

    try {
      const imageUrl = await uploadImageAsync(image);
      if (!imageUrl) return;

      await addDoc(collection(db, 'memories'), {
        title: title.trim(),
        imageUrl,
        createdAt: new Date()
      });

      Alert.alert('Success', 'Memory added!');
      setTitle('');
      setImage(null);
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.inputField}
        placeholder="Memory Title"
        onChangeText={setTitle}
        value={title}
      />

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>Pick an Image</Text>
      </TouchableOpacity>

      {image && (
        <Image source={{ uri: image }} style={styles.previewImage} />
      )}

      {uploading && <ActivityIndicator size="large" color="green" style={{ marginTop: 10 }} />}

      <TouchableOpacity style={[styles.button, { backgroundColor: 'green', marginTop: 20 }]} onPress={addMemory}>
        <Text style={styles.buttonText}>Add Memory</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
  },
  inputField: {
    borderWidth: 2,
    borderColor: 'black',
    marginTop: 15,
    padding: 10,
    borderRadius: 5,
  },
  button: {
    backgroundColor: 'blue',
    textAlign: 'center',
    padding: 15,
    marginTop: 15,
    borderRadius: 5,
  },
  buttonText: {
    textAlign: 'center',
    color: 'white',
    fontWeight: 'bold',
  },
  previewImage: {
    width: 200,
    height: 200,
    marginTop: 15,
    borderRadius: 10,
  },
});
