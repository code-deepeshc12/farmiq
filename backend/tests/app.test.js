const test = require("node:test");
const assert = require("node:assert/strict");

const {
  isValidEmail,
  isValidNepaliPhone,
  normalizePhone,
  validateRegistration,
} = require("../utils/validators");
const { getAgriculturalAdvice } = require("../services/agriculturalKnowledgeService");
const { generateAgriculturalAdvice } = require("../services/geminiService");

test("isValidEmail validates standard email addresses", () => {
  assert.equal(isValidEmail("farmer@farmiq.np"), true);
  assert.equal(isValidEmail("invalid-email"), false);
});

test("isValidNepaliPhone validates Nepali mobile numbers", () => {
  assert.equal(isValidNepaliPhone("9841234567"), true);
  assert.equal(isValidNepaliPhone("+9779841234567"), true);
  assert.equal(isValidNepaliPhone(normalizePhone("+977 984-123-4567")), true);
  assert.equal(isValidNepaliPhone("12345"), false);
});

test("validateRegistration rejects mismatched passwords", () => {
  assert.throws(
    () =>
      validateRegistration({
        fullName: "Deepesh",
        email: "deepesh@example.com",
        phone: "9841234567",
        role: "farmer",
        password: "password123",
        confirmPassword: "password456",
      }),
    /Passwords do not match/
  );
});

test("getAgriculturalAdvice returns topic-matched guidance", () => {
  const res = getAgriculturalAdvice("My tomato leaves have aphids");
  assert.ok(Array.isArray(res.advice));
  assert.ok(res.advice.some((line) => line.toLowerCase().includes("pest")));
});

test("generateAgriculturalAdvice falls back cleanly when GEMINI_API_KEY is unset", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const res = await generateAgriculturalAdvice("How should I water seedlings?");
    assert.equal(res.source, "local");
    assert.ok(Array.isArray(res.advice));
  } finally {
    if (originalKey !== undefined) process.env.GEMINI_API_KEY = originalKey;
  }
});
