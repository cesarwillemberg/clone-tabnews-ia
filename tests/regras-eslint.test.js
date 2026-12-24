import { expect, test, vi } from "vitest";

const unusedVariable = "variavel nao usada";

test("dispara as regras de lint e o requireAssertions", () => {
  const mock = vi.fn();

  if (Date.now() < 0) {
    expect(mock).toHaveBeenCalled();
  }
});
