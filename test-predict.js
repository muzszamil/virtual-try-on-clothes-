import { Client } from '@gradio/client';
import fs from 'fs';

async function test() {
  try {
    const personBuffer = fs.readFileSync('public/images/person_model_1777092147126.png');
    const garmentBuffer = fs.readFileSync('public/images/shirt_oxford_white_1777098584770.png');
    const personBlob = new Blob([personBuffer], { type: 'image/png' });
    const garmentBlob = new Blob([garmentBuffer], { type: 'image/png' });

    console.log("Testing OOTDiffusion...");
    const ootClient = await Client.connect("levihsu/OOTDiffusion");
    const ootResult = await ootClient.predict("/process_dc", [
      personBlob,
      garmentBlob,
      "Upper-body",
      1,
      20,
      2.0,
      -1
    ]);
    console.log("OOT Result Data Type:", typeof ootResult.data[0], Array.isArray(ootResult.data[0]));
    console.log("OOT Result Data:", ootResult.data[0]);

    console.log("Testing OutfitAnyone...");
    const oaClient = await Client.connect("HumanAIGC/OutfitAnyone");
    const oaResult = await oaClient.predict("/get_tryon_result", [
      personBlob,
      garmentBlob,
      null
    ]);
    console.log("OutfitAnyone Result Data:", oaResult.data[0]);
    
  } catch (err) {
    console.error("Error:", err.message);
  }
}

test();
