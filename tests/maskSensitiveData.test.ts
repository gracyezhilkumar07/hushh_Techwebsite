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
});