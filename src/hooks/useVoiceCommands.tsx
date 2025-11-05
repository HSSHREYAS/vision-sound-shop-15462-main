import { useEffect, useState } from "react";
import { toast } from "sonner";

interface VoiceCommand {
  command: string;
  action: () => void;
  description: string;
}

export const useVoiceCommands = (commands: VoiceCommand[], enabled: boolean = true) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (!enabled) return;

    if (!("webkitSpeechRecognition" in window)) {
      toast.error("Voice recognition not supported in this browser");
      return;
    }

    const recognitionInstance = new (window as any).webkitSpeechRecognition();
    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = false;
    recognitionInstance.lang = "en-US";

    recognitionInstance.onstart = () => {
      setIsListening(true);
    };

    recognitionInstance.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      console.log("Voice command:", transcript);

      let commandFound = false;
      for (const cmd of commands) {
        if (transcript.includes(cmd.command.toLowerCase())) {
          cmd.action();
          commandFound = true;
          break;
        }
      }

      if (!commandFound) {
        const availableCommands = commands.map(c => c.command).join(", ");
        speak(`Command not recognized. Available commands: ${availableCommands}`);
      }
    };

    recognitionInstance.onerror = (event: any) => {
      console.error("Voice recognition error:", event.error);
      if (event.error === "no-speech") {
        // Silently restart
        setTimeout(() => {
          if (enabled) {
            try {
              recognitionInstance.start();
            } catch (e) {
              // Already started
            }
          }
        }, 1000);
      }
    };

    recognitionInstance.onend = () => {
      setIsListening(false);
      if (enabled) {
        // Auto-restart for continuous listening
        setTimeout(() => {
          try {
            recognitionInstance.start();
          } catch (e) {
            // Already started
          }
        }, 500);
      }
    };

    setRecognition(recognitionInstance);

    try {
      recognitionInstance.start();
    } catch (e) {
      console.error("Failed to start recognition:", e);
    }

    return () => {
      try {
        recognitionInstance.stop();
      } catch (e) {
        // Already stopped
      }
    };
  }, [commands, enabled]);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const stopListening = () => {
    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {
        // Already stopped
      }
    }
  };

  return { isListening, stopListening, speak };
};
