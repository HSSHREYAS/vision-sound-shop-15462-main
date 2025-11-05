import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Camera as CameraIcon, Mic, Volume2, ShoppingBag, ArrowLeft, Scan } from "lucide-react";
import { toast } from "sonner";
import { useVoiceCommands } from "@/hooks/useVoiceCommands";

interface DetectedProduct {
  name: string;
  confidence: number;
  bbox?: [number, number, number, number]; // [x, y, width, height]
  brand?: string;
  product_name?: string;
  quantity?: string;
  audio_url?: string;
}

const Camera = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [detectedProducts, setDetectedProducts] = useState<DetectedProduct[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const voiceCommands = useMemo(() => [
    {
      command: "scan",
      action: () => !isProcessing && captureAndDetect(),
      description: "Scan product"
    },
    {
      command: "detect",
      action: () => !isProcessing && captureAndDetect(),
      description: "Detect product"
    },
    {
      command: "basket",
      action: () => navigate("/basket"),
      description: "View basket"
    },
    {
      command: "home",
      action: () => navigate("/"),
      description: "Go home"
    },
    {
      command: "settings",
      action: () => navigate("/settings"),
      description: "Open settings"
    }
  ], [navigate, isProcessing]);

  const { isListening, speak } = useVoiceCommands(voiceCommands);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: 1280, height: 720 },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      speak("Camera activated. Point your camera at a product and tap scan.");
    } catch (error) {
      toast.error("Unable to access camera");
      speak("Camera access denied");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    speak("Scanning product");

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL("image/jpeg", 0.8);

    try {
      // Get API URL from environment or use default
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${apiUrl}/api/v1/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          image: imageData,
          include_audio: true,
          language: 'en'
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || `HTTP ${response.status}`);
      }

      const data = await response.json();

      // Convert backend response to frontend format
      const products: DetectedProduct[] = (data.detections || []).map((detection: any) => {
        const bbox = detection.bbox;
        // Convert x1,y1,x2,y2 to x,y,width,height for drawing
        const x = bbox?.x1 || 0;
        const y = bbox?.y1 || 0;
        const width = bbox ? (bbox.x2 - bbox.x1) : 0;
        const height = bbox ? (bbox.y2 - bbox.y1) : 0;

        return {
          name: detection.product_name || detection.brand || detection.class_name || 'Unknown Product',
          confidence: detection.confidence || 0,
          bbox: [x, y, width, height],
          brand: detection.brand,
          product_name: detection.product_name,
          quantity: detection.quantity,
          audio_url: data.audio_url
        };
      });

      setDetectedProducts(products);
      drawBoundingBoxes(products);

      // Play audio if available
      if (data.audio_url) {
        try {
          const audioUrl = data.audio_url.startsWith('http') 
            ? data.audio_url 
            : `${apiUrl}${data.audio_url}`;
          const audio = new Audio(audioUrl);
          audio.play().catch((err) => {
            console.warn('Audio playback failed:', err);
          });
        } catch (audioError) {
          console.warn('Audio initialization failed:', audioError);
        }
      }

      if (products.length > 0) {
        const product = products[0];
        const productName = product.product_name || product.name;
        const confidenceText = Math.round(product.confidence * 100);
        speak(`Detected ${productName} with ${confidenceText} percent confidence`);
        toast.success(`Found: ${productName}${product.quantity ? ` (${product.quantity})` : ''}`);
      } else {
        speak("No products detected. Try adjusting the camera angle.");
        toast.info("No products detected");
      }
    } catch (error) {
      console.error('Detection error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Detection failed: ${errorMessage}`);
      speak("Detection failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const drawBoundingBoxes = (products: DetectedProduct[]) => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    products.forEach(product => {
      if (product.bbox) {
        const [x, y, w, h] = product.bbox;
        ctx.strokeStyle = "hsl(48, 100%, 60%)";
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, w, h);
        
        ctx.fillStyle = "hsl(48, 100%, 60%)";
        ctx.font = "24px sans-serif";
        ctx.fillText(`${product.name} (${Math.round(product.confidence * 100)}%)`, x, y - 10);
      }
    });
  };


  return (
    <div className="min-h-screen flex flex-col">
      {/* Voice Indicator */}
      {isListening && (
        <div className="absolute top-6 right-6 z-50 glass-panel p-3 animate-pulse-glow">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-sm font-medium">Listening...</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="glass-panel m-4 p-4 flex items-center justify-between">
        <Button variant="glass" size="icon" onClick={() => navigate("/")} aria-label="Go back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold">Product Scanner</h1>
        <Button variant="glass" size="icon" onClick={() => navigate("/basket")} aria-label="View basket">
          <ShoppingBag className="w-5 h-5" />
        </Button>
      </header>

      {/* Camera View */}
      <div className="flex-1 relative m-4">
        <div className="glass-panel p-2 h-full relative overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover rounded-xl"
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-2 pointer-events-none"
          />
          
          {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-lg font-semibold">Scanning...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control Panel */}
      <div className="p-6 space-y-4">
        {detectedProducts.length > 0 && (
          <div className="glass-panel p-4 animate-slide-up space-y-2">
            <h3 className="font-semibold text-lg">Detected Products</h3>
            {detectedProducts.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-foreground">{product.name}</span>
                <span className="text-primary font-semibold">
                  {Math.round(product.confidence * 100)}%
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <Button
            variant="scan"
            size="icon-xl"
            onClick={captureAndDetect}
            disabled={isProcessing}
            aria-label="Scan product"
          >
            <Scan className="w-10 h-10" />
          </Button>
        </div>

        <div className="glass-panel p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1 font-semibold">Voice Commands:</p>
          <p className="text-xs text-muted-foreground">
            "Scan" • "Basket" • "Home" • "Settings"
          </p>
        </div>
      </div>
    </div>
  );
};

export default Camera;
