import { useState } from "react";

// Shrinks the photo in the browser so it fits the server's default 100 KB limit
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  let width = Math.min(800, bitmap.width);
  let data;
  do {
    canvas.width = width;
    canvas.height = Math.round((bitmap.height * width) / bitmap.width);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    data = canvas.toDataURL("image/jpeg", 0.65);
    width = Math.round(width * 0.8);
  } while (data.length > 70000 && width > 100);
  return data;
}

export default function ImagePicker({ value, onChange }) {
  const [error, setError] = useState("");
  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    try { onChange(await shrink(file)); }
    catch { setError("Could not read this file. Try a JPG or PNG photo."); }
  };

  return (
    <div>
      <label>📷 Story photo (optional)
        <input type="file" accept="image/*" onChange={pick} />
      </label>
      {error && <p className="error">{error}</p>}
      {value && <button type="button" onClick={() => onChange("")}>Remove photo</button>}
    </div>
  );
}
