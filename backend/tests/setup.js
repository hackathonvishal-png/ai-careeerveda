// Test bootstrap.
//
// test-env.js seeds the variables BEFORE anything imports src/config/env.js,
// which validates and exits on failure at module load. A value already set in
// the real environment wins; the file only supplies throwaway fallbacks so the
// suites run on a fresh checkout (CI) as well as a developer's machine.

import "./test-env.js";

import {beforeAll, afterAll, afterEach} from "vitest";
import {MongoMemoryServer} from "mongodb-memory-server";
import mongoose from "mongoose";

let memoryServer;

beforeAll(async () => {
  // An in-memory server rather than a shared test database: suites can drop
  // collections freely without any chance of pointing at real data.
  memoryServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = memoryServer.getUri();

  const {connectDatabase} = await import("../src/config/database.js");
  await connectDatabase(process.env.MONGODB_URI);
});

// Between tests, empty every collection but keep the indexes. Dropping the
// database instead would discard unique indexes, and the tests that assert
// duplicate-key behaviour would then silently pass for the wrong reason.
afterEach(async () => {
  const {collections} = mongoose.connection;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.close();
  if (memoryServer) await memoryServer.stop();
});
