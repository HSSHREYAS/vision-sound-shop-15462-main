import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mic, Eye, ShoppingBag, Settings } from "lucide-react";
import { useVoiceCommands } from "@/hooks/useVoiceCommands";
import { useMemo } from "react";

const Landing = () => {
  const navigate = useNavigate();

  const voiceCommands = useMemo(() => [
    {
      command: "start",
      action: () => navigate("/camera"),
      description: "Start shopping"
    },
    {
      command: "basket",
      action: () => navigate("/basket"),
      description: "View basket"
    },
    {
      command: "settings",
      action: () => navigate("/settings"),
      description: "Open settings"
    }
  ], [navigate]);

  const { isListening } = useVoiceCommands(voiceCommands);

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6">
      {/* Animated Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl animate-pulse-glow" />
      </div>

      {/* Voice Indicator */}
      {isListening && (
        <div className="absolute top-6 right-6 glass-panel p-3 animate-pulse-glow">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-primary animate-pulse" />
            <span className="text-sm font-medium">Listening...</span>
          </div>
        </div>
      )}

      {/* Hero Content */}
      <div className="max-w-4xl mx-auto text-center space-y-8 animate-slide-up">
        <div className="flex items-center justify-center gap-4 mb-8">
          <Eye className="w-16 h-16 text-primary animate-pulse-glow" />
          <h1 className="text-6xl md:text-7xl font-bold text-glow">
            Vision<span className="text-primary">Shop</span>
          </h1>
        </div>

        <p className="text-2xl md:text-3xl text-muted-foreground font-light max-w-2xl mx-auto">
          Empowering Sight Through Sound
        </p>

        <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
          AI-powered shopping assistant that helps visually impaired users identify products 
          with real-time voice guidance and camera detection
        </p>

        {/* Main Action Button */}
        <div className="pt-8">
          <Button
            variant="hero"
            size="icon-xl"
            onClick={() => navigate("/camera")}
            className="rounded-full"
            aria-label="Start Shopping with Voice"
          >
            <Mic className="w-12 h-12" />
          </Button>
          <p className="mt-4 text-sm text-muted-foreground">Tap to Start Shopping</p>
        </div>

        {/* Secondary Actions */}
        <div className="flex flex-wrap gap-4 justify-center pt-8">
          <Button
            variant="glass"
            size="lg"
            onClick={() => navigate("/basket")}
            className="gap-3"
          >
            <ShoppingBag className="w-5 h-5" />
            View Basket
          </Button>
          <Button
            variant="glass"
            size="lg"
            onClick={() => navigate("/settings")}
            className="gap-3"
          >
            <Settings className="w-5 h-5" />
            Settings
          </Button>
        </div>

        {/* Voice Commands Help */}
        <div className="glass-panel p-4 max-w-md mx-auto mt-8">
          <p className="text-sm text-muted-foreground mb-2 font-semibold">Voice Commands:</p>
          <p className="text-xs text-muted-foreground">
            Say "Start" • "Basket" • "Settings"
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
