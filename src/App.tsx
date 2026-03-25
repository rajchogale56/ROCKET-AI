import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Rocket, 
  Sparkles, 
  Image as ImageIcon, 
  Download, 
  Share2, 
  RefreshCw, 
  History, 
  LayoutGrid, 
  Zap, 
  CheckCircle2,
  ChevronDown,
  Menu,
  X,
  Heart,
  ArrowRight,
  ArrowLeft,
  Star,
  MessageSquare,
  Camera,
  Wand2,
  Key,
  Settings,
  Plus,
  Home,
  User as UserIcon,
  Crown,
  Briefcase,
  Lock,
  Clock
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import JSZip from 'jszip';
import { STYLES, StyleOption, AspectRatio, Quality, GeneratedImage, MOCK_REVIEWS, Review } from './types';
import { Logo } from './components/Logo';
import { GooeyText } from './components/ui/gooey-text-morphing';
import AnimatedFooter from './components/ui/animated-footer';
import { IconCloud } from './components/ui/interactive-icon-cloud';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, User } from './firebase';
import { ChatGPTPromptInput } from './components/ui/chatgpt-prompt-input';
import { LogoCloud } from './components/ui/logo-cloud-3';
import { Pricing } from './components/ui/pricing-table';

// Gemini SDK
// import { GoogleGenAI } from "@google/genai";

