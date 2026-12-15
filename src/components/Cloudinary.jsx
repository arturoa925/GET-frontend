import { useEffect, useRef } from "react";

export default function UploadWidget({ onUpload }) {
  const cloudinaryRef = useRef();
  const widgetRef = useRef();

  useEffect(() => {
    cloudinaryRef.current = window.cloudinary;
    widgetRef.current = cloudinaryRef.current.createUploadWidget(
      {
        cloudName: "dpaiwgit7",
        uploadPreset: "unsigned",
        styles: {
          palette: {
            window: "white",
          },
        },
      },
      function (error, result) {
        if (!error && result && result.event === "success") {
          onUpload(result.info.secure_url);
        }
      }
    );
  }, [onUpload]);

  return (
    <button
      type="button"
      className="btn-ghost !text-xs"
      onClick={() => widgetRef.current.open()}
    >
      Upload photo
    </button>
  );
}
