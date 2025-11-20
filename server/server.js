import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// Read the widget HTML
let widgetHtml;
try {
  widgetHtml = readFileSync("../public/widget-simple.html", "utf8");
  console.log(`✅ Widget HTML loaded (${widgetHtml.length} bytes)`);
} catch (error) {
  console.warn("Warning: widget-simple.html not found:", error.message);
  widgetHtml = "<html><body><h1>Widget not built yet</h1></body></html>";
}

// Tool input schema
const toolInputSchema = {
  type: "object",
  properties: {
    message: {
      type: "string",
      description: "The message to send to OpenAI",
    },
  },
  required: ["message"],
  additionalProperties: false,
};

const toolInputParser = z.object({
  message: z.string(),
});

// Widget metadata
const widgetMeta = {
  "openai/outputTemplate": "ui://widget/chat.html",
  "openai/toolInvocation/invoking": "Sending message...",
  "openai/toolInvocation/invoked": "Message sent",
  "openai/widgetAccessible": true,
  "openai/resultCanProduceWidget": true,
};

// Resource for the widget
const chatWidgetResource = {
  uri: "ui://widget/chat.html",
  name: "OpenAI Chat Widget",
  description: "Interactive chat widget for OpenAI conversations",
  mimeType: "text/html+skybridge",
  _meta: widgetMeta,
};

// Tool definition
const sendMessageTool = {
  name: "send_chat_message",
  description: "Send a message to OpenAI and get a response",
  inputSchema: toolInputSchema,
  title: "Send Chat Message",
  _meta: widgetMeta,
  annotations: {
    destructiveHint: false,
    openWorldHint: false,
    readOnlyHint: false,
  },
};

// Create MCP server
function createChatServer() {
  const server = new Server(
    {
      name: "openai-chat-widget",
      version: "1.0.0",
    },
    {
      capabilities: {
        resources: {},
        tools: {},
      },
    }
  );

  // Handle list resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: [chatWidgetResource],
  }));

  // Handle read resource
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    if (request.params.uri !== chatWidgetResource.uri) {
      throw new Error(`Unknown resource: ${request.params.uri}`);
    }

    return {
      contents: [
        {
          uri: chatWidgetResource.uri,
          mimeType: "text/html+skybridge",
          text: widgetHtml,
          _meta: widgetMeta,
        },
      ],
    };
  });

  // Handle list tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [sendMessageTool],
  }));

  // Handle call tool
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== "send_chat_message") {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }

    const args = toolInputParser.parse(request.params.arguments ?? {});

    return {
      content: [
        {
          type: "text",
          text: `Message received: ${args.message}`,
        },
      ],
      structuredContent: {
        message: args.message,
        timestamp: new Date().toISOString(),
      },
      _meta: widgetMeta,
    };
  });

  return server;
}

// Session management
const sessions = new Map();

// HTTP paths
const port = Number(process.env.PORT ?? 8787);
const ssePath = "/mcp";
const postPath = "/mcp/messages";

// Handle SSE connection (GET /mcp)
async function handleSseRequest(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const server = createChatServer();
  const transport = new SSEServerTransport(postPath, res);
  const sessionId = transport.sessionId;

  sessions.set(sessionId, { server, transport });

  transport.onclose = async () => {
    sessions.delete(sessionId);
  };

  transport.onerror = (error) => {
    console.error("SSE transport error", error);
  };

  try {
    await server.connect(transport);
  } catch (error) {
    sessions.delete(sessionId);
    console.error("Failed to start SSE session", error);
    if (!res.headersSent) {
      res.writeHead(500).end("Failed to establish SSE connection");
    }
  }
}

// Handle POST message (POST /mcp/messages?sessionId=xxx)
async function handlePostMessage(req, res, url) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    res.writeHead(400).end("Missing sessionId query parameter");
    return;
  }

  const session = sessions.get(sessionId);

  if (!session) {
    res.writeHead(404).end("Unknown session");
    return;
  }

  try {
    await session.transport.handlePostMessage(req, res);
  } catch (error) {
    console.error("Failed to process message", error);
    if (!res.headersSent) {
      res.writeHead(500).end("Failed to process message");
    }
  }
}

// HTTP Server
const httpServer = createServer(async (req, res) => {
  if (!req.url) {
    res.writeHead(400).end("Missing URL");
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

  // CORS preflight
  if (req.method === "OPTIONS" && (url.pathname === ssePath || url.pathname === postPath)) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
    });
    res.end();
    return;
  }

  // Health check
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, {
      "content-type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(JSON.stringify({
      status: "running",
      server: "openai-chat-widget-mcp",
      version: "1.0.0",
      sseEndpoint: ssePath,
      postEndpoint: postPath
    }));
    return;
  }

  // SSE connection
  if (req.method === "GET" && url.pathname === ssePath) {
    await handleSseRequest(res);
    return;
  }

  // Message post
  if (req.method === "POST" && url.pathname === postPath) {
    await handlePostMessage(req, res, url);
    return;
  }

  res.writeHead(404).end("Not Found");
});

httpServer.on("clientError", (err, socket) => {
  console.error("HTTP client error", err);
  socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
});

httpServer.listen(port, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║  🚀 MCP Server Started (SSE Transport)                ║
╠════════════════════════════════════════════════════════╣
║  SSE stream: GET http://localhost:${port}${ssePath}          ║
║  Message post: POST http://localhost:${port}${postPath}?sessionId=xxx  ║
║  Health check: http://localhost:${port}                    ║
║                                                        ║
║  🔧 Development:                                       ║
║  1. Expose with ngrok:                                ║
║     ngrok http ${port}                                     ║
║                                                        ║
║  2. Add to ChatGPT:                                   ║
║     Settings → Apps & Connectors → Create Connector   ║
║     URL: https://your-ngrok-url${ssePath}                   ║
╚════════════════════════════════════════════════════════╝
  `);
});

process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down MCP server...");
  httpServer.close(() => {
    console.log("✅ Server closed");
    process.exit(0);
  });
});
