# Plan: Transform Ad Assets Generator → Wedding Dress Creative Generator

## Overview
Transform this AI-powered ad assets generator into a wedding dress creative generator. Users will upload an image of a woman, and the system will generate various wedding dress visualizations on that person in different styles and aspect ratios.

## Key Principle
Keep all existing functionality (upload, multi-format generation, variants, history, etc.) but change the **context** from "brand/ad assets" to "wedding dress visualization on a person."

---

## Phase 1: Branding & UI Text Changes

### File: `src/app/page.tsx`

1. **App Title & Description** (Header section ~lines 1320-1360)
   - Change "Ad Assets Generator" → "Wedding Dress Generator"
   - Update any subtitle/description text

2. **Upload Zone Text** (~lines 1440-1500)
   - Change "Drop brand images here" → "Drop your photo here"
   - Update helper text to indicate uploading a photo of a person

3. **Configuration Labels** (~lines 1365-1450)
   - Keep aspect ratio selectors (9:16, 3:4, 1:1, 16:9, video)
   - Change "Custom instruction for all assets" → "Style preferences (optional)"
   - Update placeholder text to suggest wedding dress styles

4. **Generate Button** (~line 1450)
   - Change "Generate Assets" → "Generate Wedding Dress Looks"

5. **Progress Messages** (currentPhase labels)
   - Phase 1: "Uploading" → "Uploading your photo"
   - Phase 2: "Analyzing" → "Analyzing your features"
   - Phase 3: "Generating specs" → "Creating dress styles"
   - Phase 4: "Creating assets" → "Generating wedding dress looks"
   - Phase 5: "Generating copy" → "Creating descriptions"

---

## Phase 2: AI Tool Definitions Changes

### File: `src/app/page.tsx` (lines 136-282)

1. **`analyzeBrandTool` → `analyzePersonTool`**
   - Change from analyzing brand identity to analyzing person features
   - New parameters:
     - `bodyType`: string (slim, athletic, curvy, petite, tall, etc.)
     - `skinTone`: string (fair, light, medium, olive, tan, dark, deep)
     - `hairColor`: string
     - `hairStyle`: string (up, down, wavy, straight, etc.)
     - `setting`: string (indoor, outdoor, studio, beach, garden, etc.)
     - `mood`: string (elegant, romantic, modern, classic, bohemian, etc.)

2. **`generateImageSpecsTool` → `generateDressSpecsTool`**
   - Change prompt generation from ad creative to wedding dress descriptions
   - Each spec should include:
     - `dressStyle`: (A-line, ball gown, mermaid, sheath, trumpet, etc.)
     - `neckline`: (sweetheart, V-neck, off-shoulder, halter, etc.)
     - `sleeves`: (sleeveless, cap, long, 3/4, etc.)
     - `fabric`: (tulle, satin, lace, chiffon, organza, etc.)
     - `details`: (beading, embroidery, train, veil, etc.)
     - `prompt`: Full generation prompt for the AI model

3. **`generateAdCopyTool` → `generateDressDescriptionTool`**
   - Change from ad copy to wedding dress descriptions
   - Output:
     - `styleName`: Name of the dress style
     - `description`: Romantic description of the dress
     - `occasions`: Suitable wedding types (beach, church, garden, etc.)
     - `pairings`: Suggested accessories, shoes, jewelry

4. **`generateUniquePromptTool`**
   - Update to generate unique wedding dress prompts
   - Focus on dress variations rather than ad creative variations

---

## Phase 3: Analysis Function Changes

### File: `src/app/page.tsx`

1. **`analyzeImage()` function (~lines 408-459)**
   - Update system prompt to analyze the person in the photo:
     - Body characteristics
     - Current outfit context
     - Background/setting
     - Overall aesthetic
   - Store result in new `personContext` state (instead of `brandContext`)

2. **State variable changes**
   - `brandContext` → `personContext`
   - Update all references throughout the file

---

## Phase 4: Prompt Generation Changes

### File: `src/app/page.tsx`

1. **`createSpecs()` function (~lines 462-544)**
   - Update system prompt to generate wedding dress variations
   - Each aspect ratio gets a unique dress style:
     - 9:16 (Stories): Dramatic full-length gown shot
     - 3:4 (Portrait): Elegant bridal portrait
     - 1:1 (Square): Classic wedding photo
     - 16:9 (Landscape): Editorial wide shot
     - Video: Flowing dress movement reveal
   - Include person analysis in prompt generation

