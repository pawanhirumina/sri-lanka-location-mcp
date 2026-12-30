# sri-lanka-location-mcp

Stop your AI from hallucinating Sri Lankan districts. Give it the real data.

<img width="100%"  alt="image" src="https://github.com/user-attachments/assets/416cee22-a70d-48e9-9b38-9420131e44b1" />


An MCP server that gives AI assistants accurate Sri Lanka location data:
9 provinces, 25 districts, and 2,000+ cities/towns.

Works with Claude Code, Cursor, VS Code, and any MCP-compatible client.

## Usage

Add this to your MCP config:

```json
{
  "mcpServers": {
    "sri-lanka-location": {
      "command": "npx",
      "args": ["-y", "@pawanhirumina/sri-lanka-location-mcp"]
    }
  }
}
```

No API key. No server. Runs locally.

## Tools

| Tool | Description |
|---|---|
| `list_provinces` | List all 9 provinces |
| `list_districts` | List districts in a province |
| `list_cities` | List cities/towns in a district |
| `search_location` | Search provinces, districts, and cities by name |
| `get_hierarchy` | Get district + province for a city |

## Example

Ask your AI:

> Add province, district, and city dropdowns for Sri Lanka to this checkout form

It will call these tools to get the real hierarchy instead of guessing.

## Credits

Data from [sri-lanka-province-district-city](https://github.com/dilshan24142/sri-lanka-province-district-city) by [@Dilshan](https://github.com/dilshan24142).

## License

[MIT](./LICENSE)
