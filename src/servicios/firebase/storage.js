import { ref, uploadBytes } from "firebase/storage";
import { fbst } from "./config";
export const saveImage = (name = null, id = null, document) => {
  console.log("saveImage...", name, id, { ...document });
  if (id) {
    const storageRef = ref(fbst, name);
    // 'file' comes from the Blob or File API
    uploadBytes(storageRef, document).then((snapshot) => {
      console.log("Uploaded a blob or file!");
    });
  }
};
