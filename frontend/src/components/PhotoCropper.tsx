import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { toast } from "react-toastify";

import getCroppedImg from "../utils/cropImage";

interface PhotoCropperProps {
    image: File;
    onCrop: (croppedFile: File) => void;
    onCancel: () => void;
}

const PhotoCropper = ({
    image,
    onCrop,
    onCancel,
}: PhotoCropperProps) => {
    const [imageUrl, setImageUrl] = useState("");
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] =
        useState<Area | null>(null);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const url = URL.createObjectURL(image);

        setImageUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [image]);

    const handleCropComplete = (
        _croppedArea: Area,
        croppedAreaPixels: Area
    ) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const handleConfirmCrop = async () => {
        if (!croppedAreaPixels || !imageUrl) {
            toast.error("Please adjust your photo first.");
            return;
        }

        try {
            setProcessing(true);

            const croppedFile = await getCroppedImg(
                imageUrl,
                croppedAreaPixels
            );

            onCrop(croppedFile);
        } catch (error) {
            console.error("Photo cropping failed:", error);
            toast.error("Unable to crop photo.");
        } finally {
            setProcessing(false);
        }
    };

    if (!imageUrl) return null;

    return (
        <div className="cropper-overlay">
            <div className="cropper-modal">

                <div className="cropper-header">
                    <h3>Adjust Employee Photo</h3>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="cropper-close"
                    >
                        ×
                    </button>
                </div>

                <div className="cropper-container">
                    <Cropper
                        image={imageUrl}
                        crop={crop}
                        zoom={zoom}
                        aspect={4 / 5}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={handleCropComplete}
                    />
                </div>

                <div className="cropper-controls">
                    <label htmlFor="photo-zoom">
                        Zoom: {zoom.toFixed(1)}x
                    </label>

                    <input
                        id="photo-zoom"
                        type="range"
                        min={1}
                        max={3}
                        step={0.1}
                        value={zoom}
                        onChange={(e) =>
                            setZoom(Number(e.target.value))
                        }
                    />

                    <button
                        type="button"
                        onClick={() => {
                            setCrop({ x: 0, y: 0 });
                            setZoom(1);
                        }}
                    >
                        Reset
                    </button>
                </div>

                <div className="cropper-actions">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirmCrop}
                        disabled={processing}
                    >
                        {processing ? "Processing..." : "Confirm Crop"}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default PhotoCropper;