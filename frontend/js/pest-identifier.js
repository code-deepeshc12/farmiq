const form = document.getElementById("pestForm");
const imageInput = document.getElementById("pestImage");
const preview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("imagePreviewContainer");
const result = document.getElementById("resultSection");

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
  try {
    const response = await window.Farmiq.api("/api/ai/advice", {
      method: "POST",
      body: JSON.stringify({ message: `Pests: ${data.cropName}, ${data.plantPart}, ${data.pestSymptoms}` }),
    });
    title.textContent = "Initial Pest Guidance";
    message.textContent = Array.isArray(response.data.advice) ? response.data.advice.join(" ") : "The signs require careful observation.";
  } catch (_) {
    title.textContent = "Guidance Prepared";
    message.textContent = "Avoid pesticide use until the pest is identified. Monitor the crop and consult a local agricultural technician.";
  }
  result?.classList.remove("hidden");
});