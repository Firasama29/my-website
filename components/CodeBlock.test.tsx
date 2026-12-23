import { describe, test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import CodeBlock from "@/components/CodeBlock";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function clickCopy(clipboard: unknown) {
  vi.stubGlobal("navigator", { clipboard });
  render(<CodeBlock html="<pre><code>let a = 1;</code></pre>" className="prose" />);
  const button = screen.getByRole("button", { name: "Copy code to clipboard" });
  fireEvent.click(button);
  return button;
}

describe("CodeBlock copy button", () => {
  test("says Copied! once the code is on the clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const button = await clickCopy({ writeText });
    await waitFor(() => expect(button.textContent).toBe("Copied!"));
    expect(writeText).toHaveBeenCalledWith("let a = 1;");
  });

  test("says Copy failed when the write is rejected", async () => {
    const button = await clickCopy({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    await waitFor(() => expect(button.textContent).toBe("Copy failed"));
  });

  test("says Copy failed when there is no clipboard API", async () => {
    const button = await clickCopy(undefined);
    await waitFor(() => expect(button.textContent).toBe("Copy failed"));
  });
});

describe("CodeBlock copy announcement", () => {
  test.each([
    ["Copied!", vi.fn().mockResolvedValue(undefined)],
    ["Copy failed", vi.fn().mockRejectedValue(new Error("denied"))],
  ])("announces %s in a status region", async (message, writeText) => {
    await clickCopy({ writeText });
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe(message));
  });
});
