import { Client } from "@gradio/client";

async function test() {
  const client = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On");
  const info = await client.view_api();
  console.log(JSON.stringify(info, null, 2));
}

test().catch(console.error);
