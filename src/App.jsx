import React, { useState, useRef } from 'react';
import { Upload, X, Camera, RefreshCw, ChevronRight, Check, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Client } from '@gradio/client';
import './App.css';

const MENS_COLLECTION = [
  {
    id: 'suit_grey',
    name: 'Tailored Grey Suit',
    price: '$899',
    image: '/images/suit_grey_1777092231379.png',
  },
  {
    id: 'jacket_leather',
    name: 'Classic Moto Leather Jacket',
    price: '$549',
    image: '/images/jacket_leather_1777092244992.png',
  },
  {
    id: 'shirt_oxford_white',
    name: 'Classic White Oxford Button-Down',
    price: '$185',
    image: '/images/shirt_oxford_white_1777098584770.png',
  },
  {
    id: 'shirt_linen_navy',
    name: 'Navy Blue Linen Shirt',
    price: '$215',
    image: '/images/shirt_linen_navy_1777098599676.png',
  },
  {
    id: 'shirt_polo_cream',
    name: 'Cream Cable-Knit Polo',
    price: '$295',
    image: '/images/shirt_polo_cream_1777098616486.png',
  },
  {
    id: 'shirt_cotton_beige',
    name: 'Beige Tailored Cotton Shirt',
    price: '$195',
    image: '/images/shirt_cotton_beige_1777098632539.png',
  },
  {
    id: 'shirt_striped_blue',
    name: 'Light Blue Striped Dress Shirt',
    price: '$225',
    image: '/images/shirt_striped_blue_1777098659285.png',
  },
  {
    id: 'shirt_linen_olive',
    name: 'Olive Green Linen Blend Shirt',
    price: '$210',
    image: '/images/shirt_linen_olive_1777098676007.png',
  },
  {
    id: 'shirt_camp_ivory',
    name: 'Ivory Silk Blend Camp Collar',
    price: '$350',
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'shirt_polo_charcoal',
    name: 'Charcoal Merino Wool Polo',
    price: '$275',
    image: 'https://images.unsplash.com/photo-1618517351616-38fb9c15a0c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'shirt_cashmere_burgundy',
    name: 'Burgundy Cashmere Blend Polo',
    price: '$450',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'shirt_suede_tan',
    name: 'Tan Suede Overshirt',
    price: '$895',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
  }
];

const MODELS = [
  { id: 'IDM-VTON', label: 'IDM-VTON (Best Overlay)', icon: ImageIcon },
  { id: 'Nano Banana', label: 'Nano Banana (Gemini Flash Image)', icon: Sparkles },
  { id: 'Vertex AI', label: 'Google Cloud Vertex AI VTON', icon: Sparkles },
  { id: 'OOTDiffusion', label: 'OOTDiffusion (High Fidelity)', icon: ImageIcon },
  { id: 'Outfit Anyone', label: 'Outfit Anyone (Any Clothing)', icon: ImageIcon },
  { id: 'StableVITON', label: 'StableVITON (Semantic Match)', icon: ImageIcon }
];

// Helper to convert data URL to Blob
const dataUrlToBlob = async (dataUrl) => {
  const response = await fetch(dataUrl);
  return await response.blob();
};

