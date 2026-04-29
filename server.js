import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Setup multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

// Initialize Google GenAI Client using Application Default Credentials
// and the specific project ID provided by the user.
const ai = new GoogleGenAI({
  project: 'gen-lang-client-0517432281',
  location: 'us-central1', // Typically required for Vertex AI
  vertexai: {
    project: 'gen-lang-client-0517432281',
    location: 'us-central1'
  }
});

app.post('/api/nano-banana', upload.fields([{ name: 'person_img' }, { name: 'garment_img' }]), async (req, res) => {
  try {
    const personImg = req.files['person_img'][0];
    const garmentImg = req.files['garment_img'][0];
    const garmentName = req.body.garment_name || "a stylish garment";

    console.log("Received files for Nano Banana VTON simulation.");

    // Step 1: Use multimodal Gemini to describe the person and garment to create a perfect prompt
    // For a real VTON, you'd use a specialized model. Here we use Nano Banana (Gemini Flash Image)
    // via a prompt-engineering workaround.
    const multimodalPrompt = `
      Analyze these two images. Image 1 is a person. Image 2 is a piece of clothing (${garmentName}).
      Write a highly detailed, extremely specific image generation prompt (max 500 characters) 
      that describes this exact person wearing this exact clothing. 
      Focus on photorealism, lighting, and maintaining the person's pose and features.
      Start the prompt directly without any conversational text.
    `;

    const descriptionRes = await ai.models.generateContent({
      model: 'gemini-1.5-flash-002',
      contents: [
        multimodalPrompt,
        {
          inlineData: {
            data: personImg.buffer.toString("base64"),
            mimeType: personImg.mimetype
          }
        },
        {
          inlineData: {
            data: garmentImg.buffer.toString("base64"),
            mimeType: garmentImg.mimetype
          }
        }
      ]
    });

    const generatedPrompt = descriptionRes.text;
    console.log("Generated Prompt for Nano Banana:", generatedPrompt);

    // Step 2: Generate the image using Nano Banana (gemini-3.1-flash-image or imagen-3.0-generate-001)
    const imageRes = await ai.models.generateImages({
      model: 'imagen-3.0-generate-001', // Using standard Vertex image gen endpoint name
      prompt: generatedPrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/png"
      }
    });

    // Extract base64 image
    const base64Image = imageRes.generatedImages[0].image.imageBytes;

    res.json({
      success: true,
      image: `data:image/png;base64,${base64Image}`
    });

  } catch (error) {
    console.error("Error in Nano Banana API:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/vertex-vton', upload.fields([{ name: 'person_img' }, { name: 'garment_img' }]), async (req, res) => {
  try {
    const personImg = req.files['person_img'][0];
    const garmentImg = req.files['garment_img'][0];

    console.log("Received files for Vertex AI VTON.");

    // Call the Vertex AI virtual-try-on-001 model
    // Note: this assumes the @google/genai SDK supports recontextImage
    const response = await ai.models.recontextImage({
      model: 'virtual-try-on-001',
      params: {
        person_image: { 
          image: {
            imageBytes: personImg.buffer.toString("base64") 
          }
        },
        product_images: [
          {
            product_image: {
              image: {
                imageBytes: garmentImg.buffer.toString("base64")
              }
            }
          }
        ],
      },
    });

    const base64Image = response.generatedImages[0].image.imageBytes;

    res.json({
      success: true,
      image: `data:image/png;base64,${base64Image}`
    });

  } catch (error) {
    console.error("Error in Vertex AI VTON:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve React static files in production
app.use(express.static(path.join(__dirname, 'dist')));

// Fallback for React Router (catch-all)
app.use((req, res, next) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Nano Banana Backend running on port ${port}`);
});
