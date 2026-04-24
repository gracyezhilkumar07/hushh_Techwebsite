import { describe, it, expect } from "vitest";
import { maskProfileData } from "../src/utils/maskSensitiveData";

describe("maskName via maskProfileData", () => {
  it("masks full name properly", () => {
    const result = maskProfileData({
      name: "John Doe",
      email: "john@example.com",
      age: 25,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "john-doe",
    });

    expect(result.name).toBe("J*** D***");
  });

  it("handles single name", () => {
    const result = maskProfileData({
      name: "Madonna",
      email: "madonna@example.com",
      age: 30,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "madonna",
    });

    expect(result.name).toBe("M***");
  });

  it("masks single character name safely", () => {
    const result = maskProfileData({
      name: "J",
      email: "j@example.com",
      age: 20,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "j",
    });

    expect(result.name).toBe("***");
  });

  it("masks initials correctly", () => {
    const result = maskProfileData({
      name: "A B",
      email: "ab@example.com",
      age: 22,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "ab",
    });

    expect(result.name).toBe("*** ***");
  });

  it("handles multiple name parts", () => {
    const result = maskProfileData({
      name: "John A Doe",
      email: "john@example.com",
      age: 25,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "john-a-doe",
    });

    expect(result.name).toBe("J*** *** D***");
  });

  it("handles empty name", () => {
    const result = maskProfileData({
      name: "",
      email: "test@example.com",
      age: 25,
      phone_number: "1234567890",
      phone_country_code: "+1",
      organisation: null,
      slug: "empty",
    });

    expect(result.name).toBe("");
  });
});