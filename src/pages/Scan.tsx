import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import {
  Camera,
  Image as ImageIcon,
  FileText,
  RotateCw,
  Crop,
  Wand2,
  RefreshCw,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const EXAMINATIONS = [
  { id: "1", name: "Mid Term - Mathematics" },
  { id: "2", name: "Final Term - English" },
];

const STUDENTS = [
  { id: "1", name: "Rahim Ahmed", roll: "101" },
  { id: "2", name: "Sumona Das", roll: "102" },
];

export default function Scan() {
  const [step, setStep] = useState<"select" | "capture" | "preview" | "upload">("select");
  const [images, setImages] = useState<File[]>([]);
  const [selectedExam, setSelectedExam] = useState("");
  [selectedExam];
  const [selectedStudent, setSelectedStudent] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<"granted" | "denied" | "prompt">("prompt");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraPermission("denied");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      setCameraPermission("granted");
    } catch {
      setCameraPermission("denied");
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      toast({ title: "Camera Error", description: "Unable to access camera", variant: "destructive" });
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `answer-sheet-${Date.now()}.jpg`, { type: "image/jpeg" });
        setImages(prev => [...prev, file]);
        stopCamera();
        setStep("preview");
      }
    }, "image/jpeg", 0.9);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(prev => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedExam || !selectedStudent) {
      toast({ title: "Error", description: "Please select examination and student", variant: "destructive" });
      return;
    }
    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setStep("select");
          setImages([]);
          toast({ title: "Success", description: "Answer sheet uploaded successfully" });
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    try {
      // In production, this would call api.uploadAnswerSheet
      console.log("Uploading to:", { examination_id: selectedExam, student_id: selectedStudent, files: images.length });
    } catch (err: any) {
      setUploading(false);
      toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
    }
  };

  const retryUpload = () => {
    setUploadProgress(0);
    setUploading(true);
    handleUpload();
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Scan Answer Sheet</h1>
        <p className="text-muted-foreground text-sm">
          Capture or import student answer sheets for OCR and AI evaluation
        </p>
      </div>

      {step === "select" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Select Examination & Student</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Examination</Label>
                <Select value={selectedExam} onValueChange={setSelectedExam}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select examination" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXAMINATIONS.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Student</Label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENTS.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => {
                if (cameraPermission === "granted") {
                  startCamera();
                  setStep("capture");
                } else if (cameraPermission === "prompt") {
                  startCamera();
                  setStep("capture");
                } else {
                  toast({ title: "Camera Not Available", description: "Please use image import instead", variant: "destructive" });
                }
              }}
              className="w-full bg-gradient-to-br from-electric-blue-500 to-violet-600 text-white rounded-xl px-6 py-4 shadow-lg shadow-electric-blue-500/25 flex flex-col items-center gap-2"
              disabled={cameraPermission === "denied"}
            >
              <Camera className="w-6 h-6" />
              <span className="font-medium">Capture Image</span>
              {cameraPermission === "denied" && <span className="text-xs opacity-80">Camera unavailable</span>}
            </Button>
            <Button
              onClick={() => document.getElementById("file-input")?.click()}
              className="w-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl px-6 py-4 shadow-lg shadow-emerald-500/25 flex flex-col items-center gap-2"
            >
              <ImageIcon className="w-6 h-6" />
              <span className="font-medium">Import from Gallery</span>
            </Button>
            <Button
              onClick={() => {
                toast({ title: "PDF Import", description: "PDF import requires backend configuration", variant: "destructive" });
              }}
              className="w-full bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl px-6 py-4 shadow-lg shadow-amber-500/25 flex flex-col items-center gap-2"
            >
              <FileText className="w-6 h-6" />
              <span className="font-medium">Import PDF</span>
            </Button>
            <input
              id="file-input"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {images.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Captured Pages ({images.length})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {images.map((file, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Page ${index + 1}`}
                      className="w-full h-32 object-cover rounded-xl border border-border"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1.5"
                    >
                      <span className="sr-only">Remove</span>
                    </Button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Button
                  onClick={() => setStep("capture")}
                  variant="outline"
                  className="flex-1"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Add More Pages
                </Button>
                <Button
                  onClick={() => setStep("upload")}
                  className="flex-1 bg-electric-blue-600 hover:bg-electric-blue-500 text-white"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload & Process
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === "capture" && (
        <div className="space-y-6">
          <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative z-10">
                <div className="w-24 h-24 border-4 border-electric-blue-500 rounded-full flex items-center justify-center">
                  <button
                    onClick={capturePhoto}
                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                  >
                    <Camera className="w-10 h-10 text-electric-blue-600" />
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
              <Button
                variant="outline"
                onClick={() => { stopCamera(); setStep("select"); }}
                className="text-white border-white/30 hover:bg-white/20"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Switch to Gallery
              </Button>
              <Button
                onClick={startCamera}
                className="bg-white text-electric-blue-600 hover:bg-white/90"
              >
                <RotateCw className="w-4 h-4 mr-2" />
                Switch Camera
              </Button>
            </div>
          </div>
          <p className="text-center text-muted-foreground text-sm">
            Position the answer sheet within the frame and tap the capture button
          </p>
        </div>
      )}

      {step === "preview" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Page Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {images.map((file, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Page ${index + 1}`}
                      className="w-full h-64 object-cover rounded-xl border border-border"
                    />
                    <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-xs">
                      Page {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Button
              onClick={() => { stopCamera(); setStep("capture"); }}
              variant="outline"
              className="w-full"
            >
              <Camera className="w-4 h-4 mr-2" />
              Retake Photos
            </Button>
            <Button
              onClick={() => setStep("upload")}
              className="w-full bg-electric-blue-600 hover:bg-electric-blue-500 text-white shadow-lg shadow-electric-blue-500/25"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload & Start OCR
            </Button>
          </div>
        </div>
      )}

      {step === "upload" && (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-electric-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-8 h-8 text-electric-blue-500 animate-spin" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Uploading Answer Sheet</h3>
          <p className="text-muted-foreground mb-6">Processing pages and starting OCR...</p>
          <Progress value={uploadProgress} className="w-full max-w-md mx-auto" />
          <div className="mt-4 flex justify-center">
            <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
          </div>
          {uploading && (
            <Button
              onClick={retryUpload}
              variant="outline"
              className="mt-6"
            >
                <RefreshCw className="w-4 h-4 mr-2" />
              Retry Upload
            </Button>
          )}
        </div>
      )}
    </div>
  );
}