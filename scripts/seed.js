import mongoose from "mongoose";
import dns from "node:dns";
import { readFile } from "node:fs/promises";
import config from "../config/config.js";
import Project from "../server/models/project.model.js";
import Education from "../server/models/education.model.js";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
try {
  await mongoose.connect(config.mongoUri);
  const data = JSON.parse(await readFile(new URL("./portfolio-data.json", import.meta.url), "utf8"));
  for (const [Model, records] of [[Project, data.projects], [Education, data.educations]]) {
    for (const record of records) {
      // Never overwrite existing records; import each original card only if its title is absent.
      const result = await Model.updateOne({ title: record.title }, { $setOnInsert: record }, { upsert: true, runValidators: true });
      console.log(`${result.upsertedCount ? "Imported" : "Already exists"}: ${record.title}`);
    }
  }
} catch (err) { console.error(err.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
