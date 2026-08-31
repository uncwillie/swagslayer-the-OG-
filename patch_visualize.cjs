const fs = require('fs');
const code = fs.readFileSync('server/index.ts', 'utf8');

const handlerBlock = `
      if (functionName === "visualize-outfit") {
        const { prompt } = body;
        // Mock a realistic streetwear fashion placeholder since Gemini 2.5 Flash does not do image generation directly
        // In a real production environment, you would use Imagen 3 or a similar text-to-image API.
        const mockUrls = [
          "https://images.unsplash.com/photo-1523398002811-999aa8d9512e?w=800&q=80",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
          "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=800&q=80",
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
        ];
        return res.json({ success: true, image_url: mockUrls[Math.floor(Math.random() * mockUrls.length)] });
      }
`;

const target = 'if (functionName === "generate-outfit") {';
if (code.includes(target)) {
  const newCode = code.replace(target, handlerBlock + '\n      ' + target);
  fs.writeFileSync('server/index.ts', newCode);
  console.log("Patched visualize");
} else {
  console.log("Target not found");
}
