import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Volume2, Trash2, ShoppingCart, Mic } from "lucide-react";
import { toast } from "sonner";
import { useVoiceCommands } from "@/hooks/useVoiceCommands";

interface BasketItem {
  id: string;
  name: string;
  price: number;
  brand: string;
  quantity: number;
}

const Basket = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<BasketItem[]>([
    { id: "1", name: "Amul Milk Packet", price: 60, brand: "Amul", quantity: 2 },
    { id: "2", name: "Parle-G Biscuits", price: 20, brand: "Parle", quantity: 1 },
    { id: "3", name: "Tata Tea Premium", price: 450, brand: "Tata", quantity: 1 },
  ]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const voiceCommands = useMemo(() => [
    {
      command: "total",
      action: () => readTotal(),
      description: "Read total"
    },
    {
      command: "checkout",
      action: () => {
        speak("Proceeding to checkout");
        toast.success("Proceeding to checkout");
      },
      description: "Checkout"
    },
    {
      command: "home",
      action: () => navigate("/"),
      description: "Go home"
    },
    {
      command: "camera",
      action: () => navigate("/camera"),
      description: "Continue shopping"
    },
    {
      command: "settings",
      action: () => navigate("/settings"),
      description: "Open settings"
    }
  ], [items, total, navigate]);

  const { isListening, speak } = useVoiceCommands(voiceCommands);

  const readTotal = () => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    speak(`You have ${itemCount} items in your basket. Total amount is ${total} rupees.`);
  };

  const readItem = (item: BasketItem) => {
    speak(`${item.quantity} ${item.name} from ${item.brand}, ${item.price} rupees each`);
  };

  const removeItem = (id: string) => {
    const item = items.find(i => i.id === id);
    if (item) {
      setItems(items.filter(i => i.id !== id));
      speak(`Removed ${item.name} from basket`);
      toast.success(`Removed ${item.name}`);
    }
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
        <h1 className="text-xl font-bold">Shopping Basket</h1>
        <Button variant="glass" size="icon" onClick={readTotal} aria-label="Read total">
          <Volume2 className="w-5 h-5" />
        </Button>
      </header>

      {/* Items List */}
      <div className="flex-1 px-4 pb-4 space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel p-12 text-center space-y-4">
            <ShoppingCart className="w-20 h-20 mx-auto text-muted-foreground" />
            <p className="text-xl text-muted-foreground">Your basket is empty</p>
            <Button variant="hero" onClick={() => navigate("/camera")}>
              Start Shopping
            </Button>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-4 flex items-center gap-4 animate-slide-up hover:bg-card/60 transition-all"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{item.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.brand} • Qty: {item.quantity}
                </p>
                <p className="text-primary font-bold mt-1">₹{item.price * item.quantity}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="glass"
                  size="icon"
                  onClick={() => readItem(item)}
                  aria-label={`Read details of ${item.name}`}
                >
                  <Volume2 className="w-5 h-5" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Total Panel */}
      {items.length > 0 && (
        <div className="glass-panel m-4 p-6 space-y-4">
          <div className="flex justify-between items-center text-xl font-bold">
            <span>Total</span>
            <span className="text-primary text-2xl">₹{total}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="glass" size="xl" onClick={readTotal}>
              <Volume2 className="w-5 h-5" />
              Read Total
            </Button>
            <Button variant="hero" size="xl" onClick={() => toast.success("Proceeding to checkout")}>
              Checkout
            </Button>
          </div>
          <div className="glass-panel p-3 text-center mt-3">
            <p className="text-xs text-muted-foreground mb-1 font-semibold">Voice Commands:</p>
            <p className="text-xs text-muted-foreground">
              "Total" • "Checkout" • "Home" • "Camera" • "Settings"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Basket;
