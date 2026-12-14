import { useState } from "react";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";

const s3 = new S3Client({
  region: "us-east-1",
  endpoint: "https://s3.us-east-1.amazonaws.com",
  forcePathStyle: true,
  credentials: {
    accessKeyId: "AKIA5VVDMGMF6P32K2P3",
    secretAccessKey: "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",
  },
});

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);

  const handleUpload = async () => {
    if (!file) return alert("Select file first");

    try {
      const fileNameWithoutExt = file.name.split(".").slice(0, -1).join(".");

      const upload = new Upload({
        client: s3,
        params: {
          Bucket: "college-id-verification-bucket",
          Key: `uploads/${file.name}`,
          Body: file,
          ContentType: file.type,
        },
      });

      await upload.done();

      alert("Upload successful! Processing...");

      setTimeout(async () => {
        const resultUrl = `https://college-id-verification-bucket.s3.amazonaws.com/results/${fileNameWithoutExt}.json`;

        const response = await fetch(resultUrl);
        const data = await response.json();

        setResult(data);
      }, 5000);

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>ID Verification System</h1>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={handleUpload}>Upload ID Card</button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h2>Verification Result</h2>
          <p><strong>Classification:</strong> {result.classification}</p>
          <p><strong>Status:</strong> {result.status}</p>
        </div>
      )}
    </div>
  );
}

export default App;