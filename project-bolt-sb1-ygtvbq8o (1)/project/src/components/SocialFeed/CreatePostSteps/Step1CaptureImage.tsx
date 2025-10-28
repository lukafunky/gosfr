import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { PostData } from '../MultiStepCreatePost';

interface Step1Props {
  postData: PostData;
  updatePostData: (updates: Partial<PostData>) => void;
}

const Step1CaptureImage: React.FC<Step1Props> = ({ postData, updatePostData }) => {
  const [isCameraMode, setIsCameraMode] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isCameraMode) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isCameraMode, facingMode]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      alert('Ne morem dostopati do kamere. Preverite dovoljenja.');
      setIsCameraMode(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            const preview = URL.createObjectURL(blob);

            updatePostData({
              imageFile: file,
              imagePreview: preview
            });

            setIsCameraMode(false);
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Prosimo, izberite slikovno datoteko');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Velikost datoteke ne sme presegati 10MB');
      return;
    }

    updatePostData({ imageFile: file });

    const reader = new FileReader();
    reader.onload = (e) => {
      updatePostData({ imagePreview: e.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    updatePostData({
      imageFile: null,
      imagePreview: null
    });
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  if (postData.imagePreview && !isCameraMode) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Izbrana slika</h3>
        <div className="relative rounded-2xl overflow-hidden shadow-xl">
          <img
            src={postData.imagePreview}
            alt="Izbrana"
            className="w-full h-96 object-cover"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-4 right-4 p-3 bg-black/60 text-white rounded-full hover:bg-black/80 transition-all shadow-lg backdrop-blur-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-gray-600 text-center">
          Slika je pripravljena! Kliknite "Naprej" za nadaljevanje.
        </p>
      </div>
    );
  }

  if (isCameraMode) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Posnemi fotografijo</h3>
          <button
            onClick={() => setIsCameraMode(false)}
            className="text-sm text-gray-600 hover:text-gray-900 font-medium"
          >
            Prekliči
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden bg-black shadow-xl">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-96 object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Camera Controls */}
          <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-6">
            <button
              onClick={switchCamera}
              className="p-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all shadow-lg"
            >
              <RefreshCw className="w-6 h-6 text-white" />
            </button>

            <button
              onClick={capturePhoto}
              className="p-6 bg-white rounded-full hover:scale-110 active:scale-95 transition-all shadow-2xl"
            >
              <Camera className="w-8 h-8 text-gray-900" />
            </button>

            <button
              onClick={() => setIsCameraMode(false)}
              className="p-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all shadow-lg"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 text-center">
          Pritisnite gumb kamere za zajem fotografije
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Dodaj fotografijo</h3>
        <p className="text-gray-600">Izberi sliko iz galerije ali posnemi novo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setIsCameraMode(true)}
          className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-purple-300 hover:border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 p-12 transition-all hover:shadow-xl"
        >
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
              <Camera className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">Posnemi</h4>
            <p className="text-sm text-gray-600">Uporabi kamero</p>
          </div>
        </button>

        <label className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-blue-300 hover:border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 p-12 transition-all hover:shadow-xl cursor-pointer">
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
              <Upload className="w-10 h-10 text-white" />
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">Naloži</h4>
            <p className="text-sm text-gray-600">Izberi iz galerije</p>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <ImageIcon className="w-5 h-5 text-blue-600 flex-shrink-0" />
        <p className="text-sm text-blue-900">
          <strong>Nasvet:</strong> Uporabite visokokakovostne slike za najboljše rezultate (maks. 10MB)
        </p>
      </div>
    </div>
  );
};

export default Step1CaptureImage;
