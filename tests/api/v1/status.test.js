import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna a data atual e os dados do banco de dados", async () => {
    const before = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const after = Date.now();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/application\/json/);

    const updatedAt = new Date(body.updated_at);
    expect(body.updated_at).toBe(updatedAt.toISOString());
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(after + 1000);

    const { database } = body.dependencies;
    expect(database.version).toMatch(/^19\./);
    expect(database.max_connections).toBeGreaterThan(0);
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });

  test("responde sem erro", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });

  test("retorna a hora atual a cada requisição", async () => {
    const first = await (await fetch(`${baseUrl}/api/v1/status`)).json();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const second = await (await fetch(`${baseUrl}/api/v1/status`)).json();

    expect(second.updated_at).not.toBe(first.updated_at);
  });
});
