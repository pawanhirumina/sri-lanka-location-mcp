#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import pkg from "sri-lanka-province-district-city";

const { getProvinces, getDistricts, getCities } = pkg;

const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");

// Index built on top of the data library, so the library itself stays untouched.
const provinces = getProvinces();
const districts = provinces.flatMap((province) =>
  getDistricts(province).map((district) => ({ district, province }))
);
const cities = districts.flatMap(({ district, province }) =>
  [...new Set(getCities(district))].map((city) => ({ city, district, province }))
);

const findProvince = (name) =>
  provinces.find((p) => norm(p) === norm(name).replace(/ province$/, ""));
const findDistrict = (name) =>
  districts.find((d) => norm(d.district) === norm(name).replace(/ district$/, ""));

const server = new McpServer({ name: "sri-lanka-location", version: "1.0.2" });

const reply = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});
const fail = (message) => ({ ...reply({ error: message }), isError: true });

server.tool(
  "list_provinces",
  "List all 9 provinces of Sri Lanka",
  {},
  async () => reply(provinces)
);

server.tool(
  "list_districts",
  "List districts in a Sri Lankan province, e.g. Western",
  { province: z.string().describe("Province name, e.g. Western, Central, Southern") },
  async ({ province }) => {
    const match = findProvince(province);
    if (!match) return fail(`Province not found: ${province}. Use list_provinces.`);
    return reply(getDistricts(match));
  }
);

server.tool(
  "list_cities",
  "List cities/towns in a Sri Lankan district, e.g. Colombo",
  { district: z.string().describe("District name, e.g. Colombo, Kandy, Galle") },
  async ({ district }) => {
    const match = findDistrict(district);
    if (!match) return fail(`District not found: ${district}. Use search_location.`);
    return reply(cities.filter((c) => c.district === match.district).map((c) => c.city));
  }
);

server.tool(
  "search_location",
  "Search Sri Lankan provinces, districts, and cities by partial name. Returns up to 20 results, best matches first, plus the total found.",
  { query: z.string().trim().min(1).describe("Partial name to search, e.g. Kuru, Kandy, Galle") },
  async ({ query }) => {
    const q = norm(query);
    const all = [
      ...provinces.map((name) => ({ type: "province", name })),
      ...districts.map((d) => ({ type: "district", name: d.district, parent: d.province })),
      ...cities.map((c) => ({ type: "city", name: c.city, parent: c.district, grandparent: c.province })),
    ];
    const rank = (r) => (norm(r.name) === q ? 0 : norm(r.name).startsWith(q) ? 1 : 2);
    const found = all.filter((r) => norm(r.name).includes(q)).sort((a, b) => rank(a) - rank(b));
    return reply({ total: found.length, results: found.slice(0, 20) });
  }
);

server.tool(
  "get_hierarchy",
  "Get the district and province for a Sri Lankan city. Returns every match, since some names exist in more than one district.",
  { city: z.string().describe("City name, e.g. Negombo") },
  async ({ city }) => {
    let matches = cities.filter((c) => norm(c.city) === norm(city));
    // A district's main city may be missing from the data (Colombo is listed as "Colombo 1" etc.)
    if (!matches.length) {
      const d = districts.find((x) => norm(x.district) === norm(city));
      if (d) matches = [{ city: d.district, ...d }];
    }
    if (!matches.length) return fail(`City not found: ${city}. Try search_location first.`);
    return reply({ matches });
  }
);

await server.connect(new StdioServerTransport());
console.error("sri-lanka-location MCP running");
