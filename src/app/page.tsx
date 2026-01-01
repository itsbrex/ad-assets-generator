"use client";

import React, { useState, useEffect } from "react";
import OpenAI from "openai";
import { fal } from "@fal-ai/client";
import { ApiKeyStatus, ApiKeyDialog } from "@/components/api-key-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CheckIcon,
  InfoIcon,
  DownloadIcon,
  ImageIcon,
  XMarkIcon,
  SparklesIcon,
  VideoCameraIcon,
  PlusIcon,
  ClockIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { useUserFalKey, getUserFalKey } from "@/lib/use-user-fal-key";
import { cn } from "@/lib/utils";

// Fal AI Logo Component
function FalLogo({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={cn(className)}
      style={style}
      width="32"
      height="32"
      viewBox="0 0 170 171"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M109.571 0.690002C112.515 0.690002 114.874 3.08348 115.155 6.01352C117.665 32.149 138.466 52.948 164.603 55.458C167.534 55.7394 169.927 58.0985 169.927 61.042V110.255C169.927 113.198 167.534 115.557 164.603 115.839C138.466 118.349 117.665 139.148 115.155 165.283C114.874 168.213 112.515 170.607 109.571 170.607H60.3553C57.4116 170.607 55.0524 168.213 54.7709 165.283C52.2608 139.148 31.4601 118.349 5.32289 115.839C2.39266 115.557 -0.000976562 113.198 -0.000976562 110.255V61.042C-0.000976562 58.0985 2.39267 55.7394 5.3229 55.458C31.4601 52.948 52.2608 32.149 54.7709 6.01351C55.0524 3.08348 57.4116 0.690002 60.3553 0.690002H109.571ZM34.1182 85.5045C34.1182 113.776 57.0124 136.694 85.2539 136.694C113.495 136.694 136.39 113.776 136.39 85.5045C136.39 57.2332 113.495 34.3147 85.2539 34.3147C57.0124 34.3147 34.1182 57.2332 34.1182 85.5045Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Fal AI Logo Spinner Component
function FalSpinner({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={cn("animate-spin", className)}
      style={style}
      width="48"
      height="48"
      viewBox="0 0 170 171"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M109.571 0.690002C112.515 0.690002 114.874 3.08348 115.155 6.01352C117.665 32.149 138.466 52.948 164.603 55.458C167.534 55.7394 169.927 58.0985 169.927 61.042V110.255C169.927 113.198 167.534 115.557 164.603 115.839C138.466 118.349 117.665 139.148 115.155 165.283C114.874 168.213 112.515 170.607 109.571 170.607H60.3553C57.4116 170.607 55.0524 168.213 54.7709 165.283C52.2608 139.148 31.4601 118.349 5.32289 115.839C2.39266 115.557 -0.000976562 113.198 -0.000976562 110.255V61.042C-0.000976562 58.0985 2.39267 55.7394 5.3229 55.458C31.4601 52.948 52.2608 32.149 54.7709 6.01351C55.0524 3.08348 57.4116 0.690002 60.3553 0.690002H109.571ZM34.1182 85.5045C34.1182 113.776 57.0124 136.694 85.2539 136.694C113.495 136.694 136.39 113.776 136.39 85.5045C136.39 57.2332 113.495 34.3147 85.2539 34.3147C57.0124 34.3147 34.1182 57.2332 34.1182 85.5045Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Asset type
type Asset = {
  id: string;
  type: 'image' | 'video';
  aspectRatio: '9:16' | '3:4' | '1:1' | '16:9';
  status: 'generating' | 'completed' | 'failed';
  description: string;
  url: string;
};

// History item type
type HistoryItem = {
  id: string;
  type: 'image' | 'video';
  aspectRatio: '9:16' | '3:4' | '1:1' | '16:9';
  description: string;
  url: string;
  timestamp: number;
  brandName?: string;
};

// Convert Base64 Data URI to Blob
function base64ToBlob(base64: string): Blob {
  const arr = base64.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

// Convert File to Base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Tool Definitions (OpenAI Format)
const analyzePersonTool = {
  type: "function" as const,
  function: {
    name: "analyze_person",
    description: "Analyzes the image to extract information about the person and setting to inform wedding dress generation.",
    parameters: {
      type: "object",
      properties: {
        bodyType: {
          type: "string",
          description: "General body type description (e.g., slim, athletic, curvy, petite, tall).",
        },
        skinTone: {
          type: "string",
          description: "Skin tone description (e.g., fair, light, medium, olive, tan, dark, deep).",
        },
        hairColor: {
          type: "string",
          description: "Hair color (e.g., blonde, brunette, black, red, auburn).",
        },
        hairStyle: {
          type: "string",
          description: "Hair style description (e.g., long flowing, updo, short, wavy, straight, braided).",
        },
        setting: {
          type: "string",
          description: "The background/setting of the photo (e.g., indoor studio, outdoor garden, beach, urban).",
        },
        mood: {
          type: "string",
          description: "The overall mood/style that would suit this person (e.g., elegant, romantic, modern, classic, bohemian, glamorous).",
        },
      },
      required: ["bodyType", "skinTone", "hairColor", "mood"],
    },
  },
};

const generateDressSpecsTool = {
  type: "function" as const,
  function: {
    name: "generate_dress_specs",
    description: "Generates creative prompts for different wedding dress looks and styles.",
    parameters: {
      type: "object",
      properties: {
        socialPrompts: {
          type: "array",
          items: { type: "string" },
          description: "3 creative prompts for 9:16 full-length wedding dress shots. Elegant bridal photography style.",
        },
        portrait34Prompts: {
          type: "array",
          items: { type: "string" },
          description: "3 creative prompts for 3:4 bridal portrait images. Classic wedding photography style.",
        },
        videoPrompts: {
          type: "array",
          items: { type: "string" },
          description: "3 cinematic prompts for 16:9 videos showing dress movement and flow.",
        },
        squarePrompts: {
          type: "array",
          items: { type: "string" },
          description: "3 distinct prompts for 1:1 wedding dress images. Elegant bridal photography.",
        },
        landscapePrompts: {
          type: "array",
          items: { type: "string" },
          description: "3 cinematic prompts for 16:9 wide bridal shots. Editorial wedding photography style.",
        },
      },
      required: ["socialPrompts", "portrait34Prompts", "videoPrompts", "squarePrompts", "landscapePrompts"],
    },
  },
};

const generateDressDescriptionTool = {
  type: "function" as const,
  function: {
    name: "generate_dress_description",
    description: "Generates detailed wedding dress descriptions including style name, silhouette details, and styling suggestions.",
    parameters: {
      type: "object",
      properties: {
        styleName: {
          type: "string",
          description: "A romantic name for this dress style (e.g., 'The Ethereal Dream', 'Garden Romance').",
        },
        silhouette: {
          type: "string",
          description: "The dress silhouette type (e.g., A-line, ball gown, mermaid, sheath, trumpet, empire waist).",
        },
        description: {
          type: "string",
          description: "A romantic, detailed description of the wedding dress (2-3 sentences).",
        },
        neckline: {
          type: "string",
          description: "The neckline style (e.g., sweetheart, V-neck, off-shoulder, halter, illusion, bateau).",
        },
        fabric: {
          type: "string",
          description: "Primary fabric and texture (e.g., silk satin, tulle, lace, chiffon, organza, crepe).",
        },
        details: {
          type: "array",
          items: { type: "string" },
          description: "Special details and embellishments (e.g., beading, embroidery, train, buttons, bow).",
        },
        perfectFor: {
          type: "string",
          description: "Ideal wedding venue/style (e.g., beach wedding, garden ceremony, church wedding, ballroom reception).",
        },
        accessories: {
          type: "string",
          description: "Suggested accessories to pair with the dress (veil, jewelry, shoes, headpiece).",
        },
      },
      required: ["styleName", "silhouette", "description", "perfectFor"],
    },
  },
};

const generateUniquePromptTool = {
  type: "function" as const,
  function: {
    name: "generate_unique_prompt",
    description: "Generates a unique, creative, and original prompt for wedding dress visualization. Each call must produce a completely different and innovative bridal look.",
    parameters: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "A unique, creative prompt for generating a wedding dress look. Must describe a specific dress style, silhouette, and details. Should be elegant, romantic, and visually stunning.",
        },
      },
      required: ["prompt"],
    },
  },
};

export default function WeddingDressGeneratorPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<'idle' | 'analyzing' | 'generating' | 'completed'>('idle');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [userInstruction, setUserInstruction] = useState("");
  // Aspect ratio counts
  const [portraitCount, setPortraitCount] = useState<number>(1); // 9:16
  const [portrait34Count, setPortrait34Count] = useState<number>(1); // 3:4
  const [squareCount, setSquareCount] = useState<number>(1); // 1:1
  const [landscapeCount, setLandscapeCount] = useState<number>(1); // 16:9
  const [videoCount, setVideoCount] = useState<number>(1); // 16:9 videos
  const [personContext, setPersonContext] = useState<{
    bodyType?: string;
    skinTone?: string;
    hairColor?: string;
    hairStyle?: string;
    setting?: string;
    mood?: string;
  } | null>(null);
  const [generatedAssets, setGeneratedAssets] = useState<Asset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { hasUserKey } = useUserFalKey();
  const [uploadedSourceUrls, setUploadedSourceUrls] = useState<string[]>([]);
  const [openaiClient, setOpenaiClient] = useState<OpenAI | null>(null);
  const [showSingleAssetDialog, setShowSingleAssetDialog] = useState(false);
  const [singleAssetType, setSingleAssetType] = useState<'image' | 'video'>('image');
  const [singleAssetAspectRatio, setSingleAssetAspectRatio] = useState<'9:16' | '3:4' | '1:1' | '16:9'>('16:9');
  const [singleAssetInstruction, setSingleAssetInstruction] = useState("");
  const [showDressDescriptionDialog, setShowDressDescriptionDialog] = useState(false);
  const [dressDescription, setDressDescription] = useState<{
    styleName?: string;
    silhouette?: string;
    description?: string;
    neckline?: string;
    fabric?: string;
    details?: string[];
    perfectFor?: string;
    accessories?: string;
  } | null>(null);
  const [dressDescriptionInstruction, setDressDescriptionInstruction] = useState("");
  const [isGeneratingDressDescription, setIsGeneratingDressDescription] = useState(false);
  // Asset variant modal state
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showAssetVariantDialog, setShowAssetVariantDialog] = useState(false);
  const [variantInstruction, setVariantInstruction] = useState("");
  const [variantAspectRatio, setVariantAspectRatio] = useState<'9:16' | '3:4' | '1:1' | '16:9'>('16:9');
  const [variantType, setVariantType] = useState<'image' | 'video'>('image');
  // History state
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from local storage on mount
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('wedding-dress-history');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        setHistory(parsed);
      }
    } catch (err) {
      console.error("Failed to load history from localStorage:", err);
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('wedding-dress-history', JSON.stringify(history));
    } catch (err) {
      console.error("Failed to save history to localStorage:", err);
    }
  }, [history]);

  // Initialize OpenAI client and configure fal
  useEffect(() => {
    const falKey = getUserFalKey();
    if (falKey) {
      // Configure fal client
      if (typeof fal.config === 'function') {
        fal.config({ credentials: falKey });
      }

      // Initialize OpenAI client
      const client = new OpenAI({
        baseURL: "https://fal.run/openrouter/router/openai/v1",
        apiKey: "not-needed",
        dangerouslyAllowBrowser: true,
        defaultHeaders: {
          "Authorization": `Key ${falKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "Fal Creative Agent",
        },
      });
      setOpenaiClient(client);
    }
  }, [hasUserKey]);

  // Helper to upload all source images once
  const uploadSourceImages = async (files: File[]): Promise<string[]> => {
    const falKey = getUserFalKey();
    if (!falKey) {
      throw new Error("FAL API key required for image upload");
    }

    const uploadPromises = files.map(async (file) => {
      try {
        const base64 = await fileToBase64(file);
        const blob = base64ToBlob(base64);
        const url = await fal.storage.upload(blob);
        return url;
      } catch (e) {
        console.error("Failed to upload image to Fal storage:", e);
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    return results.filter((url): url is string => url !== null);
  };

  // Analyze image using Gemini 3 Pro - analyzes person features for wedding dress generation
  const analyzeImage = async (base64Data: string): Promise<any> => {
    if (!openaiClient) {
      throw new Error("OpenAI client not initialized");
    }

    const model = "google/gemini-3-pro-preview";
    const imageUrl = base64Data.startsWith('data:') ? base64Data : `data:image/jpeg;base64,${base64Data}`;

    try {
      const completion = await openaiClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this image of a person. Identify their body type, skin tone, hair color, hair style, the setting/background, and what wedding dress style/mood would suit them best. Call the analyze_person function." },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
        tools: [analyzePersonTool],
        tool_choice: "required",
      });

      const toolCall = completion.choices[0]?.message?.tool_calls?.[0];

      if (toolCall && 'function' in toolCall && toolCall.function.name === 'analyze_person') {
        return JSON.parse(toolCall.function.arguments);
      }

      // Fallback: try to extract from message content if no tool call
      const content = completion.choices[0]?.message?.content;
      if (content) {
        console.warn("No tool call, trying to parse from content");
        try {
          const parsed = JSON.parse(content);
          if (parsed.bodyType || parsed.mood || parsed.skinTone) {
            return parsed;
          }
        } catch {
          // Not JSON, continue to fallback
        }
      }

      console.warn("No tool call returned from analysis, using fallback");
      return { bodyType: "average", skinTone: "medium", hairColor: "brown", mood: "elegant" };

    } catch (e) {
      console.error("Error in analyzeImage:", e);
      throw e;
    }
  };

  // Create specs using Gemini 3 Pro - generates wedding dress style prompts
  const createSpecs = async (context: any, userInstruction?: string, counts?: { portrait: number; portrait34: number; square: number; landscape: number; video: number }): Promise<any> => {
    if (!openaiClient) {
      throw new Error("OpenAI client not initialized");
    }

    const model = "google/gemini-3-pro-preview";
    const pCount = counts?.portrait ?? portraitCount;
    const p34Count = counts?.portrait34 ?? portrait34Count;
    const sCount = counts?.square ?? squareCount;
    const lCount = counts?.landscape ?? landscapeCount;
    const vCount = counts?.video ?? videoCount;

    let prompt = `Based on person analysis: ${JSON.stringify(context)}, create WEDDING DRESS visualization prompts:
    - ${pCount} prompts for 9:16 (full-length bridal shots)
    - ${p34Count} prompts for 3:4 (elegant bridal portraits)
    - ${vCount} prompts for Video 16:9 (dress movement and flow)
    - ${sCount} prompts for 1:1 (classic wedding photos)
    - ${lCount} prompts for 16:9 (wide editorial bridal shots)

    CRITICAL REQUIREMENTS:
    - Each prompt must describe a SPECIFIC wedding dress style (A-line, ball gown, mermaid, sheath, trumpet, etc.)
    - Include neckline details (sweetheart, V-neck, off-shoulder, halter, etc.)
    - Specify fabric and embellishments (lace, tulle, satin, beading, embroidery, train length)
    - The dress should complement the person's features: ${context.bodyType || 'average'} body type, ${context.skinTone || 'medium'} skin tone
    - Style mood: ${context.mood || 'elegant'}
    - KEEP THE SAME PERSON - dress them in the wedding gown
    - High-end bridal photography style, romantic lighting
    - Each prompt should be a DIFFERENT dress style

    For Video Prompts:
    - Show the dress in motion: walking, twirling, train flowing
    - Cinematic bridal videography style
    - Focus on dress movement, fabric flow, and romantic atmosphere

    Call generate_dress_specs.`;

    if (userInstruction) {
      prompt += `\n\nIMPORTANT USER STYLE PREFERENCE: ${userInstruction}\nEnsure all dress prompts align with this preference.`;
    }

    try {
      const completion = await openaiClient.chat.completions.create({
        model: model,
        messages: [{ role: "user", content: prompt }],
        tools: [generateDressSpecsTool],
        tool_choice: "required",
      });

      const toolCall = completion.choices[0]?.message?.tool_calls?.[0];

      if (toolCall && 'function' in toolCall && toolCall.function.name === 'generate_dress_specs') {
        return JSON.parse(toolCall.function.arguments);
      }

      // Fallback: try to extract from message content if no tool call
      const content = completion.choices[0]?.message?.content;
      if (content) {
        console.warn("No tool call for specs, trying to parse from content");
        try {
          const parsed = JSON.parse(content);
          if (parsed.socialPrompts || parsed.videoPrompts) {
            return parsed;
          }
        } catch {
          // Not JSON, continue to fallback
        }
      }

      console.warn("No tool call returned from specs generation, using fallback");
      // Fallback
      return {
        socialPrompts: Array(pCount).fill("Elegant A-line wedding dress with sweetheart neckline, delicate lace bodice, flowing tulle skirt"),
        portrait34Prompts: Array(p34Count).fill("Classic ball gown wedding dress with off-shoulder neckline, beaded bodice, full satin skirt"),
        videoPrompts: Array(vCount).fill("Bride walking in flowing mermaid wedding dress, train trailing behind, romantic garden setting"),
        squarePrompts: Array(sCount).fill("Modern sheath wedding dress with V-neckline, minimalist crepe fabric, elegant simplicity"),
        landscapePrompts: Array(lCount).fill("Editorial bridal shot, trumpet silhouette wedding dress with dramatic cathedral train")
      };
    } catch (e) {
      console.error("Error in createSpecs:", e);
      return {
        socialPrompts: Array(pCount).fill("Elegant A-line wedding dress with sweetheart neckline, flowing tulle skirt"),
        portrait34Prompts: Array(p34Count).fill("Classic ball gown wedding dress with off-shoulder neckline"),
        videoPrompts: Array(vCount).fill("Bride walking in flowing wedding dress, train trailing behind"),
        squarePrompts: Array(sCount).fill("Modern sheath wedding dress with V-neckline"),
        landscapePrompts: Array(lCount).fill("Editorial bridal shot, trumpet silhouette with cathedral train")
      };
    }
  };

  // Generate image asset - wedding dress visualization
  const generateAsset = async (id: string, prompt: string, aspectRatio: Asset['aspectRatio'], sourceImageUrls: string[]) => {
    try {
      setProgressMessage(`Generating ${aspectRatio} wedding dress look...`);

      const result: any = await fal.subscribe("fal-ai/nano-banana-pro/edit", {
        input: {
          prompt: "High-end bridal photography, elegant wedding dress, romantic lighting, same person wearing: " + prompt,
          image_urls: sourceImageUrls,
          aspect_ratio: aspectRatio,
          num_inference_steps: 28,
          guidance_scale: 3.5,
          enable_safety_checker: false,
          output_format: "png"
        } as any,
        logs: true
      });

      const images = result.images || result.data?.images;

      if (images && images.length > 0) {
        const finalUrl = images[0].url;
        setGeneratedAssets(prev => prev.map(asset => {
          if (asset.id === id) {
            const updatedAsset = { ...asset, status: 'completed' as const, url: finalUrl };
            // Save to history
            saveToHistory(updatedAsset);
            return updatedAsset;
          }
          return asset;
        }));
      } else {
        throw new Error(`No image returned from Fal.`);
      }

    } catch (err: any) {
      console.error(err);
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, status: 'failed' } : asset
      ));
    }
  };

  // Generate dress description
  const generateDressDescription = async (customInstruction?: string, contextOverride?: typeof personContext) => {
    const context = contextOverride || personContext;

    if (!context) {
      setError("Please run initial generation first to analyze the photo");
      return;
    }

    if (!openaiClient) {
      setError("OpenAI client not initialized");
      return;
    }

    setIsGeneratingDressDescription(true);

    const model = "google/gemini-3-pro-preview";

    let prompt = `Based on person analysis: ${JSON.stringify(context)}, generate a detailed wedding dress description.

    Create:
    - A romantic style name for the dress (e.g., 'The Ethereal Dream', 'Garden Romance')
    - The dress silhouette (A-line, ball gown, mermaid, sheath, trumpet, empire waist)
    - A romantic, detailed description of the wedding dress (2-3 sentences)
    - The neckline style (sweetheart, V-neck, off-shoulder, halter, illusion, bateau)
    - Primary fabric and texture (silk satin, tulle, lace, chiffon, organza, crepe)
    - Special details and embellishments (beading, embroidery, train, buttons, bow)
    - Perfect venue/wedding style for this dress (beach, garden, church, ballroom)
    - Suggested accessories (veil, jewelry, shoes, headpiece)

    CRITICAL:
    - The dress should complement the person's features
    - Body type: ${context.bodyType || 'average'}
    - Skin tone: ${context.skinTone || 'medium'}
    - Style mood: ${context.mood || 'elegant'}
    - Make it romantic, aspirational, and detailed

    Call generate_dress_description.`;

    if (customInstruction) {
      prompt += `\n\nIMPORTANT USER PREFERENCE: ${customInstruction}\nEnsure the dress description aligns with this preference.`;
    }

    try {
      const completion = await openaiClient.chat.completions.create({
        model: model,
        messages: [{ role: "user", content: prompt }],
        tools: [generateDressDescriptionTool],
        tool_choice: "required",
      });

      const toolCall = completion.choices[0]?.message?.tool_calls?.[0];

      if (toolCall && 'function' in toolCall && toolCall.function.name === 'generate_dress_description') {
        const dressResult = JSON.parse(toolCall.function.arguments);
        setDressDescription(dressResult);
        setShowDressDescriptionDialog(false);
        setDressDescriptionInstruction("");
      } else {
        // Fallback: try to extract from message content if no tool call
        const content = completion.choices[0]?.message?.content;
        if (content) {
          console.warn("No tool call for dress description, trying to parse from content");
          try {
            const parsed = JSON.parse(content);
            if (parsed.styleName || parsed.description) {
              setDressDescription(parsed);
              setShowDressDescriptionDialog(false);
              setDressDescriptionInstruction("");
              return;
            }
          } catch {
            // Not JSON, continue to fallback
          }
        }

        // Generate fallback dress description
        console.warn("Using fallback dress description");
        const fallbackDescription = {
          styleName: "The Timeless Elegance",
          silhouette: "A-line",
          description: `A stunning ${context?.mood || 'elegant'} wedding dress that perfectly complements your features. Crafted with exquisite attention to detail, this gown embodies timeless bridal beauty.`,
          neckline: "Sweetheart",
          fabric: "Tulle and lace",
          details: ["Delicate beading", "Chapel train", "Covered buttons"],
          perfectFor: "Garden ceremony or classic church wedding",
          accessories: "Cathedral veil, pearl earrings, and delicate bracelet",
        };
        setDressDescription(fallbackDescription);
        setShowDressDescriptionDialog(false);
        setDressDescriptionInstruction("");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate dress description";
      setError(message);
      console.error("Dress description generation error:", err);

      // Even on error, provide fallback dress description
      const fallbackDescription = {
        styleName: "The Classic Romance",
        silhouette: "A-line",
        description: "An elegant wedding dress with timeless appeal, designed to make you feel beautiful on your special day.",
        perfectFor: "Traditional wedding ceremony",
      };
      setDressDescription(fallbackDescription);
    } finally {
      setIsGeneratingDressDescription(false);
    }
  };

  // Generate unique prompt using AI - for wedding dress variations
  const generateUniquePrompt = async (type: Asset['type'], aspectRatio: Asset['aspectRatio']): Promise<string> => {
    if (!openaiClient || !personContext) {
      throw new Error("OpenAI client or person context not initialized");
    }

    const model = "google/gemini-3-pro-preview";
    const assetType = type === 'video' ? 'video' : 'image';
    const aspectRatioText = aspectRatio === '9:16' ? 'vertical (9:16)' : aspectRatio === '1:1' ? 'square (1:1)' : 'landscape (16:9)';

    const prompt = `Based on person analysis: ${JSON.stringify(personContext)}, generate a UNIQUE wedding dress visualization prompt.

    Requirements:
    - Aspect ratio: ${aspectRatioText}
    - Asset type: ${assetType}
    - Style mood: ${personContext.mood}
    - Body type: ${personContext.bodyType}
    - Skin tone: ${personContext.skinTone}

    CRITICAL:
    - Generate a COMPLETELY DIFFERENT wedding dress style from any previous prompts
    - Must describe a specific dress silhouette (A-line, ball gown, mermaid, sheath, trumpet)
    - Include neckline, fabric, and embellishment details
    - For images: Elegant bridal photography, romantic lighting, keep the same person
    - For videos: Show the dress in motion - walking, twirling, train flowing, cinematic bridal style
    - Each generation should feature a distinctly different wedding dress design

    Generate a SINGLE, unique wedding dress prompt.
    Call generate_unique_prompt.`;

    try {
      const completion = await openaiClient.chat.completions.create({
        model: model,
        messages: [{ role: "user", content: prompt }],
        tools: [generateUniquePromptTool],
        tool_choice: "required",
      });

      const toolCall = completion.choices[0]?.message?.tool_calls?.[0];

      if (toolCall && 'function' in toolCall && toolCall.function.name === 'generate_unique_prompt') {
        const result = JSON.parse(toolCall.function.arguments);
        return result.prompt;
      }

      // Fallback: try to extract from message content if no tool call
      const content = completion.choices[0]?.message?.content;
      if (content) {
        console.warn("No tool call for unique prompt, trying to parse from content");
        try {
          const parsed = JSON.parse(content);
          if (parsed.prompt) {
            return parsed.prompt;
          }
        } catch {
          // Not JSON, maybe plain text prompt
          if (content.length > 20 && content.length < 500) {
            return content.trim();
          }
        }
      }

      // Fallback to a timestamped unique prompt
      const timestamp = Date.now();
      const dressStyles = ['A-line', 'ball gown', 'mermaid', 'sheath', 'trumpet'];
      const necklines = ['sweetheart', 'V-neck', 'off-shoulder', 'halter', 'illusion'];
      const randomDress = dressStyles[timestamp % dressStyles.length];
      const randomNeckline = necklines[(timestamp + 2) % necklines.length];

      if (type === 'video') {
        return `Bride walking in ${personContext.mood || 'elegant'} ${randomDress} wedding dress with ${randomNeckline} neckline, flowing train, romantic movement, cinematic bridal video ${timestamp}`;
      } else {
        return `${personContext.mood || 'Elegant'} ${randomDress} wedding dress with ${randomNeckline} neckline, delicate lace details, bridal photography ${timestamp}`;
      }
    } catch (err) {
      console.error("Unique prompt generation error:", err);
      // Fallback to a timestamped unique prompt
      const timestamp = Date.now();
      if (type === 'video') {
        return `Bride in flowing ${personContext.mood || 'elegant'} wedding dress, romantic movement, train flowing, cinematic bridal video ${timestamp}`;
      } else {
        return `${personContext.mood || 'Elegant'} wedding dress, sweetheart neckline, lace bodice, tulle skirt, bridal photography ${timestamp}`;
      }
    }
  };

  // Generate single asset variant
  const generateSingleAssetVariant = async (type: Asset['type'], aspectRatio: Asset['aspectRatio'], customInstruction?: string) => {
    if (!personContext) {
      setError("Please run initial generation first to analyze the photo");
      return;
    }

    if (uploadedSourceUrls.length === 0) {
      setError("No source images available");
      return;
    }

    if (!openaiClient) {
      setError("OpenAI client not initialized");
      return;
    }

    const id = `${type}-${aspectRatio}-${Date.now()}`;

    // Add skeleton asset immediately with placeholder description
    const placeholderDescription = customInstruction || `Generating ${type === 'video' ? 'video' : 'image'}...`;
    const newAsset: Asset = {
      id,
      type,
      aspectRatio,
      status: 'generating',
      description: placeholderDescription,
      url: ''
    };

    setGeneratedAssets(prev => [...prev, newAsset]);

    // Generate unique prompt in background and then generate asset
    try {
      let prompt = "";

      if (customInstruction) {
        prompt = customInstruction;
      } else {
        // Generate unique prompt using AI
        try {
          prompt = await generateUniquePrompt(type, aspectRatio);
        } catch (err) {
          console.error("Failed to generate unique prompt:", err);
          // Fallback with timestamp for uniqueness
          const timestamp = Date.now();
          if (type === 'video') {
            prompt = `Bride in ${personContext.mood || 'elegant'} wedding dress, flowing train, romantic movement, cinematic bridal video ${timestamp}`;
          } else {
            prompt = `${personContext.mood || 'Elegant'} wedding dress, sweetheart neckline, lace details, bridal photography ${timestamp}`;
          }
        }
      }

      // Update asset description with actual prompt
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, description: prompt } : asset
      ));

      if (type === 'video') {
        await generateVideoWorkflow(id, prompt, uploadedSourceUrls);
      } else {
        await generateAsset(id, prompt, aspectRatio, uploadedSourceUrls);
      }
    } catch (err) {
      console.error("Single asset generation error:", err);
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, status: 'failed' } : asset
      ));
    }
  };

  // Generate video workflow - for wedding dress movement videos
  const generateVideoWorkflow = async (id: string, prompt: string, sourceImageUrls: string[]) => {
    try {
      setProgressMessage(`Generating video keyframe...`);

      // 1. Generate keyframe with bride in wedding dress
      const imageResult: any = await fal.subscribe("fal-ai/nano-banana-pro/edit", {
        input: {
          prompt: "Elegant bridal photography, wedding dress, romantic lighting, same person wearing: " + prompt,
          image_urls: sourceImageUrls,
          aspect_ratio: "16:9",
          output_format: "png"
        }
      });

      const images = imageResult.images || imageResult.data?.images;
      const imageUrl = images?.[0]?.url;

      if (!imageUrl) throw new Error(`Failed to generate keyframe.`);

      // 2. Generate Video with Kling 2.6
      setProgressMessage(`Generating bridal video with Kling 2.6...`);

      const videoPrompt = `Cinematic bridal video, elegant wedding dress movement, ${prompt}`;

      const result: any = await fal.subscribe("fal-ai/kling-video/v2.6/pro/image-to-video", {
        input: {
          prompt: videoPrompt,
          image_url: imageUrl,
          duration: "10",
          generate_audio: true
        },
        logs: true,
        onQueueUpdate: (update) => {
          if (update.status === "IN_PROGRESS") {
            update.logs.map((log: any) => log.message).forEach(console.log);
          }
        },
      });

      const video = result.video || result.data?.video;
      const videoUrl = video?.url || result.data?.url || result.url;

      if (videoUrl) {
        setGeneratedAssets(prev => prev.map(asset => {
          if (asset.id === id) {
            const updatedAsset = { ...asset, status: 'completed' as const, url: videoUrl };
            // Save to history
            saveToHistory(updatedAsset);
            return updatedAsset;
          }
          return asset;
        }));
      } else {
        console.error('Kling result structure:', JSON.stringify(result, null, 2));
        throw new Error(`No video returned from Kling.`);
      }

    } catch (err: any) {
      console.error(err);
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, status: 'failed' } : asset
      ));
    }
  };

  // Generate variant from existing asset
  const generateVariantFromAsset = async (sourceAsset: Asset, type: 'image' | 'video', aspectRatio: Asset['aspectRatio'], customInstruction?: string) => {
    if (!sourceAsset.url) {
      setError("Source asset has no URL");
      return;
    }

    const id = `${type}-${aspectRatio}-variant-${Date.now()}`;
    const placeholderDescription = customInstruction || `Generating ${type === 'video' ? 'video' : 'image'} variant...`;

    const newAsset: Asset = {
      id,
      type,
      aspectRatio,
      status: 'generating',
      description: placeholderDescription,
      url: ''
    };

    setGeneratedAssets(prev => [...prev, newAsset]);

    try {
      let prompt = "";

      if (customInstruction) {
        prompt = customInstruction;
      } else if (personContext) {
        // Generate unique prompt using AI
        try {
          prompt = await generateUniquePrompt(type, aspectRatio);
        } catch (err) {
          console.error("Failed to generate unique prompt:", err);
          const timestamp = Date.now();
          if (type === 'video') {
            prompt = `Bride in ${personContext.mood || 'elegant'} wedding dress, flowing train, romantic movement, cinematic bridal video ${timestamp}`;
          } else {
            prompt = `${personContext.mood || 'Elegant'} wedding dress, sweetheart neckline, lace details, bridal photography ${timestamp}`;
          }
        }
      } else {
        prompt = `Elegant wedding dress, romantic bridal photography, unique style ${Date.now()}`;
      }

      // Update asset description with actual prompt
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, description: prompt } : asset
      ));

      if (type === 'video') {
        // For video, use source image as keyframe
        try {
          setProgressMessage(`Generating video from selected image...`);

          const videoPrompt = `Cinematic, high-end product video, ${prompt}`;

          const result: any = await fal.subscribe("fal-ai/kling-video/v2.6/pro/image-to-video", {
            input: {
              prompt: videoPrompt,
              image_url: sourceAsset.url,
              duration: "10",
              generate_audio: true
            },
            logs: true,
            onQueueUpdate: (update) => {
              if (update.status === "IN_PROGRESS") {
                update.logs.map((log: any) => log.message).forEach(console.log);
              }
            },
          });

          const video = result.video || result.data?.video;
          const videoUrl = video?.url || result.data?.url || result.url;

          if (videoUrl) {
            setGeneratedAssets(prev => prev.map(asset => {
              if (asset.id === id) {
                const updatedAsset = { ...asset, status: 'completed' as const, url: videoUrl };
                saveToHistory(updatedAsset);
                return updatedAsset;
              }
              return asset;
            }));
          } else {
            throw new Error(`No video returned from Kling.`);
          }
        } catch (err) {
          console.error("Video variant generation error:", err);
          setGeneratedAssets(prev => prev.map(asset =>
            asset.id === id ? { ...asset, status: 'failed' } : asset
          ));
        }
      } else {
        // For image, use source image for img2img style generation
        try {
          setProgressMessage(`Generating wedding dress variant...`);

          const result: any = await fal.subscribe("fal-ai/nano-banana-pro/edit", {
            input: {
              prompt: "High-end bridal photography, elegant wedding dress, romantic lighting, same person wearing: " + prompt,
              image_urls: [sourceAsset.url],
              aspect_ratio: aspectRatio,
              num_inference_steps: 28,
              guidance_scale: 3.5,
              enable_safety_checker: false,
              output_format: "png"
            } as any,
            logs: true
          });

          const images = result.images || result.data?.images;

          if (images && images.length > 0) {
            const finalUrl = images[0].url;
            setGeneratedAssets(prev => prev.map(asset => {
              if (asset.id === id) {
                const updatedAsset = { ...asset, status: 'completed' as const, url: finalUrl };
                saveToHistory(updatedAsset);
                return updatedAsset;
              }
              return asset;
            }));
          } else {
            throw new Error(`No image returned from Fal.`);
          }
        } catch (err) {
          console.error("Image variant generation error:", err);
          setGeneratedAssets(prev => prev.map(asset =>
            asset.id === id ? { ...asset, status: 'failed' } : asset
          ));
        }
      }
    } catch (err) {
      console.error("Variant generation error:", err);
      setGeneratedAssets(prev => prev.map(asset =>
        asset.id === id ? { ...asset, status: 'failed' } : asset
      ));
    }
  };

  // Handle asset click to open variant dialog
  const handleAssetClick = (asset: Asset) => {
    if (asset.status === 'completed' && asset.url && asset.type === 'image') {
      setSelectedAsset(asset);
      setVariantAspectRatio(asset.aspectRatio);
      setVariantType('image');
      setVariantInstruction("");
      setShowAssetVariantDialog(true);
    }
  };

  const handleGenerate = async () => {
    if (!hasUserKey) {
      setError("Please configure your FAL API key to use this feature");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setProgressMessage("Uploading photo...");
    setError(null);
    setCurrentPhase('analyzing');
    setPersonContext(null);
    setGeneratedAssets([]);

    try {
      // Phase 1: Upload images
      setProgressMessage("Uploading your photo to secure storage...");
      setProgress(10);
      const uploadedUrls = await uploadSourceImages(uploadedImages);
      setUploadedSourceUrls(uploadedUrls);

      if (uploadedUrls.length === 0) {
        throw new Error("Failed to upload photo.");
      }

      // Phase 2: Analyze person
      setProgressMessage("Analyzing your features...");
      setProgress(20);
      const primaryImageBase64 = await fileToBase64(uploadedImages[0]);
      const analysisResult = await analyzeImage(primaryImageBase64);

      if (!analysisResult) throw new Error("Failed to analyze photo");

      setPersonContext(analysisResult);
      setProgress(30);

      // Phase 3: Create dress specs
      setProgressMessage("Creating wedding dress styles...");
      setProgress(40);
      const counts = { portrait: portraitCount, portrait34: portrait34Count, square: squareCount, landscape: landscapeCount, video: videoCount };
      const specs = await createSpecs({ mood: analysisResult.mood, bodyType: analysisResult.bodyType, skinTone: analysisResult.skinTone }, userInstruction, counts);

      // Phase 4: Generate wedding dress looks
      setCurrentPhase('generating');
      setProgressMessage("Generating wedding dress looks...");
      setProgress(50);

      const pendingTasks: Array<() => Promise<void>> = [];
      const assets: Asset[] = [];

      // Social (9:16) - portraitCount Assets
      if (portraitCount > 0) {
        specs.socialPrompts.slice(0, portraitCount).forEach((prompt: string, i: number) => {
          const id = `image-9:16-${Date.now()}-${i}`;
          assets.push({ id, type: 'image', aspectRatio: '9:16', status: 'generating', description: prompt, url: '' });
          pendingTasks.push(() => generateAsset(id, prompt, '9:16', uploadedUrls));
        });
      }

      // Portrait (3:4) - portrait34Count Assets
      if (portrait34Count > 0) {
        const portrait34Prompts = specs.portrait34Prompts || Array(portrait34Count).fill("Elegant portrait product shot");
        portrait34Prompts.slice(0, portrait34Count).forEach((prompt: string, i: number) => {
          const id = `image-3:4-${Date.now()}-${i}`;
          assets.push({ id, type: 'image', aspectRatio: '3:4', status: 'generating', description: prompt, url: '' });
          pendingTasks.push(() => generateAsset(id, prompt, '3:4', uploadedUrls));
        });
      }

      // Square (1:1) - squareCount Assets
      if (squareCount > 0) {
        specs.squarePrompts.slice(0, squareCount).forEach((prompt: string, i: number) => {
          const id = `image-1:1-${Date.now()}-${i}`;
          assets.push({ id, type: 'image', aspectRatio: '1:1', status: 'generating', description: prompt, url: '' });
          pendingTasks.push(() => generateAsset(id, prompt, '1:1', uploadedUrls));
        });
      }

      // Landscape (16:9) - landscapeCount Assets
      if (landscapeCount > 0) {
        const landscapePrompts = specs.landscapePrompts || Array(landscapeCount).fill("Cinematic product shot");
        landscapePrompts.slice(0, landscapeCount).forEach((prompt: string, i: number) => {
          const id = `image-16:9-${Date.now()}-${i}`;
          assets.push({ id, type: 'image', aspectRatio: '16:9', status: 'generating', description: prompt, url: '' });
          pendingTasks.push(() => generateAsset(id, prompt, '16:9', uploadedUrls));
        });
      }

      // Video Workflow (16:9) - videoCount Assets (All Kling)
      if (videoCount > 0) {
        const videoPrompts = specs.videoPrompts || Array(videoCount).fill("Cinematic wide shot");
        videoPrompts.slice(0, videoCount).forEach((prompt: string, i: number) => {
          const id = `video-16:9-${Date.now()}-${i}`;
          const description = `[Kling] ${prompt}`;
          assets.push({ id, type: 'video', aspectRatio: '16:9', status: 'generating', description: description, url: '' });
          pendingTasks.push(() => generateVideoWorkflow(id, prompt, uploadedUrls));
        });
      }

      setGeneratedAssets(assets);
      setProgress(60);

      // Execute all tasks in parallel
      await Promise.all(pendingTasks.map(task => task()));

      // Phase 5: Auto-generate dress description
      setIsGeneratingDressDescription(true);
      try {
        await generateDressDescription(userInstruction || undefined, analysisResult);
      } catch (err) {
        console.error("Auto dress description generation error:", err);
        // Don't fail the whole process if description fails
      } finally {
        setIsGeneratingDressDescription(false);
      }

      setCurrentPhase('completed');
      setProgress(100);
      setProgressMessage("All wedding dress looks generated successfully!");

    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate assets";
      setError(message);
      console.error("Generation error:", err);
      setCurrentPhase('idle');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setCurrentPhase('idle');
    setProgress(0);
    setUploadedImages([]);
    setPreviewUrls([]);
    setUserInstruction("");
    setPersonContext(null);
    setGeneratedAssets([]);
    setDressDescription(null);
    setError(null);
    setUploadedSourceUrls([]);
    setPortraitCount(1);
    setPortrait34Count(1);
    setSquareCount(1);
    setLandscapeCount(1);
    setVideoCount(1);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setError("Please select image files");
      return;
    }

    setUploadedImages(prev => [...prev, ...imageFiles]);
    const newUrls = imageFiles.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...newUrls]);
    setError(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
    if (previewUrls[index]) {
      URL.revokeObjectURL(previewUrls[index]);
    }
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const getAspectRatioBadge = (ratio: string) => {
    const colors: Record<string, string> = {
      '9:16': 'bg-purple-500/10 text-purple-400/80 border-purple-500/20',
      '3:4': 'bg-orange-500/10 text-orange-400/80 border-orange-500/20',
      '1:1': 'bg-blue-500/10 text-blue-400/80 border-blue-500/20',
      '16:9': 'bg-green-500/10 text-green-400/80 border-green-500/20',
    };
    return colors[ratio] || 'bg-white/5 text-white/60 border-white/10';
  };

  // Save asset to history
  const saveToHistory = (asset: Asset) => {
    if (asset.status === 'completed' && asset.url) {
      const historyItem: HistoryItem = {
        id: `history-${Date.now()}-${Math.random()}`,
        type: asset.type,
        aspectRatio: asset.aspectRatio,
        description: asset.description,
        url: asset.url,
        timestamp: Date.now(),
        brandName: dressDescription?.styleName,
      };
      setHistory(prev => [historyItem, ...prev].slice(0, 100)); // Keep max 100 items
    }
  };

  // Delete history item
  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  // Clear all history
  const clearHistory = () => {
    setHistory([]);
  };

  // Generate variant from history item
  const generateVariantFromHistory = (historyItem: HistoryItem) => {
    const mockAsset: Asset = {
      id: historyItem.id,
      type: historyItem.type,
      aspectRatio: historyItem.aspectRatio,
      status: 'completed',
      description: historyItem.description,
      url: historyItem.url,
    };
    setSelectedAsset(mockAsset);
    setVariantAspectRatio(historyItem.aspectRatio);
    setVariantType('image');
    setVariantInstruction("");
    setShowAssetVariantDialog(true);
    setShowHistory(false);
  };

  return (
    <TooltipProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-[#050505] dark:bg-[#050505]">
        {/* Header */}
        <header className="border-b border-white/[0.08] bg-[#0a0a0a]/90 backdrop-blur-md flex-shrink-0 z-50">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-center justify-between h-14">
              {/* Left - Logo */}
              <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <FalLogo className="w-8 h-8 transition-transform duration-300 hover:scale-110" style={{ color: '#e7083e' }} />
                <div className="h-6 w-px bg-white/10" />
                <span className="text-sm font-semibold text-white/90 tracking-wide">Wedding Dress Generator</span>
              </a>

              {/* Right - API Settings & Info */}
              <div className="flex items-center gap-3">
                {/* History Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(true)}
                  className="text-white/60 hover:text-white rounded-none border border-white/10 hover:border-white/20"
                >
                  <ClockIcon className="w-4 h-4 mr-2" />
                  History
                  {history.length > 0 && (
                    <Badge size="xs" className="ml-2 bg-white/10 text-white/70 border-none rounded-full">
                      {history.length}
                    </Badge>
                  )}
                </Button>
                <ApiKeyStatus />
                <ApiKeyDialog />
                <Tooltip>
                  <TooltipTrigger>
                    <InfoIcon className="w-4 h-4 text-white/30 hover:text-white/50 transition-colors" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs max-w-[200px]">
                      {hasUserKey
                        ? "Using your API key - unlimited access"
                        : "API key required for this feature"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-10">
            <div className="space-y-10">
            {/* Upload & Generate Section */}
            {currentPhase === 'idle' && (
              <div className="grid grid-cols-2 gap-6 border border-white/[0.08] bg-[#0a0a0a] min-h-[600px]">
                {/* Left Column: Settings */}
                <div className="p-8 border-r border-white/[0.08] flex flex-col">
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold text-white tracking-tight mb-2">
                        Dress Style Settings
                      </h2>
                      <p className="text-white/40 text-sm">
                        Configure wedding dress generation options
                      </p>
                    </div>

                    {/* Aspect Ratio Counts */}
                    <div className="space-y-4">
                      <label className="text-xs font-medium text-white/50 uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon className="w-3.5 h-3.5" style={{ color: '#e7083e' }} />
                        Looks per Aspect Ratio
                      </label>

                      {/* Portrait 9:16 */}
                      <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <Badge size="xs" className="bg-purple-500/10 text-purple-400/80 border-purple-500/20 rounded-none">9:16</Badge>
                          <span className="text-sm text-white/70">Portrait</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setPortraitCount(num)}
                              className={cn(
                                "w-8 h-8 text-xs font-medium transition-all rounded-none",
                                portraitCount === num
                                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                  : "bg-white/[0.03] text-white/50 border border-white/[0.08] hover:bg-white/[0.06]"
                              )}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Portrait 3:4 */}
                      <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <Badge size="xs" className="bg-orange-500/10 text-orange-400/80 border-orange-500/20 rounded-none">3:4</Badge>
                          <span className="text-sm text-white/70">Portrait</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setPortrait34Count(num)}
                              className={cn(
                                "w-8 h-8 text-xs font-medium transition-all rounded-none",
                                portrait34Count === num
                                  ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                                  : "bg-white/[0.03] text-white/50 border border-white/[0.08] hover:bg-white/[0.06]"
                              )}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Square 1:1 */}
                      <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <Badge size="xs" className="bg-blue-500/10 text-blue-400/80 border-blue-500/20 rounded-none">1:1</Badge>
                          <span className="text-sm text-white/70">Square</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setSquareCount(num)}
                              className={cn(
                                "w-8 h-8 text-xs font-medium transition-all rounded-none",
                                squareCount === num
                                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                  : "bg-white/[0.03] text-white/50 border border-white/[0.08] hover:bg-white/[0.06]"
                              )}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Landscape 16:9 */}
                      <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <Badge size="xs" className="bg-green-500/10 text-green-400/80 border-green-500/20 rounded-none">16:9</Badge>
                          <span className="text-sm text-white/70">Landscape</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setLandscapeCount(num)}
                              className={cn(
                                "w-8 h-8 text-xs font-medium transition-all rounded-none",
                                landscapeCount === num
                                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                  : "bg-white/[0.03] text-white/50 border border-white/[0.08] hover:bg-white/[0.06]"
                              )}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Video 16:9 */}
                      <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <Badge size="xs" className="bg-pink-500/10 text-pink-400/80 border-pink-500/20 rounded-none flex items-center gap-1">
                            <VideoCameraIcon className="w-3 h-3" />
                            16:9
                          </Badge>
                          <span className="text-sm text-white/70">Video</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setVideoCount(num)}
                              className={cn(
                                "w-8 h-8 text-xs font-medium transition-all rounded-none",
                                videoCount === num
                                  ? "bg-pink-500/20 text-pink-400 border border-pink-500/30"
                                  : "bg-white/[0.03] text-white/50 border border-white/[0.08] hover:bg-white/[0.06]"
                              )}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-[10px] text-white/30">
                        Total: {portraitCount + portrait34Count + squareCount + landscapeCount} images, {videoCount} videos
                      </p>
                    </div>

                    {/* User Instruction */}
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-white/50 uppercase tracking-wider flex items-center gap-2">
                        <SparklesIcon className="w-3.5 h-3.5" style={{ color: '#e7083e' }} />
                        Style Preferences (Optional)
                      </label>
                      <Input
                        value={userInstruction}
                        onChange={(e) => setUserInstruction(e.target.value)}
                        className="h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/20 hover:bg-white/[0.06] hover:border-white/[0.12] focus:bg-white/[0.06] transition-all duration-200 rounded-none"
                        placeholder="e.g., Bohemian style, lace details, beach wedding"
                      />
                      <p className="text-[10px] text-white/30">
                        Optional: Describe your preferred wedding dress style
                      </p>
                    </div>

                    {/* Generate Button */}
                    <div className="pt-4">
                      <Button
                        size="lg"
                        className={cn(
                          "w-full h-14 text-sm font-semibold uppercase tracking-wider rounded-none",
                          "text-white",
                          "transition-all duration-300 ease-out",
                          "disabled:opacity-40 disabled:cursor-not-allowed"
                        )}
                        style={{ backgroundColor: '#e7083e' }}
                        onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#d00735'}
                        onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#e7083e'}
                        onClick={handleGenerate}
                        disabled={isProcessing || uploadedImages.length === 0 || !hasUserKey || (portraitCount + portrait34Count + squareCount + landscapeCount + videoCount === 0)}
                      >
                        {isProcessing ? (
                          <span className="flex items-center gap-3">
                            <FalSpinner className="w-5 h-5" />
                            Processing...
                          </span>
                        ) : (
                          <span className="flex items-center gap-3">
                            <SparklesIcon className="w-5 h-5" />
                            Generate Wedding Dress Looks
                          </span>
                        )}
                      </Button>
                      {!hasUserKey && (
                        <p className="text-xs text-red-400/80 mt-2 text-center">
                          API key required - Configure in settings
                        </p>
                      )}
                      {hasUserKey && (portraitCount + portrait34Count + squareCount + landscapeCount + videoCount === 0) && (
                        <p className="text-xs text-yellow-400/80 mt-2 text-center">
                          Select at least one asset to generate
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Upload Area */}
                <div className="p-8 flex flex-col">
                  <div className="flex-1 flex flex-col">
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-white tracking-tight mb-2">
                        Upload Your Photo
                      </h2>
                      <p className="text-white/40 text-sm">
                        Drag & drop or click to select a photo of yourself
                      </p>
                    </div>

                    {/* Upload Zone */}
                    <div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      className={cn(
                        "flex-1 relative border-2 border-dashed rounded-none transition-all duration-300 min-h-[400px]",
                        isDragging
                          ? "scale-[1.01]"
                          : "border-white/20 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]",
                        previewUrls.length > 0 && "border-white/10 bg-white/[0.01]"
                      )}
                      style={isDragging ? { borderColor: '#e7083e', backgroundColor: 'rgba(231, 8, 62, 0.1)' } : {}}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileInput}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        id="file-upload"
                      />
                      
                      {previewUrls.length > 0 ? (
                        <div className="h-full flex flex-col p-4 overflow-y-auto">
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            {previewUrls.map((url, index) => (
                              <div key={index} className="relative group">
                                <img
                                  src={url}
                                  alt={`Upload ${index + 1}`}
                                  className="w-full h-40 object-contain rounded border border-white/10 bg-black/20"
                                />
                                <button
                                  onClick={() => removeImage(index)}
                                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                >
                                  <XMarkIcon className="w-3.5 h-3.5 text-white" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => document.getElementById('file-upload')?.click()}
                            className="text-white/40 hover:text-white/60 rounded-none mt-auto"
                          >
                            Add More Images
                          </Button>
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center p-8">
                          <div className="text-center space-y-6">
                            <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center border-2" style={{ backgroundColor: 'rgba(231, 8, 62, 0.1)', borderColor: 'rgba(231, 8, 62, 0.2)' }}>
                              <ImageIcon className="w-10 h-10" style={{ color: '#e7083e' }} />
                            </div>
                            <div className="space-y-2">
                              <p className="text-lg font-semibold text-white">
                                Drop your photo here
                              </p>
                              <p className="text-sm text-white/40">
                                or click to browse
                              </p>
                              <p className="text-xs text-white/30 mt-4">
                                Supports JPG, PNG, WEBP
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Processing/Results View */}
            {(currentPhase === 'analyzing' || currentPhase === 'generating' || currentPhase === 'completed') && (
              <div className="space-y-6">
                {/* Progress Bar */}
                {(currentPhase === 'analyzing' || currentPhase === 'generating') && (
                  <div className="border border-white/[0.08] bg-[#0a0a0a] p-8">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-white">{progressMessage}</p>
                        <p className="text-xs text-white/40 font-mono">{progress}%</p>
                      </div>
                      <div className="h-2 bg-white/[0.08] overflow-hidden rounded-full">
                        <div
                          className="h-full transition-all duration-300 ease-out"
                          style={{ width: `${progress}%`, backgroundColor: '#e7083e' }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Person Analysis */}
                {(personContext || isProcessing) && (
                  <Card className="bg-[#0a0a0a] border-white/[0.06] rounded-none">
                    <CardContent className="p-6">
                      <h3 className="text-sm font-semibold text-white mb-4">Your Features</h3>
                      {personContext ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {personContext.bodyType && (
                            <div>
                              <p className="text-xs text-white/50 mb-2">Body Type</p>
                              <p className="text-sm text-white capitalize">{personContext.bodyType}</p>
                            </div>
                          )}
                          {personContext.skinTone && (
                            <div>
                              <p className="text-xs text-white/50 mb-2">Skin Tone</p>
                              <p className="text-sm text-white capitalize">{personContext.skinTone}</p>
                            </div>
                          )}
                          {personContext.hairColor && (
                            <div>
                              <p className="text-xs text-white/50 mb-2">Hair</p>
                              <p className="text-sm text-white capitalize">{personContext.hairColor}</p>
                            </div>
                          )}
                          {personContext.mood && (
                            <div>
                              <p className="text-xs text-white/50 mb-2">Recommended Style</p>
                              <p className="text-sm text-white capitalize">{personContext.mood}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-white/50 mb-2">Body Type</p>
                            <div className="h-5 w-24 bg-white/[0.1] rounded-none animate-pulse" />
                          </div>
                          <div>
                            <p className="text-xs text-white/50 mb-2">Skin Tone</p>
                            <div className="h-5 w-24 bg-white/[0.1] rounded-none animate-pulse" />
                          </div>
                          <div>
                            <p className="text-xs text-white/50 mb-2">Hair</p>
                            <div className="h-5 w-24 bg-white/[0.1] rounded-none animate-pulse" />
                          </div>
                          <div>
                            <p className="text-xs text-white/50 mb-2">Recommended Style</p>
                            <div className="h-5 w-24 bg-white/[0.1] rounded-none animate-pulse" />
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Dress Details and Assets Layout */}
                {(dressDescription || isGeneratingDressDescription || generatedAssets.length > 0 || isProcessing) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Dress Details Section - Left */}
                    <div>
                      <Card className="bg-[#0a0a0a] border-white/[0.06] rounded-none">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                              <SparklesIcon className="w-5 h-5" style={{ color: '#e7083e' }} />
                              Dress Details
                            </h3>
                            {personContext && dressDescription && !isProcessing && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowDressDescriptionDialog(true)}
                                className="text-white/60 hover:text-white rounded-none border border-white/10 hover:border-white/20"
                                disabled={!hasUserKey}
                              >
                                <PlusIcon className="w-4 h-4 mr-2" />
                                Regenerate
                              </Button>
                            )}
                          </div>

                          {(isGeneratingDressDescription || (isProcessing && !dressDescription)) ? (
                              <div className="space-y-6">
                                {/* Skeleton Loaders */}
                                <div className="space-y-2">
                                  <div className="h-3 w-20 bg-white/[0.1] rounded-none animate-pulse" />
                                  <div className="h-6 w-full bg-white/[0.1] rounded-none animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                  <div className="h-3 w-16 bg-white/[0.1] rounded-none animate-pulse" />
                                  <div className="h-5 w-3/4 bg-white/[0.1] rounded-none animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                  <div className="h-3 w-24 bg-white/[0.1] rounded-none animate-pulse" />
                                  <div className="h-16 w-full bg-white/[0.1] rounded-none animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                  <div className="h-3 w-32 bg-white/[0.1] rounded-none animate-pulse" />
                                  <div className="h-8 w-32 bg-white/[0.1] rounded-none animate-pulse" />
                                </div>
                              </div>
                            ) : dressDescription && (
                              <div className="space-y-6">
                                {/* Style Name */}
                                {dressDescription.styleName && (
                                  <div>
                                    <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Style Name</p>
                                    <p className="text-xl font-bold text-white italic">{dressDescription.styleName}</p>
                                  </div>
                                )}

                                {/* Silhouette */}
                                {dressDescription.silhouette && (
                                  <div>
                                    <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Silhouette</p>
                                    <Badge className="bg-[#e7083e] text-white border-none rounded-none px-4 py-2 text-sm font-semibold">
                                      {dressDescription.silhouette}
                                    </Badge>
                                  </div>
                                )}

                                {/* Description */}
                                {dressDescription.description && (
                                  <div>
                                    <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Description</p>
                                    <p className="text-sm text-white/80 leading-relaxed italic">{dressDescription.description}</p>
                                  </div>
                                )}

                                {/* Neckline & Fabric */}
                                <div className="grid grid-cols-2 gap-4">
                                  {dressDescription.neckline && (
                                    <div>
                                      <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Neckline</p>
                                      <p className="text-sm text-white">{dressDescription.neckline}</p>
                                    </div>
                                  )}
                                  {dressDescription.fabric && (
                                    <div>
                                      <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Fabric</p>
                                      <p className="text-sm text-white">{dressDescription.fabric}</p>
                                    </div>
                                  )}
                                </div>

                                {/* Details */}
                                {dressDescription.details && dressDescription.details.length > 0 && (
                                  <div>
                                    <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Special Details</p>
                                    <div className="flex flex-wrap gap-2">
                                      {dressDescription.details.map((detail, i) => (
                                        <Badge key={i} className="bg-white/[0.05] text-white/70 border-white/[0.1] rounded-none">
                                          {detail}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <Separator className="bg-white/[0.06]" />

                                {/* Perfect For & Accessories */}
                                <div className="space-y-4">
                                  {dressDescription.perfectFor && (
                                    <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-none">
                                      <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Perfect For</p>
                                      <p className="text-sm text-white/80">{dressDescription.perfectFor}</p>
                                    </div>
                                  )}

                                  {dressDescription.accessories && (
                                    <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-none">
                                      <p className="text-xs text-white/50 mb-2 uppercase tracking-wider">Suggested Accessories</p>
                                      <p className="text-sm text-white/80">{dressDescription.accessories}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                    </div>

                    {/* Generated Wedding Dress Looks Grid - Right */}
                    <div>
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-white">Wedding Dress Looks</h3>
                          <div className="flex items-center gap-2">
                            {personContext && !isProcessing && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowSingleAssetDialog(true)}
                                className="text-white/60 hover:text-white rounded-none border border-white/10 hover:border-white/20"
                                disabled={!hasUserKey}
                              >
                                <PlusIcon className="w-4 h-4 mr-2" />
                                Add Asset
                              </Button>
                            )}
                            {currentPhase === 'completed' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={handleReset}
                                  className="text-white/40 hover:text-white/60 rounded-none"
                                >
                                  Generate New
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            {/* Show skeleton placeholders when processing but no assets yet */}
                            {isProcessing && generatedAssets.length === 0 ? (
                              <>
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                  <Card key={`skeleton-${i}`} className="bg-[#0a0a0a] border-white/[0.06] rounded-none overflow-hidden">
                                    <CardContent className="p-0">
                                      <div className="aspect-video bg-black/30 flex items-center justify-center relative">
                                        <div className="w-full h-full bg-white/[0.03] animate-pulse" />
                                        <div className="absolute top-2 left-2 h-5 w-12 bg-white/[0.1] rounded-none animate-pulse" />
                                      </div>
                                      <div className="p-3">
                                        <div className="h-3 w-3/4 bg-white/[0.1] rounded-none animate-pulse" />
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </>
                            ) : (
                              <>
                                {generatedAssets.map((asset) => (
                                  <Card
                                    key={asset.id}
                                    className={cn(
                                      "bg-[#0a0a0a] border-white/[0.06] rounded-none overflow-hidden",
                                      asset.status === 'completed' && asset.type === 'image' && "cursor-pointer hover:border-white/20 transition-colors"
                                    )}
                                    onClick={() => handleAssetClick(asset)}
                                  >
                                    <CardContent className="p-0">
                                      <div className="aspect-video bg-black/30 flex items-center justify-center relative group">
                                        {asset.status === 'generating' ? (
                                          <FalSpinner className="w-8 h-8" style={{ color: '#e7083e' }} />
                                        ) : asset.status === 'completed' && asset.url ? (
                                          asset.type === 'video' ? (
                                            <video src={asset.url} className="w-full h-full object-cover" controls onClick={(e) => e.stopPropagation()} />
                                          ) : (
                                            <>
                                              <img src={asset.url} alt={asset.description} className="w-full h-full object-cover" />
                                              {/* Hover overlay for images */}
                                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <div className="text-center">
                                                  <PlusIcon className="w-8 h-8 text-white mx-auto mb-2" />
                                                  <span className="text-xs text-white/80">Create Variant</span>
                                                </div>
                                              </div>
                                            </>
                                          )
                                        ) : (
                                          <XMarkIcon className="w-8 h-8 text-red-400" />
                                        )}
                                        <Badge
                                          size="xs"
                                          className={cn("absolute top-2 left-2 rounded-none", getAspectRatioBadge(asset.aspectRatio))}
                                        >
                                          {asset.aspectRatio}
                                        </Badge>
                                        {asset.type === 'video' && (
                                          <Badge
                                            size="xs"
                                            className="absolute top-2 right-2 rounded-none bg-purple-500/10 text-purple-400/80 border-purple-500/20"
                                          >
                                            Video
                                          </Badge>
                                        )}
                                      </div>
                                      <div className="p-3">
                                        <p className="text-xs text-white/60 truncate">{asset.description}</p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </>
                            )}
                          </div>
                        </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="border border-red-500/30 bg-red-500/10 px-4 py-3 rounded-none flex items-center gap-3">
                <XMarkIcon className="w-5 h-5 text-red-400" />
                <span className="text-sm text-red-300">{error}</span>
              </div>
            )}

            {/* Dress Description Generation Dialog */}
            <Dialog open={showDressDescriptionDialog} onOpenChange={setShowDressDescriptionDialog}>
              <DialogContent className="bg-[#0a0a0a] border-white/[0.08] rounded-none max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-2">
                    <SparklesIcon className="w-5 h-5" style={{ color: '#e7083e' }} />
                    Generate Dress Description
                  </DialogTitle>
                  <DialogDescription className="text-white/60">
                    Create a detailed description of a wedding dress style including silhouette, fabric, and accessories
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  {/* Custom Instruction */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <SparklesIcon className="w-3.5 h-3.5" style={{ color: '#e7083e' }} />
                      Style Preference (Optional)
                    </label>
                    <Input
                      value={dressDescriptionInstruction}
                      onChange={(e) => setDressDescriptionInstruction(e.target.value)}
                      className="h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/20 hover:bg-white/[0.06] hover:border-white/[0.12] focus:bg-white/[0.06] transition-all duration-200 rounded-none"
                      placeholder="e.g., Bohemian style, minimalist, princess ball gown"
                    />
                    <p className="text-[10px] text-white/30">
                      Optional: Describe your preferred wedding dress style
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowDressDescriptionDialog(false);
                        setDressDescriptionInstruction("");
                      }}
                      className="flex-1 text-white/60 hover:text-white rounded-none"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={async () => {
                        await generateDressDescription(dressDescriptionInstruction || undefined);
                      }}
                      disabled={!hasUserKey || isProcessing}
                      className="flex-1 rounded-none text-white"
                      style={{ backgroundColor: '#e7083e' }}
                      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#d00735'}
                      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#e7083e'}
                    >
                      Generate Description
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Single Wedding Dress Look Generation Dialog */}
            <Dialog open={showSingleAssetDialog} onOpenChange={setShowSingleAssetDialog}>
              <DialogContent className="bg-[#0a0a0a] border-white/[0.08] rounded-none max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-white">Generate New Wedding Dress Look</DialogTitle>
                  <DialogDescription className="text-white/60">
                    Create a new wedding dress visualization with custom settings
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  {/* Asset Type */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                      Asset Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSingleAssetType('image')}
                        className={cn(
                          "h-12 border transition-all rounded-none text-sm font-medium",
                          singleAssetType === 'image'
                            ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                            : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                        )}
                      >
                        <ImageIcon className="w-4 h-4 inline mr-2" />
                        Image
                      </button>
                      <button
                        onClick={() => setSingleAssetType('video')}
                        className={cn(
                          "h-12 border transition-all rounded-none text-sm font-medium",
                          singleAssetType === 'video'
                            ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                            : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                        )}
                      >
                        <VideoCameraIcon className="w-4 h-4 inline mr-2" />
                        Video
                      </button>
                    </div>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                      Aspect Ratio
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['9:16', '3:4', '1:1', '16:9'] as const).map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => setSingleAssetAspectRatio(ratio)}
                          className={cn(
                            "h-12 border transition-all rounded-none text-xs font-medium",
                            singleAssetAspectRatio === ratio
                              ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                              : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                          )}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Instruction */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <SparklesIcon className="w-3.5 h-3.5" style={{ color: '#e7083e' }} />
                      Custom Instruction
                      <Badge className="bg-white/[0.05] text-white/50 border-white/[0.1] rounded-none text-[9px] px-1.5 py-0">
                        Optional
                      </Badge>
                    </label>
                    <Input
                      value={singleAssetInstruction}
                      onChange={(e) => setSingleAssetInstruction(e.target.value)}
                      className="h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/20 hover:bg-white/[0.06] hover:border-white/[0.12] focus:bg-white/[0.06] transition-all duration-200 rounded-none"
                      placeholder="e.g., Mermaid dress with lace details, ball gown with sweetheart neckline"
                    />
                    <p className="text-[10px] text-white/30">
                      Optional: Describe a specific wedding dress style or leave empty for AI suggestion
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowSingleAssetDialog(false);
                        setSingleAssetInstruction("");
                      }}
                      className="flex-1 text-white/60 hover:text-white rounded-none"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        // Close dialog immediately
                        setShowSingleAssetDialog(false);
                        const instruction = singleAssetInstruction.trim() || undefined;
                        setSingleAssetInstruction("");

                        // Start generation in background (don't await)
                        generateSingleAssetVariant(
                          singleAssetType,
                          singleAssetAspectRatio,
                          instruction
                        );
                      }}
                      disabled={!hasUserKey || isProcessing}
                      className="flex-1 rounded-none text-white"
                      style={{ backgroundColor: '#e7083e' }}
                      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#d00735'}
                      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#e7083e'}
                    >
                      Generate
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Wedding Dress Variant Generation Dialog */}
            <Dialog open={showAssetVariantDialog} onOpenChange={setShowAssetVariantDialog}>
              <DialogContent className="bg-[#0a0a0a] border-white/[0.08] rounded-none max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-2">
                    <SparklesIcon className="w-5 h-5" style={{ color: '#e7083e' }} />
                    Create Dress Variant
                  </DialogTitle>
                  <DialogDescription className="text-white/60">
                    Generate a new wedding dress look based on this image
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  {/* Source Image Preview */}
                  {selectedAsset && (
                    <div className="relative aspect-video bg-black/30 rounded-none overflow-hidden border border-white/[0.08]">
                      <img
                        src={selectedAsset.url}
                        alt="Source"
                        className="w-full h-full object-contain"
                      />
                      <Badge
                        size="xs"
                        className={cn("absolute top-2 left-2 rounded-none", getAspectRatioBadge(selectedAsset.aspectRatio))}
                      >
                        Source: {selectedAsset.aspectRatio}
                      </Badge>
                    </div>
                  )}

                  {/* Asset Type */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                      Output Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setVariantType('image')}
                        className={cn(
                          "h-12 border transition-all rounded-none text-sm font-medium",
                          variantType === 'image'
                            ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                            : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                        )}
                      >
                        <ImageIcon className="w-4 h-4 inline mr-2" />
                        Image
                      </button>
                      <button
                        onClick={() => setVariantType('video')}
                        className={cn(
                          "h-12 border transition-all rounded-none text-sm font-medium",
                          variantType === 'video'
                            ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                            : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                        )}
                      >
                        <VideoCameraIcon className="w-4 h-4 inline mr-2" />
                        Video
                      </button>
                    </div>
                  </div>

                  {/* Aspect Ratio - only for images */}
                  {variantType === 'image' && (
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                        Aspect Ratio
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['9:16', '3:4', '1:1', '16:9'] as const).map((ratio) => (
                          <button
                            key={ratio}
                            onClick={() => setVariantAspectRatio(ratio)}
                            className={cn(
                              "h-12 border transition-all rounded-none text-xs font-medium",
                              variantAspectRatio === ratio
                                ? "bg-neutral-700 dark:bg-white/[0.12] border-neutral-600 dark:border-white/[0.2] text-white dark:text-white"
                                : "bg-white/[0.03] dark:bg-white/[0.03] border-white/[0.08] dark:border-white/[0.08] text-white/60 dark:text-white/60 hover:bg-white/[0.06] dark:hover:bg-white/[0.06]"
                            )}
                          >
                            {ratio}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Custom Instruction */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <SparklesIcon className="w-3.5 h-3.5" style={{ color: '#e7083e' }} />
                      Custom Instruction
                      <Badge className="bg-white/[0.05] text-white/50 border-white/[0.1] rounded-none text-[9px] px-1.5 py-0">
                        Optional
                      </Badge>
                    </label>
                    <Input
                      value={variantInstruction}
                      onChange={(e) => setVariantInstruction(e.target.value)}
                      className="h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/20 hover:bg-white/[0.06] hover:border-white/[0.12] focus:bg-white/[0.06] transition-all duration-200 rounded-none"
                      placeholder="e.g., Different neckline, more lace, add a train..."
                    />
                    <p className="text-[10px] text-white/30">
                      {variantType === 'video'
                        ? "This image will be used as the starting frame for the bridal video"
                        : "Leave empty to generate a new wedding dress style automatically"}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowAssetVariantDialog(false);
                        setSelectedAsset(null);
                        setVariantInstruction("");
                      }}
                      className="flex-1 text-white/60 hover:text-white rounded-none"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        if (selectedAsset) {
                          // Close dialog immediately
                          setShowAssetVariantDialog(false);
                          const instruction = variantInstruction.trim() || undefined;
                          const aspectRatio = variantType === 'video' ? '16:9' : variantAspectRatio;

                          // Start generation in background
                          generateVariantFromAsset(
                            selectedAsset,
                            variantType,
                            aspectRatio,
                            instruction
                          );

                          setSelectedAsset(null);
                          setVariantInstruction("");
                        }
                      }}
                      disabled={!hasUserKey || !selectedAsset}
                      className="flex-1 rounded-none text-white"
                      style={{ backgroundColor: '#e7083e' }}
                      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#d00735'}
                      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.style.backgroundColor = '#e7083e'}
                    >
                      {variantType === 'video' ? 'Generate Video' : 'Generate Image'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* History Dialog */}
            <Dialog open={showHistory} onOpenChange={setShowHistory}>
              <DialogContent className="bg-[#0a0a0a] border-white/[0.08] rounded-none max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <ClockIcon className="w-5 h-5" style={{ color: '#e7083e' }} />
                      Generation History
                    </span>
                    {history.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearHistory}
                        className="text-red-400/70 hover:text-red-400 rounded-none"
                      >
                        <TrashIcon className="w-4 h-4 mr-2" />
                        Clear All
                      </Button>
                    )}
                  </DialogTitle>
                  <DialogDescription className="text-white/60">
                    Click on any image to create a new variant from it
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto mt-4">
                  {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <ClockIcon className="w-12 h-12 text-white/20 mb-4" />
                      <p className="text-white/40 text-sm">No history yet</p>
                      <p className="text-white/30 text-xs mt-1">Generated assets will appear here</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-4">
                      {history.map((item) => (
                        <div
                          key={item.id}
                          className="group relative bg-white/[0.02] border border-white/[0.06] rounded-none overflow-hidden cursor-pointer hover:border-white/20 transition-colors"
                          onClick={() => item.type === 'image' && generateVariantFromHistory(item)}
                        >
                          <div className="aspect-video relative">
                            {item.type === 'video' ? (
                              <video src={item.url} className="w-full h-full object-cover" />
                            ) : (
                              <img src={item.url} alt={item.description} className="w-full h-full object-cover" />
                            )}
                            {/* Hover overlay for images */}
                            {item.type === 'image' && (
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <div className="text-center">
                                  <PlusIcon className="w-8 h-8 text-white mx-auto mb-2" />
                                  <span className="text-xs text-white/80">Create Variant</span>
                                </div>
                              </div>
                            )}
                            <Badge
                              size="xs"
                              className={cn("absolute top-2 left-2 rounded-none", getAspectRatioBadge(item.aspectRatio))}
                            >
                              {item.aspectRatio}
                            </Badge>
                            {item.type === 'video' && (
                              <Badge
                                size="xs"
                                className="absolute top-2 right-2 rounded-none bg-purple-500/10 text-purple-400/80 border-purple-500/20"
                              >
                                Video
                              </Badge>
                            )}
                            {/* Delete button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteHistoryItem(item.id);
                              }}
                              className="absolute bottom-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <TrashIcon className="w-3.5 h-3.5 text-white" />
                            </button>
                          </div>
                          <div className="p-3">
                            <p className="text-xs text-white/60 truncate">{item.description}</p>
                            <p className="text-[10px] text-white/30 mt-1">
                              {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
