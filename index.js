#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import pkg from "sri-lanka-province-district-city";

const {
  getProvinces,
  getDistricts,
  getCities,
  searchLocation,
  getProvinceByDistrict,
  getDistrictByCity,
} = pkg;

const server = new McpServer({
  name: "sri-lanka-location",
  version: "1.0.0",
});

function reply(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
}

server.tool(
  "list_provinces",
  "List all 9 provinces of Sri Lanka",
  {},
  async () => reply(getProvinces())
);

server.tool(
  "list_districts",
  "List districts in a Sri Lankan province, e.g. Western",
  { province: z.string().describe("Province name, e.g. Western, Central, Southern") },
  async ({ province }) => reply(getDistricts(province))
);

server.tool(
  "list_cities",
  "List cities/towns in a Sri Lankan district, e.g. Colombo",
  { district: z.string().describe("District name, e.g. Colombo, Kandy, Galle") },
  async ({ district }) => reply(getCities(district))
);

server.tool(
  "search_location",
  "Search Sri Lankan provinces, districts, and cities by name. Returns type, name, parent district/province.",
  { query: z.string().describe("Partial name to search, e.g. Kuru, Kandy, Galle") },
  async ({ query }) => reply(searchLocation(query).slice(0, 20))
);

server.tool(
  "get_hierarchy",
  "Get the district and province for a Sri Lankan city (exact city name)",
  { city: z.string().describe("Exact city name, e.g. Negombo") },
  async ({ city }) => {
    const district = getDistrictByCity(city);
    if (!district) return reply({ error: `City not found: ${city}. Try search_location first.` });
    return reply({ city, district, province: getProvinceByDistrict(district) });
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("sri-lanka-location MCP running");
