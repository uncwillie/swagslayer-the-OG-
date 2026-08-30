import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Sparkles, Camera, Shirt, Wand2, TrendingUp, Newspaper, Brain, Calendar } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6">
        <div className="absolute inset-0 bg-[url('https://i.imgur.com/yNNuRYF.jpeg')] bg-cover bg-center opacity-25" />
        <div className="relative z-10 text-center max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
          <div className="inline-block">
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent mb-4">
              🎨 SwagSavvy
            </h1>
          </div>
          <p className="text-base sm:text-xl md:text-2xl text-muted-foreground font-light max-w-2xl mx-auto px-2 sm:px-0">
            Get instant style scores, build your digital wardrobe, and discover trending looks.
          </p>
          <Button
            onClick={() => navigate("/rate-swag")}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 text-base sm:text-lg font-semibold shadow-lg hover:shadow-xl transition-all w-full sm:w-auto max-w-xs sm:max-w-none mx-auto"
          >
            <Camera className="mr-2 h-5 w-5" />
            Rate Your Swag
          </Button>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="text-muted-foreground">↓</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16">
          <div className="text-center px-2">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
              Your Complete Style Companion
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto">
              All tools organized under Outfits, Wardrobe, Trends, and Dedicated Assistants.
            </p>
          </div>

          {/* Outfits Category */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-foreground border-b border-border pb-3 flex items-center gap-2">
              <Wand2 className="h-6 w-6 text-primary" />
              <span>Outfits</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <FeatureCard
                icon={<Camera className="h-8 w-8" />}
                title="Outfit Rating (AI Scan)"
                description="AI-powered outfit ratings with instant color harmony & proportion feedback"
                onClick={() => navigate("/rate-swag")}
              />
              <FeatureCard
                icon={<Wand2 className="h-8 w-8" />}
                title="Outfit Generator"
                description="Generate flawless capsule outfit combinations from your digital wardrobe"
                onClick={() => navigate("/outfit-generator")}
              />
            </div>
          </div>

          {/* Wardrobe Category */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-foreground border-b border-border pb-3 flex items-center gap-2">
              <Shirt className="h-6 w-6 text-primary" />
              <span>Wardrobe</span>
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <FeatureCard
                icon={<Brain className="h-8 w-8" />}
                title="Wardrobe IQ"
                description="Deep closet analytics on cost-per-wear and wardrobe optimization"
                onClick={() => navigate("/wardrobe-intelligence")}
              />
              <FeatureCard
                icon={<Shirt className="h-8 w-8" />}
                title="Digital Wardrobe"
                description="Build your cloud closet and manage items with style tagging"
                onClick={() => navigate("/wardrobe")}
              />
              <FeatureCard
                icon={<Calendar className="h-8 w-8" />}
                title="Swag Calendar"
                description="Plan your daily outfits and log your aesthetic wear history"
                onClick={() => navigate("/swag-calendar")}
              />
            </div>
          </div>

          {/* Trends Category */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-foreground border-b border-border pb-3 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" />
              <span>Trends</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <FeatureCard
                icon={<TrendingUp className="h-8 w-8" />}
                title="Trend Analyzer"
                description="Real-time global fashion signals and runway aesthetic velocity"
                onClick={() => navigate("/trend-explorer")}
              />
              <FeatureCard
                icon={<Newspaper className="h-8 w-8" />}
                title="Trend News"
                description="Daily brand updates, streetwear drops, and shopping intel"
                onClick={() => navigate("/trend-news")}
              />
            </div>
          </div>

          {/* Dedicated Assistant & Swag Calendar Spotlight */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-foreground border-b border-border pb-3 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span>Dedicated Tools & Assistants</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <FeatureCard
                icon={<Sparkles className="h-8 w-8 text-purple-400" />}
                title="AI Style Buddy"
                description="Your 24/7 personal AI stylist for dress code advice and fit consultations"
                onClick={() => navigate("/fashion-buddy")}
              />
              <FeatureCard
                icon={<Calendar className="h-8 w-8 text-cyan-400" />}
                title="Swag Calendar (Daily Planner)"
                description="Never repeat an outfit accidentally. Plan and review your daily fit history"
                onClick={() => navigate("/swag-calendar")}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, onClick }: any) => {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-card border border-border rounded-2xl p-6 hover:shadow-xl transition-all hover:-translate-y-2 hover:border-primary/50"
    >
      <div className="bg-primary/10 text-primary rounded-xl w-16 h-16 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2 text-card-foreground">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

export default Index;
