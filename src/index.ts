import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// サーバーインスタンス作成
const server = new McpServer({
  name: "minimal-mcp-server",
  version: "1.0.0",
});

// エコーツール定義
server.registerTool(
  "echo",
  {
    description: "入力されたメッセージをそのまま返す簡単なツール",
    inputSchema: {
      message: z.string().describe("エコーするメッセージ"),
    },
  },
  async ({ message }) => {
    return {
      content: [
        {
          type: "text",
          text: `Echo: ${message}`,
        },
      ],
    };
  },
);

// 日時ツール追加
server.registerTool(
  "get-current-time",
  {
    description: "現在の日時を取得するツール",
  },
  async () => {
    const now = new Date();
    return {
      content: [
        {
          type: "text",
          text: `現在の日時: ${now.toLocaleString()}`,
        },
      ],
    };
  },
);

// Wikipedia検索ツール
server.registerTool(
  "search-wikipedia",
  {
    description: "日本語Wikipediaでキーワードを検索し、記事の要約を返すツール",
    inputSchema: {
      query: z.string().describe("検索キーワード（例: 東京タワー）"),
    },
  },
  async ({ query }) => {
    const url = `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) {
      return {
        content: [
          {
            type: "text",
            text: `「${query}」に該当する記事が見つかりませんでした。`,
          },
        ],
      };
    }
    const data = await res.json();
    return {
      content: [
        {
          type: "text",
          text: `【${data.title}】\n${data.extract}\n\nURL: ${data.content_urls?.desktop?.page ?? "N/A"}`,
        },
      ],
    };
  },
);

// サーバー起動
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
