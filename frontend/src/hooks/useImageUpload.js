import { useRef, useState } from "react";
import { uploadImage } from "../services/adminService";

const MAX_SIZE = 5 * 1024 * 1024;

// Checks and uploads one image at a time. `upload` gives the image's address to `onUploaded`; a problem ends up in
// `error` in words the admin can act on.
const useImageUpload = ({ onUploaded, onUploadingChange, disabled = false }) => {
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const upload = async (file) => {
    if (!file || disabled || inFlight.current) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Choose an image no larger than 5 MB.");
      return;
    }
    inFlight.current = true;
    onUploadingChange(true);
    try {
      const data = await uploadImage(file);
      if (!data.url) throw new Error("The upload did not return an image. Please try again.");
      onUploaded(data.url);
    } catch (failure) {
      setError(failure.message || failure.error || "Failed to upload image. Please try again.");
    } finally {
      inFlight.current = false;
      onUploadingChange(false);
    }
  };

  return { upload, error, setError };
};

export default useImageUpload;
