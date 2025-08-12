
import { ref } from 'firebase/storage';
import { Storage } from '../firebase'; 

export const uploadImageToBucket = async (imageUri: string, ImageName: string) => {



const storageRef = ref(Storage, 'image/${ImageName}');

const blob = await new Promise<Blob>((resolve, reject) => {
const xhr = new XMLHttpRequest();
xhr.onload = () => {
  resolve(xhr.response);
};

xhr.onerror = () => {
  reject(new Error('Failed to convert image to blob'));
};

xhr.responseType = 'blob';
xhr.open('GET', imageUri, true);
xhr.send(null);

})

const uploadResult = await uploadBytes(storageRef, blob);
// Close the blob to free up memory
return await getDownloadURL(storageRef);

}
