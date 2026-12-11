import { query } from "../../../../infra/database";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [version, maxConnections, openedConnections] = await Promise.all([
      query("SHOW server_version;"),
      query("SHOW max_connections;"),
      query({
        text: "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = $1;",
        values: [process.env.POSTGRES_DB],
      }),
    ]);

    return Response.json({
      updated_at: new Date().toISOString(),
      dependencies: {
        database: {
          version: version.rows[0].server_version,
          max_connections: Number(maxConnections.rows[0].max_connections),
          opened_connections: openedConnections.rows[0].count,
        },
      },
    });
  } catch (error) {
    console.error("Falha ao consultar o banco de dados:", error);

    return Response.json(
      { error: "Banco de dados indisponível." },
      { status: 503 },
    );
  }
}