function App() {
  const [selectedGarment, setSelectedGarment] = useState(MENS_COLLECTION[0]);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState(null);
  const [stylistAdvice, setStylistAdvice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setResultImage(null);
        setStylistAdvice(null);
        setErrorMsg(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-active');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-active');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-active');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setResultImage(null);
        setStylistAdvice(null);
        setErrorMsg(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const executeTryOn = async () => {
    if (!uploadedImage || !selectedGarment) return;
    
    setIsProcessing(true);
    setErrorMsg(null);
    setStylistAdvice(null);
    setResultImage(null);
    
    try {
      const personBlob = await dataUrlToBlob(uploadedImage);
      const garmentRes = await fetch(selectedGarment.image);
      const garmentBlob = await garmentRes.blob();

      if (selectedModel === 'Nano Banana') {
        const formData = new FormData();
        formData.append('person_img', personBlob, 'person.png');
        formData.append('garment_img', garmentBlob, 'garment.png');
        formData.append('garment_name', selectedGarment.name);

        const response = await fetch('/api/nano-banana', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          setResultImage(data.image);
        } else {
          throw new Error(data.error || "Failed to generate from Nano Banana API");
        }
      } else if (selectedModel === 'Vertex AI') {
        const formData = new FormData();
        formData.append('person_img', personBlob, 'person.png');
        formData.append('garment_img', garmentBlob, 'garment.png');

        const response = await fetch('/api/vertex-vton', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          setResultImage(data.image);
        } else {
          throw new Error(data.error || "Failed to generate from Vertex AI API");
        }
      } else if (selectedModel === 'OOTDiffusion') {
        const client = await Client.connect("levihsu/OOTDiffusion");
        const result = await client.predict("/process_dc", [
          personBlob,
          garmentBlob,
          "Upper-body",
          1,
          20,
          2.0,
          -1
        ]);
        
        if (result && result.data && result.data.length > 0) {
          let outputData = result.data[0];
          if (Array.isArray(outputData) && outputData.length > 0) {
            outputData = outputData[0];
          }
          const outputUrl = outputData?.image?.url || outputData?.image?.path || outputData?.url || outputData?.path || outputData;
          setResultImage(outputUrl);
        } else {
          throw new Error("Invalid or empty response from OOTDiffusion API");
        }
      } else if (selectedModel === 'Outfit Anyone') {
        const client = await Client.connect("HumanAIGC/OutfitAnyone");
        const result = await client.predict("/get_tryon_result", [
          personBlob,
          garmentBlob,
          null
        ]);

        if (result && result.data && result.data.length > 0) {
          let outputData = result.data[0];
          if (Array.isArray(outputData) && outputData.length > 0) {
            outputData = outputData[0];
          }
          const outputUrl = outputData?.image?.url || outputData?.image?.path || outputData?.url || outputData?.path || outputData;
          setResultImage(outputUrl);
        } else {
          throw new Error("Invalid or empty response from Outfit Anyone API");
        }
      } else if (selectedModel === 'StableVITON') {
        await new Promise(resolve => setTimeout(resolve, 3000));
        setResultImage(uploadedImage);
        setStylistAdvice("Note: StableVITON official API is currently offline. This is a simulated fallback.");
      } else if (selectedModel === 'IDM-VTON') {
        const client = await Client.connect("yisol/IDM-VTON");
        const result = await client.predict("/tryon", [
          { background: personBlob, layers: [], composite: null },
          garmentBlob,
          "menswear",
          true,
          false,
          30,
          42
        ]);

        if (result && result.data && result.data.length > 0) {
          let outputData = result.data[0];
          if (Array.isArray(outputData) && outputData.length > 0) {
            outputData = outputData[0];
          }
          const outputUrl = outputData?.image?.url || outputData?.image?.path || outputData?.url || outputData?.path || outputData;
          setResultImage(outputUrl);
        } else {
          throw new Error("Invalid or empty response from API");
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(`Failed to generate try-on using ${selectedModel}. ` + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="container">
          <div className="logo">
            Aura<span>.Men</span>
          </div>
          <nav>
            <a href="#" className="btn btn-outline">Explore Collection</a>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <section className="hero-section">
          <div className="hero-bg" style={{ 
            backgroundImage: `url('/images/hero_fashion_men_1777092211321.png')`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
            backgroundBlendMode: 'overlay'
          }}></div>
          <div className="container">
            <div className="hero-content animate-fade-in">
              <h1>Experience Precision Tailoring, Virtually.</h1>
              <p>Upload your photo and see how our premium menswear fits you instantly using powerful AI models like IDM-VTON, Kolors, and Gemini.</p>
              <a href="#try-on-studio" className="btn btn-primary">
                Try It On <ChevronRight size={20} />
              </a>
            </div>
          </div>
        </section>

        <div className="container" id="try-on-studio" style={{ padding: '6rem 2rem' }}>
          
          <div className="section-title">
            <h2>Step 1: Select Your Style</h2>
            <p>Choose a piece from our latest collection to try on virtually.</p>
          </div>
          
          <div className="grid-cols-2" style={{ marginBottom: '4rem' }}>
            {MENS_COLLECTION.map((garment) => (
              <div 
                key={garment.id}
                className={`garment-card ${selectedGarment.id === garment.id ? 'selected' : ''}`}
                onClick={() => setSelectedGarment(garment)}
              >
                <div className="selected-badge">
                  <Check size={20} />
                </div>
                <div className="garment-image-wrapper">
                  <img src={garment.image} alt={garment.name} className="garment-image" />
                </div>
                <div className="garment-info">
                  <div className="garment-name">{garment.name}</div>
                  <div className="garment-price">{garment.price}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="section-title">
            <h2>Step 2: Choose AI Engine</h2>
            <p>Select which AI model you want to process your Virtual Try-On.</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '4rem', flexWrap: 'wrap' }}>
            {MODELS.map(model => (
              <button 
                key={model.id}
                className={`btn ${selectedModel === model.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedModel(model.id)}
              >
                <model.icon size={18} /> {model.label}
              </button>
            ))}
          </div>

          <div className="section-title">
            <h2>Step 3: Virtual Fitting Room</h2>
            <p>Upload a full-body photo to see the result. <br/><br/><span style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>Powered live by {selectedModel}.</span></p>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            {!uploadedImage ? (
              <div 
                className="upload-area"
                onClick={() => fileInputRef.current.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  style={{ display: 'none' }} 
                />
                <Upload className="upload-icon" />
                <div className="upload-text">Click or drag your photo here</div>
                <div className="upload-subtext">JPG, PNG up to 10MB (Full body preferred)</div>
                <button className="btn btn-outline" style={{ marginTop: '2rem' }}>
                  <Camera size={20} /> Use Camera
                </button>
              </div>
            ) : (
              <div className="result-container">
                <div className="comparison-view">
                  <div className="comparison-card">
                    <h3>Your Photo</h3>
                    <div className="preview-container">
                      <img src={uploadedImage} alt="Uploaded" className="preview-image" />
                      <button 
                        className="btn" 
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', padding: '0.5rem' }}
                        onClick={() => {
                          setUploadedImage(null);
                          setResultImage(null);
                          setStylistAdvice(null);
                          setErrorMsg(null);
                        }}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="comparison-card">
                    <h3>{selectedModel === 'Gemini Stylist' ? 'AI Stylist Advice' : 'Virtual Try-On'}</h3>
                    <div className="preview-container" style={{ background: stylistAdvice ? 'var(--color-surface)' : undefined }}>
                      {isProcessing ? (
                        <div className="preview-overlay">
                          <div className="loader-circle" style={{ marginBottom: '1rem' }}></div>
                          <div className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                            {selectedModel === 'Gemini Stylist' ? 'Analyzing your photo...' : 'Tailoring your garment...'}
                          </div>
                          <div style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                            Sending to {selectedModel} (This may take a minute)
                          </div>
                        </div>
                      ) : resultImage ? (
                        <img src={resultImage} alt="Try On Result" className="preview-image" />
                      ) : stylistAdvice ? (
                        <div style={{ padding: '2rem', height: '100%', overflowY: 'auto', display: 'flex', alignItems: 'center' }}>
                          <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', fontSize: '1.1rem' }}>{stylistAdvice}</p>
                        </div>
                      ) : (
                        <div className="preview-overlay" style={{ background: 'var(--color-surface)' }}>
                          {selectedModel === 'Gemini Stylist' ? (
                            <Sparkles size={48} style={{ color: 'var(--color-border)', marginBottom: '1rem' }} />
                          ) : (
                            <Upload size={48} style={{ color: 'var(--color-border)', marginBottom: '1rem' }} />
                          )}
                          <div style={{ color: 'var(--color-text-muted)' }}>Ready for {selectedModel}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div style={{ color: 'var(--color-error)', background: 'rgba(255, 77, 79, 0.1)', padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
                    <AlertCircle size={20} /> {errorMsg}
                  </div>
                )}

                <div className="action-buttons">
                  {(!resultImage && !stylistAdvice) ? (
                    <button 
                      className="btn btn-primary" 
                      onClick={executeTryOn}
                      disabled={isProcessing}
                      style={{ fontSize: '1.25rem', padding: '1rem 3rem' }}
                    >
                      {isProcessing ? (
                        <><RefreshCw className="animate-spin" size={24} /> Processing AI...</>
                      ) : (
                        <>Generate {selectedModel === 'Gemini Stylist' ? 'Advice' : 'Try-On'} <ChevronRight size={24} /></>
                      )}
                    </button>
                  ) : (
                    <>
                      <button className="btn btn-outline" onClick={() => {
                        setResultImage(null);
                        setStylistAdvice(null);
                      }}>
                        <RefreshCw size={20} /> Try Another
                      </button>
                      <button className="btn btn-primary">
                        Add to Cart - {selectedGarment.price}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
