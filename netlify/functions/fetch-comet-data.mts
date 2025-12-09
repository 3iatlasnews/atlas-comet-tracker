import type { Context, Config } from "@netlify/functions";

// Helper to fetch JSON from an external URL
async function fetchJSON(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  return response.json();
}

export default async (req: Request, context: Context) => {
  try {
    // Fetch data from JPL Small-Body Database (public API, no key needed)
    // The "3I" refers to the interstellar object designation
    const jplData = await fetchJSON(
      "https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=C/2024%20G3"
    );

    // Combine the data with a timestamp
    const combinedData = {
      lastUpdated: new Date().toISOString(),
      source: "JPL Small-Body Database",
      jpl: jplData,
    };

    return new Response(JSON.stringify(combinedData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600", // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error("Error fetching comet data:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch comet data",
        message: error instanceof Error ? error.message : "Unknown error",
        lastUpdated: new Date().toISOString(),
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};

export const config: Config = {
  path: "/api/comet-data",
};