const CAMERA_ANGLES = [
  { id: 'none', name: 'NONE', prompt: '', previewUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop' },
  { id: 'front', name: 'FRONT VIEW', prompt: 'Ultra realistic cinematic photo of [SUBJECT], straight front view, centered composition, DSLR 85mm lens, sharp focus, natural lighting, 8K resolution.', previewUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop' },
  { id: '45deg', name: '45° ANGLE', prompt: 'Ultra realistic photo of [SUBJECT], 45-degree angled perspective, dynamic framing, cinematic lighting, 8K ultra HD.', previewUrl: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=400&h=400&fit=crop' },
  { id: 'macro', name: 'MACRO DETAIL', prompt: 'Extreme close-up macro photo of [SUBJECT], ultra detailed texture, sharp focus, macro lens, hyper realistic detail, 8K quality.', previewUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=400&fit=crop' },
  { id: 'low', name: 'LOW ANGLE', prompt: 'Low angle hero shot of [SUBJECT], camera from bottom looking up, dramatic perspective, cinematic atmosphere, 8K ultra HD.', previewUrl: 'https://images.unsplash.com/photo-1534361960057-19889db9621e?w=400&h=400&fit=crop' },
  { id: 'high', name: 'HIGH ANGLE', prompt: 'High angle top view photo of [SUBJECT], camera looking downward, wide composition, natural shadows, 8K ultra detailed.', previewUrl: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop' },
  { id: 'shoulder', name: 'OVER-THE-SHOULDER', prompt: 'Over-the-shoulder perspective of [SUBJECT], foreground blur, cinematic depth of field, professional DSLR capture.', previewUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop' },
  { id: 'side', name: 'SIDE PROFILE', prompt: 'Side profile cinematic photo of [SUBJECT], 85mm portrait lens, soft rim light, realistic shadows, 8K resolution.', previewUrl: 'https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?w=400&h=400&fit=crop' },
  { id: 'landscape', name: 'WIDE LANDSCAPE', prompt: 'Wide landscape cinematic photo of [SUBJECT], 24mm wide lens, environmental background, natural daylight, 8K quality.', previewUrl: 'https://images.unsplash.com/photo-1544568100-847a948585b9?w=400&h=400&fit=crop' },
  { id: 'dutch', name: 'DUTCH TILT', prompt: 'Dutch tilt angled photo of [SUBJECT], slightly rotated dramatic frame, cinematic mood lighting, 8K ultra HD.', previewUrl: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=400&h=400&fit=crop' },
  { id: 'aerial', name: 'DRONE AERIAL', prompt: 'Drone aerial top perspective of [SUBJECT], high altitude view, wide environment, 8K resolution.', previewUrl: 'https://images.unsplash.com/photo-1591160674255-fc809b1d7d15?w=400&h=400&fit=crop' },
  { id: 'tracking', name: 'TRACKING SHOT', prompt: 'Cinematic tracking action shot of [SUBJECT], motion blur background, dynamic angle, fast shutter capture.', previewUrl: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=400&h=400&fit=crop' },
  { id: 'studio', name: 'STUDIO PORTRAIT', prompt: 'Professional studio portrait of [SUBJECT], clean backdrop, softbox lighting, sharp focus, 8K ultra HD.', previewUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&h=400&fit=crop' },
];

const TimerDisplay = ({ endTime, onComplete }: { endTime: number, onComplete: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(endTime - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        onComplete();
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime, onComplete]);

  const hours = Math.floor(Math.max(0, timeLeft) / (1000 * 60 * 60));
  const minutes = Math.floor((Math.max(0, timeLeft) % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((Math.max(0, timeLeft) % (1000 * 60)) / 1000);

  return (
    <div className="flex gap-2">
      {[
        { label: 'Hrs', value: hours },
        { label: 'Min', value: minutes },
        { label: 'Sec', value: seconds }
      ].map((unit) => (
        <motion.div 
          key={unit.label} 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center"
        >
          <div className="w-10 h-10 bg-brand-purple/10 rounded-lg border border-brand-purple/20 flex items-center justify-center text-lg font-display font-black text-brand-purple shadow-[0_0_15px_rgba(168,85,247,0.1)]">
            {unit.value.toString().padStart(2, '0')}
          </div>
          <span className="text-[7px] text-white/30 uppercase mt-1 font-bold tracking-widest">{unit.label}</span>
        </motion.div>
      ))}
    </div>
  );
};

const logos = [
  {
    src: "https://svgl.app/library/nvidia-wordmark-light.svg",
    alt: "Nvidia Logo",
  },
  {
    src: "https://svgl.app/library/supabase_wordmark_light.svg",
    alt: "Supabase Logo",
  },
  {
    src: "https://svgl.app/library/openai_wordmark_light.svg",
    alt: "OpenAI Logo",
  },
  {
    src: "https://svgl.app/library/turso-wordmark-light.svg",
    alt: "Turso Logo",
  },
  {
    src: "https://svgl.app/library/vercel_wordmark.svg",
    alt: "Vercel Logo",
  },
  {
    src: "https://svgl.app/library/github_wordmark_light.svg",
    alt: "GitHub Logo",
  },
  {
    src: "https://svgl.app/library/claude-ai-wordmark-icon_light.svg",
    alt: "Claude AI Logo",
  },
  {
    src: "https://svgl.app/library/clerk-wordmark-light.svg",
    alt: "Clerk Logo",
  },
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<StyleOption | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [quality, setQuality] = useState<Quality>("Standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Fueling the rockets...');
  const [progress, setProgress] = useState(0);
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState<string | null>(null);
  const [view, setView] = useState<'home' | 'chat'>('home');
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', text: string, image?: string}[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [newReview, setNewReview] = useState<{name: string, comment: string, rating: number, image?: string}>({ name: '', comment: '', rating: 5 });
  const [selectedCameraAngle, setSelectedCameraAngle] = useState(CAMERA_ANGLES[0]);
  const [cinematicMode, setCinematicMode] = useState(false);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [isChatBotEnabled, setIsChatBotEnabled] = useState(false);
  const [userPlan, setUserPlan] = useState<'free' | 'pro' | 'business'>(() => {
    const stored = localStorage.getItem('userPlan');
    return (stored as 'free' | 'pro' | 'business') || 'free';
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [isProcessingEdit, setIsProcessingEdit] = useState(false);
  const [isQuotaExhausted, setIsQuotaExhausted] = useState(false);
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [usageCount, setUsageCount] = useState<number>(0);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    localStorage.setItem('userPlan', userPlan);
    if (user?.uid) {
      checkUsage();
    }
  }, [userPlan, user]);

  const checkUsage = async () => {
    if (!user?.uid) return;
    try {
      const response = await fetch('/api/v1/usage/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid, plan: userPlan })
      });
      const data = await response.json();
      if (data.allowed === false) {
        setCooldownEndTime(data.resetTime);
        localStorage.setItem('cooldownEndTime', data.resetTime.toString());
      } else {
        setUsageCount(data.count || 0);
      }
    } catch (e) {
      console.error("Usage check failed", e);
    }
  };

  useEffect(() => {
    const storedCooldown = localStorage.getItem('cooldownEndTime');
    if (storedCooldown) {
      const endTime = parseInt(storedCooldown);
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
      } else {
        localStorage.removeItem('cooldownEndTime');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Login failed:", err);
      if (err.code === 'auth/unauthorized-domain') {
        setError("Domain not authorized. Please add this domain to Firebase Console.");
      } else if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // Silent fail for user actions
        console.log("User cancelled login flow");
      } else {
        setError("Login failed: " + err.message);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error("Logout failed:", err);
    }
  };

  const generatorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reviewImageInputRef = useRef<HTMLInputElement>(null);

  const scrollToGenerator = () => {
    generatorRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToPricing = () => {
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReviewImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewReview(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChatSend = async (message: string, image?: string | null) => {
    if (!message.trim() && !image) return;
    
    const newUserMessage = { 
      role: 'user' as const, 
      text: message,
      image: image || undefined
    };
    setChatMessages(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const parts: any[] = [{ text: message }];
      
      if (image) {
        const base64Data = image.split(',')[1];
        const mimeType = image.split(',')[0].split(':')[1].split(';')[0];
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...chatMessages.map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          })),
          { role: 'user', parts }
        ],
        config: {
          systemInstruction: "You are Rocket AI Chat, a helpful and creative assistant. You can help users with image generation prompts, creative writing, and general questions. Keep your responses concise and engaging.",
        }
      });

      const modelResponse = response.text || "I'm sorry, I couldn't generate a response.";
      setChatMessages(prev => [...prev, { role: 'model', text: modelResponse }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setChatMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSubmitReview = () => {
    if (!newReview.name.trim() || !newReview.comment.trim()) return;

    const review: Review = {
      id: Date.now().toString(),
      name: newReview.name,
      comment: newReview.comment,
      rating: newReview.rating,
      avatar: `https://i.pravatar.cc/150?u=${newReview.name}`,
      image: newReview.image
    };

    setReviews([review, ...reviews]);
    setNewReview({ name: '', comment: '', rating: 5 });
    setIsReviewModalOpen(false);
  };
  const handleGenerate = async () => {
    if (!prompt.trim() && !uploadedImage) return;
    
    // Check if user is logged in
    if (!user) {
      await login();
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setProgress(0);
    
    const messages = [
          'Fueling the rockets...',
          'Analyzing your imagination...',
          'Mixing artistic styles...',
          'Rendering pixels in 4K...',
          'Applying cinematic lighting...',
          'Finalizing your masterpiece...'
        ];
    
    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
      setProgress(prev => Math.min(prev + 15, 95));
    }, 2000);
    
    try {
      if (!user?.uid) {
        throw new Error("User session not found. Please login again.");
      }
      // 1. Call Backend API (Check if allowed)
      const usageResponse = await fetch('/api/v1/usage/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        },
        body: JSON.stringify({
          uid: user.uid,
          plan: userPlan
        })
      });

      const responseText = await usageResponse.text();
      let usageData;
      try {
        usageData = JSON.parse(responseText);
      } catch (e) {
        console.error("Server returned non-JSON response:", responseText);
        if (responseText.includes("403 Forbidden")) {
          throw new Error("Access Blocked (403). The server or proxy is rejecting the request. Try again in a few minutes.");
        }
        throw new Error(`Server Error (${usageResponse.status})`);
      }

      if (!usageResponse.ok || usageData.allowed === false) {
        if ((usageResponse.status === 403 || usageData.allowed === false) && userPlan === 'free') {
          const resetTime = usageData.resetTime || (Date.now() + 24 * 60 * 60 * 1000);
          setCooldownEndTime(resetTime);
          localStorage.setItem('cooldownEndTime', resetTime.toString());
          throw new Error("Daily limit reached. Please upgrade to Pro for unlimited generations!");
        }
        throw new Error(usageData.error || "Failed to check usage limits");
      }

      if (!usageData.allowed) {
        throw new Error("Usage limit reached");
      }

      // 2. Call Gemini API directly from frontend
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let enhancedPrompt = prompt.trim();
      if (selectedStyle?.name) enhancedPrompt = `${selectedStyle.name} style: ${enhancedPrompt}`;
      if (isCameraEnabled && selectedCameraAngle.prompt) {
        enhancedPrompt = `${selectedCameraAngle.prompt.replace('[SUBJECT]', enhancedPrompt)}`;
      }
      if (cinematicMode) enhancedPrompt = `Ultra realistic cinematic photoshoot, 8K, professional lighting: ${enhancedPrompt}`;
      if (negativePrompt) enhancedPrompt = `${enhancedPrompt}. Avoid: ${negativePrompt}`;

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: [{ parts: [{ text: enhancedPrompt }] }],
        config: {
          // @ts-ignore
          imageConfig: {
            aspectRatio: aspectRatio || "1:1",
          }
        }
      });

      let imageUrl = null;
      const candidate = result.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (imageUrl) {
        setProgress(100);
        setCurrentImage(imageUrl);
        
        let activeStyle = selectedStyle;
        const lowerPrompt = prompt.toLowerCase();
        for (const style of STYLES) {
          if (lowerPrompt.includes(style.name.toLowerCase())) {
            activeStyle = style;
            break;
          }
        }

        const newImage: GeneratedImage = {
          id: Math.random().toString(36).substr(2, 9),
          url: imageUrl,
          prompt: prompt,
          style: activeStyle?.name || "Auto",
          timestamp: Date.now(),
        };
        setHistory(prev => [newImage, ...prev]);

        // 3. Increment usage count in backend
        try {
          await fetch('/api/v1/usage/increment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid: user.uid, plan: userPlan })
          });
          checkUsage(); // Refresh local count
        } catch (e) {
          console.error("Failed to increment usage", e);
        }
      } else {
        throw new Error("No image data received from AI.");
      }
    } catch (err: any) {
      console.error("Generation error:", err);
      const errorMessage = err.message || JSON.stringify(err);
      
      if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED")) {
        setIsQuotaExhausted(true);
      }
      
      setError(`Generation error: ${errorMessage}`);
    } finally {
      clearInterval(messageInterval);
      setIsGenerating(false);
    }
  };

  const handleEditImage = async () => {
    if (!editPrompt.trim() || !editingImage) return;
    
    setIsProcessingEdit(true);
    setError(null);
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key not found.");
      
      const ai = new GoogleGenAI({ apiKey });
      
      const [header, base64Data] = editingImage.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || "image/png";
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { text: `Edit this image: ${editPrompt}. Maintain the overall style and composition but apply the requested changes accurately.` },
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType
              }
            }
          ],
        },
        config: {
          // @ts-ignore
          imageConfig: {
            aspectRatio: aspectRatio as any,
          }
        }
      });

      let imageUrl = null;
      const candidate = response.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (imageUrl) {
        setCurrentImage(imageUrl);
        const newImage: GeneratedImage = {
          id: Math.random().toString(36).substr(2, 9),
          url: imageUrl,
          prompt: `Edit: ${editPrompt}`,
          style: selectedStyle?.name || "Auto",
          timestamp: Date.now(),
        };
        setHistory(prev => [newImage, ...prev]);
        setIsEditing(false);
        setEditPrompt("");
      } else {
        throw new Error("No image data received from AI.");
      }
    } catch (err: any) {
      console.error("Edit error:", err);
      setError(`Edit error: ${err.message || JSON.stringify(err)}`);
    } finally {
      setIsProcessingEdit(false);
    }
  };

  const downloadAllImages = async () => {
    if (history.length === 0) return;
    
    const zip = new JSZip();
    const folder = zip.folder("rocket-ai-gallery");
    
    for (const img of history) {
      const base64Data = img.url.split(',')[1];
      folder?.file(`image-${img.id}.png`, base64Data, { base64: true });
    }
    
    const content = await zip.generateAsync({ type: "blob" });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = "rocket-ai-gallery.zip";
    link.click();
  };

  const downloadImage = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `rocket-ai-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-brand-purple/30">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 group cursor-pointer">
                <div className="relative">
                  <Logo className="w-10 h-10 transition-transform group-hover:scale-110" />
                </div>
                <span className="text-2xl font-display font-bold tracking-tighter text-white">Rocket AI</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => setView('home')} className={`text-sm font-medium transition-colors ${view === 'home' ? 'text-brand-purple' : 'text-white/70 hover:text-white'}`}>Home</button>
              <button 
                onClick={() => {
                  if (userPlan === 'business') {
                    setView('chat');
                  } else {
                    scrollToPricing();
                    setError("Chat is a Business feature. Please upgrade to unlock.");
                  }
                }} 
                className={`text-sm font-medium transition-colors flex items-center gap-2 ${view === 'chat' ? 'text-brand-purple' : 'text-white/70 hover:text-white'}`}
              >
                Chat
                {userPlan !== 'business' && (
                  <div className="px-1.5 py-0.5 bg-brand-blue/20 border border-brand-blue/30 rounded text-[8px] font-black text-brand-blue flex items-center gap-0.5">
                    <Briefcase className="w-2 h-2" />
                    BUSINESS
                  </div>
                )}
              </button>
              <button onClick={() => { setView('home'); scrollToGenerator(); }} className="text-sm font-medium text-white/70 hover:text-white transition-colors">Generate</button>
              <button 
                onClick={() => setIsHistoryModalOpen(true)} 
                className="flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors"
              >
                <History className="w-4 h-4" />
                History
              </button>
              <a href="#features" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Features</a>
              <a href="#styles" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Styles</a>
              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                    <div className={`w-1.5 h-1.5 rounded-full ${userPlan === 'free' ? 'bg-white/40' : 'bg-brand-purple animate-pulse'}`} />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">{userPlan} Plan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <img src={user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`} alt="Avatar" className="w-8 h-8 rounded-full border border-white/10" />
                    <span className="text-sm font-medium text-white/70">{user.displayName || 'User'}</span>
                  </div>
                  <button onClick={logout} className="px-5 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-medium transition-all border border-white/10">
                    Logout
                  </button>
                </div>
              ) : (
                <button onClick={login} className="px-5 py-2 bg-gradient-to-r from-brand-purple to-brand-blue hover:opacity-90 rounded-full text-sm font-medium transition-all glow-purple">
                  Login with Google
                </button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-white/70 hover:text-white">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden glass border-t border-white/5 overflow-hidden"
            >
              <div className="px-4 py-6 flex flex-col gap-4">
                <button onClick={() => { setView('home'); setIsMenuOpen(false); }} className={`text-left text-lg font-medium ${view === 'home' ? 'text-brand-purple' : 'text-white/70'}`}>Home</button>
                <button 
                  onClick={() => { 
                    if (userPlan === 'business') {
                      setView('chat'); 
                      setIsMenuOpen(false); 
                    } else {
                      setIsMenuOpen(false);
                      scrollToPricing();
                      setError("Chat is a Business feature. Please upgrade to unlock.");
                    }
                  }} 
                  className={`text-left text-lg font-medium flex items-center justify-between ${view === 'chat' ? 'text-brand-purple' : 'text-white/70'}`}
                >
                  Chat
                  {userPlan !== 'business' && (
                    <div className="px-2 py-1 bg-brand-blue/20 border border-brand-blue/30 rounded-lg text-[10px] font-black text-brand-blue flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      BUSINESS
                    </div>
                  )}
                </button>
                <button onClick={() => { setView('home'); scrollToGenerator(); setIsMenuOpen(false); }} className="text-left text-lg font-medium text-white/70">Generate</button>
                <button 
                  onClick={() => { setIsHistoryModalOpen(true); setIsMenuOpen(false); }} 
                  className="flex items-center gap-2 text-lg font-medium text-white/70"
                >
                  <History className="w-5 h-5" />
                  History
                </button>
                <a href="#features" className="text-lg font-medium text-white/70">Features</a>
                <a href="#styles" className="text-lg font-medium text-white/70">Styles</a>
                <div className="flex flex-col gap-2 pt-4">
                  {user ? (
                    <>
                      <div className="flex items-center gap-3 px-2 py-2">
                        <img src={user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`} alt="Avatar" className="w-10 h-10 rounded-full border border-white/10" />
                        <div className="flex flex-col">
                          <span className="text-lg font-medium text-white">{user.displayName || 'User'}</span>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-purple">{userPlan} Plan</span>
                        </div>
                      </div>
                      <button onClick={() => { logout(); setIsMenuOpen(false); }} className="w-full py-3 bg-white/10 rounded-xl text-sm font-medium text-left px-4">Logout</button>
                    </>
                  ) : (
                    <button onClick={() => { login(); setIsMenuOpen(false); }} className="w-full py-3 bg-gradient-to-r from-brand-purple to-brand-blue rounded-xl text-sm font-medium">Login with Google</button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="relative z-10">
        {view === 'home' ? (
          <>
            {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-48 pb-12 md:pb-20 text-center overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <GooeyText 
              texts={["Rocket AI", "Creative", "Intelligence", "Masterpiece"]}
              className="h-[120px] md:h-[200px] mb-6 font-display font-black uppercase tracking-tighter"
              textClassName="text-white"
            />
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-12">
              <button 
                onClick={scrollToGenerator}
                className="group px-12 py-6 bg-gradient-to-r from-brand-purple to-brand-blue rounded-full text-xl font-bold glow-purple hover:scale-105 transition-all flex items-center gap-3"
              >
                🔥 Start Creating
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* Main Generator Section */}
        <section id="generator" ref={generatorRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4">
          <div className="glass rounded-[32px] p-6 md:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Left Side: Inputs */}
              <div className="space-y-8">
                <div className="relative">
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-sm font-medium text-white/60">
                      Prompt
                    </label>
                  </div>
                  <div className="relative">
                    <textarea 
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe your image in detail... (e.g. A futuristic city floating in the clouds at sunset)"
                      className="w-full h-40 bg-white/5 border border-white/10 rounded-2xl p-4 pr-16 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 transition-all resize-none"
                    />
                    <div className="absolute right-4 bottom-4 flex flex-col gap-2">
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className={`p-3 rounded-xl transition-all ${uploadedImage ? 'bg-brand-purple text-white' : 'bg-white/10 text-white/40 hover:bg-white/20'}`}
                        title="Upload reference image"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  {uploadedImage && (
                    <div className="mt-3 flex items-center gap-3 p-2 bg-white/5 rounded-xl border border-white/10">
                      <img src={uploadedImage} className="w-12 h-12 object-cover rounded-lg" alt="Reference" />
                      <div className="flex-1">
                        <p className="text-xs font-medium text-white/60">Reference Image</p>
                        <p className="text-[10px] text-white/30">Will be used as inspiration</p>
                      </div>
                      <button onClick={() => setUploadedImage(null)} className="p-2 text-white/20 hover:text-red-400">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-3">Negative Prompt (Optional)</label>
                  <input 
                    type="text"
                    value={negativePrompt}
                    onChange={(e) => setNegativePrompt(e.target.value)}
                    placeholder="What to exclude... (e.g. blurry, low quality, distorted)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-white/60 mb-3">Aspect Ratio</label>
                    <div className="flex gap-2">
                      {(["1:1", "16:9", "9:16"] as AspectRatio[]).map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => setAspectRatio(ratio)}
                          className={`flex-1 py-3 rounded-xl border transition-all text-sm font-medium ${
                            aspectRatio === ratio 
                              ? 'bg-brand-purple/20 border-brand-purple text-white' 
                              : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/60 mb-3">Quality</label>
                    <div className="flex gap-2">
                      {(["Standard", "HD", "Ultra"] as Quality[]).map((q) => {
                        const isLocked = (q === 'HD' && userPlan === 'free') || (q === 'Ultra' && userPlan !== 'business');
                        return (
                          <button
                            key={q}
                            onClick={() => {
                              if (isLocked) {
                                scrollToPricing();
                                setError(`Upgrade to ${q === 'HD' ? 'Pro' : 'Business'} to unlock ${q} quality.`);
                              } else {
                                setQuality(q);
                              }
                            }}
                            className={`flex-1 py-3 rounded-xl border transition-all text-sm font-medium relative group/btn ${
                              quality === q 
                                ? 'bg-brand-blue/20 border-brand-blue text-white' 
                                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                            } ${isLocked ? 'opacity-50 grayscale' : ''}`}
                          >
                            {q === 'HD' && isLocked && (
                              <div className="absolute -top-2 -right-1 px-1.5 py-0.5 bg-gradient-to-r from-brand-purple to-purple-600 rounded-md flex items-center gap-0.5 shadow-lg shadow-brand-purple/20 border border-white/10 scale-90">
                                <Lock className="w-2 h-2 text-white" />
                                <span className="text-[7px] font-black text-white uppercase tracking-tighter">PRO</span>
                              </div>
                            )}
                            {q === 'Ultra' && isLocked && (
                              <div className="absolute -top-2 -right-1 px-1.5 py-0.5 bg-gradient-to-r from-brand-blue to-cyan-600 rounded-md flex items-center gap-0.5 shadow-lg shadow-brand-blue/20 border border-white/10 scale-90">
                                <Lock className="w-2 h-2 text-white" />
                                <span className="text-[7px] font-black text-white uppercase tracking-tighter">BUSINESS</span>
                              </div>
                            )}
                            {q}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-sm font-medium text-white/60">Explore Styles</label>
                    <button 
                      onClick={() => setIsStyleModalOpen(true)}
                      className="text-xs font-bold text-brand-purple hover:underline flex items-center gap-1"
                    >
                      View All <LayoutGrid className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-[10px] text-white/40 mb-4">Choose from a wide variety of artistic styles to bring your vision to life.</p>
                  
                  <div className="flex gap-4 overflow-x-auto pb-6 no-scrollbar snap-x">
                    {STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(selectedStyle?.id === style.id ? null : style)}
                        className={`relative flex-shrink-0 w-32 aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all snap-start group ${
                          selectedStyle?.id === style.id 
                            ? 'border-brand-purple scale-105 shadow-[0_0_20px_rgba(168,85,247,0.4)] z-10' 
                            : 'border-transparent opacity-70 hover:opacity-100 hover:scale-105 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                        }`}
                      >
                        <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-3">
                          <span className="text-[11px] font-display font-black uppercase tracking-[0.1em] w-full text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] mb-1">
                            {style.name}
                          </span>
                          <p className="text-[9px] text-white/60 line-clamp-2 leading-tight opacity-0 group-hover:opacity-100 transition-opacity">
                            {style.description}
                          </p>
                          {selectedStyle?.id === style.id && (
                            <motion.div 
                              layoutId="activeStyle" 
                              className="absolute top-2 right-2 bg-brand-purple rounded-full p-0.5 shadow-lg"
                            >
                              <CheckCircle2 className="w-4 h-4 text-white" />
                            </motion.div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                  
                  {/* Selected Style Info */}
                  <AnimatePresence mode="wait">
                    {selectedStyle ? (
                      <motion.div 
                        key={selectedStyle.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="mt-4 p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={selectedStyle.previewUrl} alt={selectedStyle.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-white">{selectedStyle.name}</h4>
                          <p className="text-xs text-white/40 line-clamp-1">{selectedStyle.description}</p>
                        </div>
                        <button 
                          onClick={() => setSelectedStyle(null)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 p-4 bg-white/5 rounded-2xl border border-white/5 border-dashed flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-white/20" />
                        <p className="text-xs text-white/20">No style selected. Mention a style in your prompt for auto-detection.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Cinematic Mode Toggle */}
                <div className={`p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-purple/30 transition-all group relative overflow-hidden ${userPlan === 'free' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                  {userPlan === 'free' && (
                    <div className="absolute top-0 right-0">
                      <div className="px-2 py-1 bg-brand-purple/20 border-b border-l border-brand-purple/30 rounded-bl-xl flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5 text-brand-purple" />
                        <span className="text-[8px] font-black text-brand-purple uppercase tracking-widest">PRO UNLOCK</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-purple/10 rounded-lg text-brand-purple group-hover:scale-110 transition-transform">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Cinematic Mode</h4>
                        <p className="text-[10px] text-white/40">Ultra-realistic 8K professional photoshoot</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (userPlan === 'free') {
                          scrollToPricing();
                          setError("Cinematic Mode is a Pro feature. Please upgrade to unlock.");
                        } else {
                          setCinematicMode(!cinematicMode);
                        }
                      }}
                      className={`relative w-12 h-6 rounded-full transition-all duration-300 ${cinematicMode ? 'bg-brand-purple' : 'bg-white/10'}`}
                    >
                      <motion.div 
                        animate={{ x: cinematicMode ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                      />
                    </button>
                  </div>
                  {cinematicMode && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 pt-3 border-t border-white/5"
                    >
                      <p className="text-[9px] text-white/30 leading-relaxed italic">
                        "Ultra realistic cinematic photoshoot, dynamic center composition, professional lighting, 8K ultra HD resolution..."
                      </p>
                    </motion.div>
                  )}
                </div>

                {/* Camera Perspective Section */}
                <div className={`p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-purple/30 transition-all group relative overflow-hidden ${userPlan !== 'business' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                  {userPlan !== 'business' && (
                    <div className="absolute top-0 right-0">
                      <div className="px-2 py-1 bg-brand-blue/20 border-b border-l border-brand-blue/30 rounded-bl-xl flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5 text-brand-blue" />
                        <span className="text-[8px] font-black text-brand-blue uppercase tracking-widest">BUSINESS UNLOCK</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-blue/10 rounded-lg text-brand-blue group-hover:scale-110 transition-transform">
                        <Camera className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Camera angle</h4>
                        <p className="text-[10px] text-white/40">{selectedCameraAngle.id === 'none' ? 'Choose a dynamic camera angle' : selectedCameraAngle.name}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (userPlan !== 'business') {
                          scrollToPricing();
                          setError("Camera Angle Mod is a Business feature. Please upgrade to unlock.");
                        } else {
                          setIsCameraEnabled(!isCameraEnabled);
                        }
                      }}
                      className={`relative w-12 h-6 rounded-full transition-all duration-300 ${isCameraEnabled ? 'bg-brand-purple' : 'bg-white/10'}`}
                    >
                      <motion.div 
                        animate={{ x: isCameraEnabled ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                      />
                    </button>
                  </div>
                  
                  <AnimatePresence>
                    {isCameraEnabled && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-white/5"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-4">
                          {CAMERA_ANGLES.map((angle) => (
                            <button
                              key={angle.id}
                              onClick={() => setSelectedCameraAngle(angle)}
                              className={`px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
                                selectedCameraAngle.id === angle.id 
                                  ? 'bg-brand-purple border-brand-purple text-white shadow-lg shadow-brand-purple/20' 
                                  : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20 hover:text-white'
                              }`}
                            >
                              {angle.name}
                            </button>
                          ))}
                        </div>
                        {selectedCameraAngle.id !== 'none' && (
                          <motion.div 
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-3 p-2 bg-brand-purple/5 rounded-lg border border-brand-purple/10"
                          >
                            <p className="text-[9px] text-brand-purple/60 italic leading-relaxed">
                              {selectedCameraAngle.prompt.replace('[SUBJECT]', 'your subject')}
                            </p>
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Camera Perspective Previews removed from here */}
                
                {/* Chat Bot Section removed from home screen */}

                {cooldownEndTime && userPlan === 'free' ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full space-y-4"
                  >
                    <div className="flex flex-col items-center gap-4 p-6 bg-gradient-to-br from-brand-purple/10 to-brand-blue/5 border border-brand-purple/20 rounded-[32px] relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                      
                      <div className="relative z-10 flex flex-col items-center gap-4 w-full">
                        <div className="flex items-center justify-center gap-4 w-full">
                          <div className="w-12 h-12 bg-brand-purple/20 rounded-2xl flex items-center justify-center border border-brand-purple/30 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                            <Clock className="w-6 h-6 text-brand-purple animate-pulse" />
                          </div>
                          <TimerDisplay endTime={cooldownEndTime} onComplete={() => {
                            setCooldownEndTime(null);
                            localStorage.removeItem('cooldownEndTime');
                          }} />
                        </div>

                        <div className="text-center space-y-1">
                          <h3 className="text-sm font-black text-white uppercase tracking-widest">Daily Limit Reached</h3>
                          <p className="text-[10px] text-white/40">Free users get 2 images every 24 hours</p>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => scrollToPricing()}
                      className="w-full py-5 bg-gradient-to-r from-brand-purple to-brand-blue rounded-2xl text-lg font-bold text-white shadow-lg shadow-brand-purple/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group/btn glow-purple"
                    >
                      <Crown className="w-6 h-6 fill-current group-hover:rotate-12 transition-transform" />
                      UPGRADE TO UNLOCK NOW
                    </button>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {userPlan === 'free' && (
                      <div className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 w-max mx-auto">
                        <Sparkles className="w-3 h-3 text-brand-purple" />
                        <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">
                          {2 - usageCount} Generations Left Today
                        </span>
                      </div>
                    )}
                    <button 
                      onClick={handleGenerate}
                      disabled={isGenerating || (!prompt.trim() && !uploadedImage)}
                      className={`w-full py-5 rounded-2xl text-lg font-bold transition-all flex items-center justify-center gap-3 ${
                        isGenerating || (!prompt.trim() && !uploadedImage)
                          ? 'bg-white/5 text-white/20 cursor-not-allowed'
                          : 'bg-gradient-to-r from-brand-purple to-brand-blue glow-purple hover:scale-[1.02] active:scale-[0.98]'
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="w-6 h-6 animate-spin" />
                          Generating Magic...
                        </>
                      ) : (
                        <>
                          <Zap className="w-6 h-6 fill-current" />
                          Generate Image
                        </>
                      )}
                    </button>
                  </div>
                )}
                
                {error && (
                  <div className="flex flex-col gap-3">
                    <div className="bg-red-400/10 border border-red-400/20 rounded-xl p-4">
                      <p className="text-red-400 text-sm text-center">
                        {error}
                      </p>
                      {isQuotaExhausted && (
                        <div className="mt-4 flex flex-col gap-3">
                          <p className="text-xs text-white/60 text-center font-medium">
                            The free API quota has been reached for this session.
                          </p>
                          <p className="text-[10px] text-white/40 text-center">
                            Please wait a few minutes and try again.
                          </p>
                          <button 
                            onClick={() => {
                              setIsQuotaExhausted(false);
                              setError(null);
                              handleGenerate();
                            }}
                            className="w-full py-3 bg-brand-purple rounded-lg text-sm font-bold hover:bg-brand-purple/80 transition-all shadow-lg shadow-brand-purple/20"
                          >
                            Retry Generation
                          </button>
                        </div>
                      )}
                    </div>
                    {!isQuotaExhausted && (
                      <button 
                        onClick={handleGenerate}
                        className="text-xs text-white/40 hover:text-white underline transition-colors"
                      >
                        Try again
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Side: Preview */}
              <div className="flex flex-col">
                <div className="flex-1 aspect-square md:aspect-auto md:h-full min-h-[400px] bg-white/5 rounded-[24px] border border-white/10 relative overflow-hidden flex items-center justify-center group">
                  <AnimatePresence mode="wait">
                    {isGenerating ? (
                      <motion.div 
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-4"
                      >
                        <div className="relative">
                          <div className="w-24 h-24 border-4 border-brand-purple/20 border-t-brand-purple rounded-full animate-spin" />
                          <Rocket className="absolute inset-0 m-auto w-10 h-10 text-brand-purple animate-pulse" />
                        </div>
                        <div className="text-center space-y-2">
                          <p className="text-white font-bold text-lg animate-pulse">{loadingMessage}</p>
                          <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto">
                            <motion.div 
                              className="h-full bg-gradient-to-r from-brand-purple to-brand-blue"
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                            />
                          </div>
                          <p className="text-white/30 text-xs">Estimated time: ~10 seconds</p>
                        </div>
                      </motion.div>
                    ) : currentImage ? (
                      <motion.img 
                        key="image"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        src={currentImage} 
                        alt="Generated AI Art" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <motion.div 
                        key="placeholder"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center p-10"
                      >
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                          <ImageIcon className="w-10 h-10 text-white/20" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Your Masterpiece Awaits</h3>
                        <p className="text-white/40 max-w-xs mx-auto">
                          Enter a prompt and click generate to see the magic happen in real-time.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Overlay Controls */}
                  {currentImage && !isGenerating && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity w-max max-w-[95%] px-2">
                      <button onClick={downloadImage} className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-brand-purple transition-all glow-purple" title="Download">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => {
                          if (userPlan !== 'business') {
                            scrollToPricing();
                            setError("Image Editing is a Business feature. Please upgrade to unlock.");
                          } else {
                            setEditingImage(currentImage);
                            setIsEditing(true);
                          }
                        }} 
                        className={`px-3 py-2.5 bg-black/60 backdrop-blur-md rounded-xl transition-all flex items-center gap-1.5 group/edit ${
                          userPlan !== 'business' ? 'hover:bg-brand-blue/20' : 'hover:bg-brand-purple'
                        }`}
                        title="Edit Image"
                      >
                        <Wand2 className={`w-3.5 h-3.5 ${userPlan !== 'business' ? 'text-brand-blue' : ''}`} />
                        <span className="text-[10px] font-black uppercase tracking-wider">Edit</span>
                        {userPlan !== 'business' && (
                          <div className="flex items-center gap-0.5 ml-0.5 px-1 py-0.5 bg-brand-blue/20 rounded text-[6px] font-black text-brand-blue uppercase tracking-widest">
                            <Lock className="w-1.5 h-1.5" />
                            BIZ
                          </div>
                        )}
                      </button>
                      <button onClick={handleGenerate} className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-brand-blue transition-all glow-blue" title="Regenerate">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-2.5 bg-black/60 backdrop-blur-md rounded-xl hover:bg-brand-cyan transition-all" title="Share">
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Logo Cloud Section */}
        <section className="relative py-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/30 mb-8">
                Powered by Industry Leaders
              </p>
              <LogoCloud logos={logos} className="w-full opacity-50 hover:opacity-100 transition-opacity duration-500" />
            </div>
          </div>
        </section>

        {/* Styles Section */}
        <section id="styles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">Explore Styles</h2>
            <p className="text-white/60">Choose from a wide variety of artistic styles to bring your vision to life.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {STYLES.map((style) => (
              <motion.div 
                key={style.id}
                whileHover={{ y: -10 }}
                className="group cursor-pointer"
                onClick={() => {
                  setSelectedStyle(style);
                  scrollToGenerator();
                }}
              >
                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative mb-4">
                  <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                    <button className="w-full py-2 bg-white/20 backdrop-blur-md rounded-lg text-xs font-bold uppercase tracking-widest">
                      Select Style
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold group-hover:text-brand-purple transition-colors">{style.name}</h3>
                <p className="text-xs text-white/40 line-clamp-1">{style.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Tech Ecosystem Section */}
        <section id="pricing" className="py-20 bg-white/[0.02] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Our Tech Ecosystem</h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto mb-12">
              Rocket AI is built on a foundation of world-class technologies, ensuring speed, reliability, and cutting-edge performance for your creative workflows.
            </p>
            
            <Pricing
              title="Pricing"
              subtitle="Start for free. Upgrade to get the capacity that exactly matches your team's needs."
              className="bg-transparent py-0"
              onSelectTier={(tierName) => {
                const planMap: Record<string, 'free' | 'pro' | 'business'> = {
                  'Free': 'free',
                  'Pro': 'pro',
                  'Business': 'business'
                };
                const newPlan = planMap[tierName] || 'free';
                setUserPlan(newPlan);
                
                if (newPlan !== 'free') {
                  setShowPaymentSuccess(tierName);
                  setCooldownEndTime(null);
                  localStorage.removeItem('cooldownEndTime');
                } else {
                  setError(`Plan updated to ${tierName}!`);
                }
              }}
              tiers={[
                {
                  name: "Free",
                  description: "Discover what Rocket AI can do for you",
                  price: 0,
                  billingPeriod: "per month",
                  buttonText: "Get Started",
                  features: [
                    { text: "2 images / 24h generator" },
                  ],
                  featuresTitle: "Free for everyone",
                },
                {
                  name: "Pro",
                  description: "Perfect for hobbyists and creators.",
                  price: 99,
                  billingPeriod: "per month",
                  buttonText: "Get Started",
                  isPrimary: true,
                  featuresTitle: "Unlock more power:",
                  features: [
                    { text: "50 Credits" },
                    { text: "Cinematic Mode (Unlocked)", logoType: "pro" },
                    { text: "HD Quality (Unlocked)", logoType: "pro" },
                  ],
                },
                {
                  name: "Business",
                  description: "For professionals and power users.",
                  price: 199,
                  billingPeriod: "per month",
                  buttonText: "Get Started",
                  featuresTitle: "Ultimate features:",
                  features: [
                    { text: "100 Credits" },
                    { text: "Ultra Quality (Unlocked)", logoType: "business" },
                    { text: "Camera Angle Mod (Unlocked)", logoType: "business" },
                    { text: "Chat Bot (Unlocked)", logoType: "business" },
                    { text: "Image Editing (Unlocked)", logoType: "business" },
                  ],
                },
              ]}
              footerTitle="Student discount"
              footerDescription="Verify student status and get access to up to 50% off Rocket AI Pro."
              footerButtonText="Learn more"
            />
          </div>
        </section>

        {/* Logo Marquee Section */}
        <section className="py-12 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-white/30 font-bold">Compatible with top AI ecosystems</p>
          </div>
          <div className="relative flex overflow-x-hidden">
            {/* Gradient Fades */}
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#050505] to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#050505] to-transparent z-10" />
            
            <motion.div 
              className="flex whitespace-nowrap gap-12 items-center"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ 
                duration: 25, 
                repeat: Infinity, 
                ease: "linear" 
              }}
            >
              {[
                { name: "Rocket AI", color: "text-brand-purple", isMain: true, domain: "" },
                { name: "Midjourney", color: "text-blue-400", domain: "midjourney.com" },
                { name: "DALL·E 3", color: "text-emerald-400", domain: "openai.com" },
                { name: "Stable Diffusion", color: "text-purple-400", domain: "stability.ai" },
                { name: "Adobe Firefly", color: "text-red-400", domain: "adobe.com" },
                { name: "Leonardo.ai", color: "text-amber-400", domain: "leonardo.ai" },
                { name: "Canva AI", color: "text-cyan-400", domain: "canva.com" },
                { name: "Runway", color: "text-indigo-400", domain: "runwayml.com" },
                { name: "Pika Labs", color: "text-rose-400", domain: "pika.art" },
                { name: "Clipdrop", color: "text-sky-400", domain: "clipdrop.co" },
                { name: "Jasper Art", color: "text-orange-400", domain: "jasper.ai" },
                { name: "NightCafe", color: "text-violet-400", domain: "nightcafe.studio" },
                { name: "DeepAI", color: "text-pink-400", domain: "deepai.org" },
                // Duplicate for infinite scroll
                { name: "Rocket AI", color: "text-brand-purple", isMain: true, domain: "" },
                { name: "Midjourney", color: "text-blue-400", domain: "midjourney.com" },
                { name: "DALL·E 3", color: "text-emerald-400", domain: "openai.com" },
                { name: "Stable Diffusion", color: "text-purple-400", domain: "stability.ai" },
                { name: "Adobe Firefly", color: "text-red-400", domain: "adobe.com" },
                { name: "Leonardo.ai", color: "text-amber-400", domain: "leonardo.ai" },
                { name: "Canva AI", color: "text-cyan-400", domain: "canva.com" },
                { name: "Runway", color: "text-indigo-400", domain: "runwayml.com" },
                { name: "Pika Labs", color: "text-rose-400", domain: "pika.art" },
                { name: "Clipdrop", color: "text-sky-400", domain: "clipdrop.co" },
                { name: "Jasper Art", color: "text-orange-400", domain: "jasper.ai" },
                { name: "NightCafe", color: "text-violet-400", domain: "nightcafe.studio" },
                { name: "DeepAI", color: "text-pink-400", domain: "deepai.org" }
              ].map((brand, index) => (
                <div key={index} className="flex items-center gap-4 group cursor-default">
                  <div className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-white/20 transition-all group-hover:scale-110 overflow-hidden p-2`}>
                    {brand.isMain ? (
                      <Logo className={`w-full h-full ${brand.color}`} />
                    ) : (
                      <img 
                        src={`https://www.google.com/s2/favicons?sz=64&domain=${brand.domain}`} 
                        alt={brand.name}
                        className="w-full h-full object-contain filter grayscale group-hover:grayscale-0 transition-all"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                  <span className={`text-2xl font-display font-black ${brand.isMain ? 'text-white' : 'text-white/20'} group-hover:text-white transition-all tracking-tighter uppercase italic`}>
                    {brand.name}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Tech Stack Cloud */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-y border-white/5 overflow-hidden">
          <div className="flex flex-col items-center justify-center text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">Our Tech Ecosystem</h2>
            <p className="text-white/40 max-w-2xl">
              Rocket AI is built on a foundation of world-class technologies, ensuring speed, 
              reliability, and cutting-edge performance for your creative workflows.
            </p>
          </div>
          <div className="relative flex w-full min-h-[400px] md:min-h-[600px] items-center justify-center px-4 md:px-20 pb-20 pt-8">
            <IconCloud iconSlugs={[
              "typescript", "javascript", "dart", "java", "react", "flutter", "android", 
              "html5", "css3", "nodedotjs", "express", "nextdotjs", "prisma", "amazonaws", 
              "postgresql", "firebase", "nginx", "vercel", "testinglibrary", "jest", 
              "cypress", "docker", "git", "jira", "github", "gitlab", "visualstudiocode", 
              "androidstudio", "sonarqube", "figma"
            ]} />
          </div>
        </section>

        {/* Editing Modal */}
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-[#0a0a0a] glass rounded-[32px] border border-white/10 flex flex-col md:flex-row no-scrollbar"
              >
                {/* Left: Image Preview */}
                <div className="flex-1 bg-black/40 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-white/10 sticky top-0 z-10 backdrop-blur-md">
                  <div className="relative group w-full aspect-square max-h-[40vh] md:max-h-none">
                    <img 
                      src={editingImage || ''} 
                      alt="Editing" 
                      className="w-full h-full object-contain rounded-xl shadow-2xl"
                    />
                    {isProcessingEdit && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl">
                        <div className="w-12 h-12 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-white font-bold animate-pulse">Processing Edits...</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Edit Controls */}
                <div className="w-full md:w-[350px] p-8 flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Edit Image</h3>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white/60 mb-2">What would you like to change?</label>
                      <textarea 
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="e.g. Change the background to a snowy mountain, make the character wear a red hat..."
                        className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-brand-purple/50 transition-all resize-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[
                        "Change background",
                        "Add details",
                        "Change colors",
                        "Make it cinematic",
                        "Add lighting",
                        "Remove objects"
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => setEditPrompt(suggestion)}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-medium transition-all"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>

                    <div className="p-4 bg-brand-purple/5 rounded-xl border border-brand-purple/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-brand-purple" />
                        <span className="text-xs font-bold text-brand-purple uppercase tracking-wider">Pro Tip</span>
                      </div>
                      <p className="text-[11px] text-white/40 leading-relaxed">
                        Be specific about the changes you want. Describe colors, objects, or lighting adjustments for the best results.
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-3">
                    <button 
                      onClick={() => handleEditImage()}
                      disabled={isProcessingEdit || !editPrompt.trim()}
                      className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                        isProcessingEdit || !editPrompt.trim()
                          ? 'bg-white/5 text-white/20 cursor-not-allowed'
                          : 'bg-gradient-to-r from-brand-purple to-brand-blue glow-purple hover:scale-[1.02]'
                      }`}
                    >
                      {isProcessingEdit ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Zap className="w-5 h-5 fill-current" />
                      )}
                      Apply Changes
                    </button>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Style Selection Modal */}
        <AnimatePresence>
          {isStyleModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            >
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsStyleModalOpen(false)} />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-4xl max-h-[80vh] bg-[#0a0a0a] glass rounded-[32px] border-white/10 overflow-hidden flex flex-col"
              >
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h3 className="text-2xl font-display font-bold">Choose Your Style</h3>
                  <button onClick={() => setIsStyleModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 no-scrollbar">
                  {STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setSelectedStyle(style);
                        setIsStyleModalOpen(false);
                      }}
                      className={`group relative aspect-[4/5] rounded-2xl overflow-hidden border-2 transition-all ${
                        selectedStyle?.id === style.id 
                          ? 'border-brand-purple shadow-[0_0_20px_rgba(168,85,247,0.4)]' 
                          : 'border-transparent hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                      }`}
                    >
                      <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-4">
                        <h4 className="font-display font-black text-sm uppercase tracking-[0.15em] mb-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{style.name}</h4>
                        <p className="text-[10px] text-white/60 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity">{style.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Modal */}
        <AnimatePresence>
          {isHistoryModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            >
              <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setIsHistoryModalOpen(false)} />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-6xl max-h-[85vh] bg-[#0a0a0a] glass rounded-[32px] border border-white/10 overflow-hidden flex flex-col"
              >
                <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <div>
                    <h3 className="text-3xl font-display font-bold text-gradient">Generation History</h3>
                    <p className="text-white/40 text-sm mt-1">Your creative journey, preserved in high definition.</p>
                  </div>
                  <div className="flex items-center gap-4">
                    {history.length > 0 && (
                      <button 
                        onClick={downloadAllImages}
                        className="hidden sm:flex items-center gap-2 px-6 py-3 bg-brand-purple/10 hover:bg-brand-purple/20 border border-brand-purple/20 rounded-full text-sm font-bold text-brand-purple transition-all"
                      >
                        <Download className="w-4 h-4" />
                        Download All
                      </button>
                    )}
                    <button onClick={() => setIsHistoryModalOpen(false)} className="p-3 hover:bg-white/10 rounded-full transition-all">
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
                  {history.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20">
                      <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                        <History className="w-10 h-10 text-white/20" />
                      </div>
                      <h4 className="text-xl font-bold mb-2">No history yet</h4>
                      <p className="text-white/40 max-w-xs">Start generating magic to see your creations here.</p>
                      <button 
                        onClick={() => { setIsHistoryModalOpen(false); scrollToGenerator(); }}
                        className="mt-8 px-8 py-3 bg-brand-purple rounded-full font-bold glow-purple"
                      >
                        Create Now
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {history.map((img) => (
                        <motion.div 
                          key={img.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-white/5"
                        >
                          <img 
                            src={img.url} 
                            alt={img.prompt} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all flex flex-col justify-end p-5">
                            <div className="mb-4">
                              <span className="text-[10px] font-bold text-brand-purple uppercase tracking-wider mb-1 block">Prompt</span>
                              <p className="text-[11px] text-white/80 line-clamp-3 italic leading-relaxed">"{img.prompt}"</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => {
                                  setCurrentImage(img.url);
                                  setIsHistoryModalOpen(false);
                                  scrollToGenerator();
                                }}
                                className="flex-1 py-2.5 bg-white/10 hover:bg-brand-purple rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all"
                              >
                                View
                              </button>
                              <button 
                                onClick={() => {
                                  setEditingImage(img.url);
                                  setIsEditing(true);
                                  setIsHistoryModalOpen(false);
                                }}
                                className="flex-1 py-2.5 bg-white/10 hover:bg-brand-purple rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1"
                              >
                                <Wand2 className="w-3 h-3" />
                                Edit
                              </button>
                              <button 
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = img.url;
                                  link.download = `rocket-ai-${img.id}.png`;
                                  link.click();
                                }}
                                className="p-2.5 bg-white/10 hover:bg-brand-purple rounded-xl transition-all"
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isReviewModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto bg-black/60 backdrop-blur-sm"
            >
              <div className="fixed inset-0" onClick={() => setIsReviewModalOpen(false)} />
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="relative w-full max-w-md glass rounded-[32px] border-white/10 p-8 my-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Logo className="w-8 h-8" />
                  <h3 className="text-2xl font-display font-bold">Share Your Experience</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-white/60 mb-2">Your Name</label>
                    <input 
                      type="text"
                      value={newReview.name}
                      onChange={(e) => setNewReview({...newReview, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/60 mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          key={star} 
                          onClick={() => setNewReview({...newReview, rating: star})}
                          className="p-1"
                        >
                          <Star className={`w-8 h-8 ${star <= newReview.rating ? 'text-yellow-500 fill-current' : 'text-white/10'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/60 mb-2">Your Review</label>
                    <textarea 
                      value={newReview.comment}
                      onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                      className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple/50 resize-none"
                      placeholder="What do you think about Rocket AI?"
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsReviewModalOpen(false)}
                      className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleSubmitReview}
                      className="flex-[2] py-4 bg-gradient-to-r from-brand-purple to-brand-blue rounded-2xl font-bold glow-purple"
                    >
                      Submit Review
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reviews Section (Moved to Bottom) */}
        <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 overflow-hidden border-t border-white/5">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm font-bold mb-6">
              <Star className="w-4 h-4 fill-current" />
              <span>4.5/5 Average Rating</span>
            </div>
            <h2 className="text-4xl font-display font-bold mb-4">Loved by Creators</h2>
            <p className="text-white/60">Join 10,000+ artists who trust Rocket AI for their creative vision.</p>
          </div>

          {/* Marquee Reviews */}
          <div className="relative flex overflow-hidden py-8 select-none">
            <div className="flex animate-marquee-left whitespace-nowrap gap-4 w-max">
              {[...reviews, ...reviews].map((review, i) => (
                <div key={`${review.id}-${i}`} className="w-52 glass p-4 rounded-xl border-white/5 flex-shrink-0 whitespace-normal hover:border-brand-purple/30 transition-colors group cursor-default">
                  <div className="flex items-center gap-2 mb-2">
                    <img src={review.avatar} alt={review.name} className="w-6 h-6 rounded-full border border-white/10 group-hover:scale-110 transition-transform" />
                    <div>
                      <h4 className="font-bold text-[10px] text-white group-hover:text-brand-purple transition-colors">{review.name}</h4>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className={`w-2 h-2 ${j < Math.floor(review.rating) ? 'text-yellow-500 fill-current' : 'text-white/10'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-white/60 italic leading-relaxed line-clamp-3">"{review.comment}"</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 text-center">
            <button 
              onClick={() => setIsReviewModalOpen(true)}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-lg font-semibold transition-all flex items-center gap-2 mx-auto"
            >
              <MessageSquare className="w-5 h-5" />
              Write a Review
            </button>
          </div>
        </section>
          </>
        ) : (
          <section className="max-w-5xl mx-auto px-4 h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center gap-4 py-4 border-b border-white/5 mb-2">
              <button 
                onClick={() => setView('home')}
                className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/60 hover:text-white"
                title="Back to Home"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h2 className="text-xl font-bold text-white/90">Rocket AI Chat</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">Rocket AI Chat</h3>
                  <p className="max-w-xs text-sm">Ask me anything! I can help you with prompts, creative ideas, or just chat.</p>
                </div>
              ) : (
                chatMessages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] p-4 rounded-2xl ${
                      msg.role === 'user' 
                        ? 'bg-brand-purple text-white rounded-tr-none' 
                        : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-none'
                    }`}>
                      {msg.image && (
                        <img src={msg.image} alt="Attached" className="max-w-full h-auto rounded-lg mb-2 border border-white/10" referrerPolicy="no-referrer" />
                      )}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </motion.div>
                ))
              )}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1">
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>
            <div className="p-4">
              <ChatGPTPromptInput 
                onSend={handleChatSend}
                placeholder="Type your message here..."
              />
            </div>
          </section>
        )}
      </main>

        {/* Payment Success Modal */}
        <AnimatePresence>
          {showPaymentSuccess && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-[32px] p-8 text-center relative overflow-hidden"
              >
                {/* Background Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-purple/20 blur-[100px] -z-10" />
                
                <div className="w-20 h-20 bg-brand-purple/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-brand-purple/30">
                  <CheckCircle2 className="w-10 h-10 text-brand-purple" />
                </div>
                
                <h2 className="text-3xl font-display font-bold text-white mb-2">Payment Successful!</h2>
                <p className="text-white/60 mb-8">
                  Welcome to the <span className="text-brand-purple font-bold">{showPaymentSuccess}</span> plan. 
                  All your premium features have been unlocked.
                </p>
                
                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      setShowPaymentSuccess(null);
                      scrollToGenerator();
                    }}
                    className="w-full py-4 bg-brand-purple rounded-2xl font-bold text-white hover:bg-brand-purple/80 transition-all shadow-lg shadow-brand-purple/20"
                  >
                    Start Creating
                  </button>
                  <button 
                    onClick={() => setShowPaymentSuccess(null)}
                    className="w-full py-4 bg-white/5 rounded-2xl font-bold text-white/60 hover:bg-white/10 transition-all"
                  >
                    Dismiss
                  </button>
                </div>
                
                <p className="mt-6 text-[10px] text-white/20 uppercase tracking-[0.2em] font-black">
                  Rocket AI Premium • Active
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Footer */}
      <AnimatedFooter
        leftLinks={[
          { href: "#features", label: "Features" },
          { href: "#styles", label: "Styles" },
          { href: "/terms", label: "Terms & policies" },
          { href: "/privacy", label: "Privacy policy" },
        ]}
        rightLinks={[
          { href: "#", label: "Careers" },
          { href: "#", label: "About" },
          { href: "#", label: "Help Center" },
          { href: "https://twitter.com", label: "Twitter" },
          { href: "https://instagram.com", label: "Instagram" },
          { href: "https://github.com", label: "GitHub" },
        ]}
        copyrightText="Rocket AI 2026. All Rights Reserved"
        barCount={23}
      />
    </div>
  );
}
