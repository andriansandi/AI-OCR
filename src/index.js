/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return Response.json(
        { error: "Method Not Allowed. Use POST with form-data file upload." },
        { status: 405 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const image = [...new Uint8Array(bytes)];

    const result = await env.AI.run(
      "@cf/llava-hf/llava-1.5-7b-hf",
      {
        prompt: `
        Extract ALL numbers you see in the image.
        Return them separated by commas.
        Do NOT describe the image. Only output numbers.
        `,
        image
      }
    );

    const raw = (result.description || "").trim();

    const distance = parseFloat(raw.replace(",", "."));

    return Response.json({
      distance: isNaN(distance) ? null : distance,
    });
  }
};