2. **`generateUniquePrompt()` function (~lines 704-782)**
   - Update to generate unique wedding dress style prompts
   - Focus on different dress silhouettes, details, and styling

---

## Phase 5: Asset Generation Prompt Changes

### File: `src/app/page.tsx`

1. **`generateAsset()` function (~lines 547-587)**
   - The prompts fed to nano-banana-pro/edit come from createSpecs()
   - Ensure prompts include:
     - "wedding dress", "bridal gown", "white dress"
     - Style descriptors from the specs
     - Person preservation language ("same person", "maintain likeness")

2. **`generateVideoWorkflow()` function (~lines 857-920)**
   - Update video prompts to show dress movement
   - "Bride walking", "dress flowing", "twirling reveal"

3. **`generateSingleAssetVariant()` function (~lines 785-854)**
   - Update default prompt suggestions for wedding dresses

4. **`generateVariantFromAsset()` function (~lines 923-1059)**
   - Update variant generation to create dress variations

---

## Phase 6: Ad Copy → Dress Description Changes

### File: `src/app/page.tsx`

1. **`generateAdCopy()` function (~lines 590-700)**
   - Rename to `generateDressDescription()`
   - Change output from marketing copy to dress descriptions:
     - `styleName`: "The [Name] Gown"
     - `description`: Romantic dress description
     - `silhouette`: Dress shape description
     - `perfectFor`: Wedding type recommendations
     - `accessories`: Suggested pairings

2. **State variables**
   - `adCopy` → `dressDescription`
   - `adCopyInstruction` → `descriptionInstruction`
   - `isGeneratingAdCopy` → `isGeneratingDescription`

3. **UI Display (~lines 1680-1780)**
   - Update section from "Ad Copy" to "Dress Details"
   - Display dress description fields instead of marketing copy

---

## Phase 7: Dialog Updates

### File: `src/app/page.tsx`

1. **Ad Copy Dialog → Dress Description Dialog (~lines 2039-2098)**
   - Update title and labels
   - Change instruction placeholder to dress-related suggestions

2. **Single Asset Dialog (~lines 2100-2225)**
   - Update instruction placeholder for wedding dress styles
   - Keep image/video toggle and aspect ratio selector

3. **Asset Variant Dialog (~lines 2227-2370)**
   - Update instruction placeholder for dress variations
   - "Try a different neckline", "Add more lace details", etc.

---

## Phase 8: History & Storage

### File: `src/app/page.tsx`

1. **localStorage key**
   - Change `"ad-assets-history"` → `"wedding-dress-history"`
   - Note: This will start fresh history (by design)

---

## Phase 9: Package & Config Updates

### File: `package.json`
- Change `"name"` from ad-assets-generator to wedding-dress-generator
- Update `"description"` if present

### File: `README.md`
- Update title and description (if modifying README is desired)

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/app/page.tsx` | Main changes - UI text, tool definitions, prompts, state names |
| `src/app/layout.tsx` | Update page title/metadata |
| `package.json` | Update app name |

---

## Implementation Order

1. **Start with UI text changes** - Quick wins, see immediate visual changes
2. **Update tool definitions** - Core AI instruction changes
3. **Modify analysis function** - From brand to person analysis
4. **Update prompt generation** - Wedding dress specific prompts
5. **Change ad copy to dress descriptions** - UI and function updates
6. **Update dialogs** - Instruction placeholders and labels
7. **Final polish** - Storage keys, package.json, testing

---

## What Stays the Same

- All UI components (buttons, cards, dialogs, etc.)
- Aspect ratio system (9:16, 3:4, 1:1, 16:9)
- Image upload and preview functionality
- Video generation workflow
- Asset variant generation flow
- History tracking system
- API key management
- Progress tracking
- Download functionality
- Dark theme styling
- All external API integrations (fal.ai, OpenRouter)

---

## Testing Checklist

- [ ] Upload photo of person works
- [ ] Analysis correctly identifies person features
- [ ] Dress specs generated for each aspect ratio
- [ ] Images show wedding dresses on the person
- [ ] Videos show dress movement
- [ ] Dress descriptions generate correctly
- [ ] Variants work from existing assets
- [ ] History saves and loads
- [ ] All dialogs function properly
