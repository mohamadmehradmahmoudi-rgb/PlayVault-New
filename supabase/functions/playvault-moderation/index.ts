Deno.serve((req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 204,
      headers: { "Access-Control-Allow-Methods": "POST, OPTIONS" },
    });
  }
  return new Response(JSON.stringify({
    error: "legacy_endpoint_retired",
    message: "This legacy moderation endpoint has been retired.",
  }), {
    status: 410,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
});