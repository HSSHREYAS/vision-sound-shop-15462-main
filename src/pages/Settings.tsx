import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Volume2, Vibrate, Mic } from "lucide-react";
import { toast } from "sonner";
import { useVoiceCommands } from "@/hooks/useVoiceCommands";

const Settings = () => {
  const navigate = useNavigate();
  const [speechRate, setSpeechRate] = useState([0.9]);
  const [speechPitch, setSpeechPitch] = useState([1.0]);
  const [autoVoice, setAutoVoice] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const testVoice = () => {
    const utterance = new SpeechSynthesisUtterance(
      "This is a test of the voice settings. Speech rate and pitch have been adjusted."
    );
    utterance.rate = speechRate[0];
    utterance.pitch = speechPitch[0];
    window.speechSynthesis.speak(utterance);
  };

  const saveSettings = () => {
    localStorage.setItem("visionshop-settings", JSON.stringify({
      speechRate: speechRate[0],
      speechPitch: speechPitch[0],
      autoVoice,
      hapticFeedback,
      highContrast,
    }));
    toast.success("Settings saved successfully");
    speak("Settings saved");
  };

  const voiceCommands = useMemo(() => [
    {
      command: "save",
      action: () => saveSettings(),
      description: "Save settings"
    },
    {
      command: "test",
      action: () => testVoice(),
      description: "Test voice"
    },
    {
      command: "home",
      action: () => navigate("/"),
      description: "Go home"
    },
    {
      command: "camera",
      action: () => navigate("/camera"),
      description: "Open camera"
    },
    {
      command: "basket",
      action: () => navigate("/basket"),
      description: "View basket"
    }
  ], [speechRate, speechPitch, autoVoice, hapticFeedback, highContrast, navigate]);

  const { isListening, speak } = useVoiceCommands(voiceCommands);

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
        <h1 className="text-xl font-bold">Accessibility Settings</h1>
        <div className="w-10" />
      </header>

      {/* Settings Content */}
      <div className="flex-1 px-4 pb-4 space-y-6 max-w-2xl mx-auto w-full">
        {/* Voice Settings */}
        <div className="glass-panel p-6 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <Volume2 className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Voice Settings</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="speech-rate" className="text-base">
                Speech Rate: {speechRate[0].toFixed(1)}x
              </Label>
              <Slider
                id="speech-rate"
                value={speechRate}
                onValueChange={setSpeechRate}
                min={0.5}
                max={2.0}
                step={0.1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="speech-pitch" className="text-base">
                Speech Pitch: {speechPitch[0].toFixed(1)}
              </Label>
              <Slider
                id="speech-pitch"
                value={speechPitch}
                onValueChange={setSpeechPitch}
                min={0.5}
                max={2.0}
                step={0.1}
                className="w-full"
              />
            </div>

            <Button
              variant="secondary"
              onClick={testVoice}
              className="w-full"
              size="lg"
            >
              <Volume2 className="w-5 h-5" />
              Test Voice
            </Button>
          </div>
        </div>

        {/* Interaction Settings */}
        <div className="glass-panel p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">Interaction Preferences</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 glass-button rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="auto-voice" className="text-base font-medium">
                  Auto Voice Response
                </Label>
                <p className="text-sm text-muted-foreground">
                  Automatically speak detection results
                </p>
              </div>
              <Switch
                id="auto-voice"
                checked={autoVoice}
                onCheckedChange={setAutoVoice}
              />
            </div>

            <div className="flex items-center justify-between p-4 glass-button rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="haptic" className="text-base font-medium">
                  Haptic Feedback
                </Label>
                <p className="text-sm text-muted-foreground">
                  Vibrate on button press
                </p>
              </div>
              <Switch
                id="haptic"
                checked={hapticFeedback}
                onCheckedChange={setHapticFeedback}
              />
            </div>

            <div className="flex items-center justify-between p-4 glass-button rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="contrast" className="text-base font-medium">
                  High Contrast Mode
                </Label>
                <p className="text-sm text-muted-foreground">
                  Increase visual contrast
                </p>
              </div>
              <Switch
                id="contrast"
                checked={highContrast}
                onCheckedChange={setHighContrast}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <Button
          variant="hero"
          size="xl"
          onClick={saveSettings}
          className="w-full"
        >
          Save Settings
        </Button>

        {/* Voice Commands Help */}
        <div className="glass-panel p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1 font-semibold">Voice Commands:</p>
          <p className="text-xs text-muted-foreground">
            "Save" • "Test" • "Home" • "Camera" • "Basket"
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
