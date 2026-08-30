import sys

with open("client/src/pages/RateSwag.tsx", "r") as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1

for i, line in enumerate(lines):
    if "const fileExt =" in line:
        start_idx = i
    if "toast({ title: \"Outfit rated successfully!\" });" in line:
        end_idx = i

if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
    new_code = """      const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      setImageUrl(base64Image);
      console.log('[RateSwag] Image converted to base64, starting AI analysis');

      const response = await withTimeout(
        fetch('/api/gemini/rate-outfit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Image, mimeType: file.type })
        }),
        75000,
        "Analysis took too long (>75s). AI servers may be busy — please try again."
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze outfit");
      }

      const data = await response.json();
      console.log('[RateSwag] AI analysis completed:', data);

      if (!data?.rating) {
        throw new Error("No rating returned — please try again.");
      }

      setRating(data);

      toast({ title: "Outfit rated successfully!" });
"""
    lines[start_idx:end_idx+1] = [new_code]
    with open("client/src/pages/RateSwag.tsx", "w") as f:
        f.writelines(lines)
    print("Updated successfully!")
else:
    print(f"Failed to find indices. Start: {start_idx}, End: {end_idx}")

