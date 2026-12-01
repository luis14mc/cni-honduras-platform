import { describe, expect, it } from "vitest";
import { departmentCountLabel } from "./departmentCountLabel";

describe("departmentCountLabel", () => {
  it("names both counts in Spanish, including zero", () => {
    expect(departmentCountLabel("Cortés", 7, 10, "es")).toBe("Cortés: 7 proyectos y 10 oportunidades");
    expect(departmentCountLabel("Atlántida", 3, 0, "es")).toBe("Atlántida: 3 proyectos y 0 oportunidades");
  });

  it("uses the singular forms in English", () => {
    expect(departmentCountLabel("Cortés", 1, 1, "en")).toBe("Cortés: 1 project and 1 opportunity");
  });
});
