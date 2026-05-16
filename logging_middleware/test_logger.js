const { Log } = require("./logger");

async function test() {
  console.log("Testing logger...");
  
  await Log("frontend", "info", "middleware", "Logger initialized successfully");
  await Log("frontend", "debug", "api", "Testing API connection");
  await Log("frontend", "error", "component", "Test error log");
  
  console.log("Done!");
}

test();