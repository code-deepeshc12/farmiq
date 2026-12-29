const form = document.getElementById("pestForm");
const imageInput = document.getElementById("pestImage");
const preview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("imagePreviewContainer");
const result = document.getElementById("resultSection");

function readImageAsBase64(file) {
  if (!file) return Promise.resolve(null);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || "");
      const base64 = resultStr.includes(",") ? resultStr.split(",")[1] : "";
      resolve(base64 ? { mimeType: file.type, base64 } : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

imageInput?.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return previewContainer?.classList.add("hidden");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    imageInput.value = "";
    alert("Please select a JPG, PNG, or WebP image.");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    imageInput.value = "";
    alert("Please select an image smaller than 5 MB.");
    return;
  }
  preview.src = URL.createObjectURL(file);
  previewContainer?.classList.remove("hidden");
});

document.getElementById("removeImageButton")?.addEventListener("click", () => {
  imageInput.value = "";
  preview.removeAttribute("src");
  previewContainer?.classList.add("hidden");
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const title = document.getElementById("resultTitle");
  const message = document.getElementById("resultMessage");
  if (!data.cropName || !data.plantPart || (data.pestSymptoms || "").trim().length < 5) {
    result?.classList.remove("hidden");
    title.textContent = "Please Complete the Form";
    message.textContent = "Enter the crop name, affected part, and at least five characters of symptoms.";
    return;
  }
  result?.classList.remove("hidden");
  title.textContent = "Analyzing...";
  message.textContent = "Reviewing pest signs and preparing organic-first guidance.";
  try {
    const image = await readImageAsBase64(imageInput?.files?.[0]);
    const response = await window.Farmiq.api("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({
        message: `Pests on ${data.cropName} (${data.plantPart}): ${data.pestSymptoms}`,
        context: { plantPart: data.plantPart, ...(image ? { image } : {}) },
      }),
    });
    title.textContent = response.data.source === "gemini" ? "AI Pest Guidance" : "Initial Pest Guidance";
    message.textContent = Array.isArray(response.data.advice)
      ? response.data.advice.join(" ")
      : String(response.data.advice || "The signs require careful observation.");
  } catch (_) {
    title.textContent = "Guidance Prepared";
    message.textContent = "Avoid pesticide use until the pest is identified. Monitor the crop and consult a local agricultural technician.";
  }
});
