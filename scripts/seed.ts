import { hash } from "bcryptjs";
import { MongoClient } from "mongodb";
import { randomUUID } from "crypto";
import "./load-env";

async function main() {
  const client = await new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017").connect();
  const db = client.db(process.env.MONGODB_DB || "huntinglords");
  const email = (process.env.ADMIN_EMAIL || "admin@huntinglords.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password || /^(ChangeThisNow!|CHANGE_ME|replace-with)/i.test(password) || password.length < 14) {
    throw new Error("Set ADMIN_PASSWORD to a unique value of at least 14 characters before running db:seed.");
  }
  await db.collection("users").updateOne({ email }, { $set: { name: "Huntinglords Editor", passwordHash: await hash(password, 12), updatedAt: new Date() }, $setOnInsert: { id: randomUUID(), email, createdAt: new Date() } }, { upsert: true });
  for (const [name, slug, description] of [["Deer Recovery","deer-recovery","Blood tracking, hit signs, wait time and recovery procedure."],["Tracking Gear","tracking-gear","Lights, headlamps, apps and field kits."],["Rifle Carry","rifle-carry","Hands-free carry, hardware and rifle security."],["Field Tests","field-tests","Transparent, practical product evaluations."]]) await db.collection("categories").updateOne({ slug }, { $setOnInsert: { id: randomUUID(), name, slug, description, indexable: true } }, { upsert: true });
  await Promise.all([db.collection("users").createIndex({email:1},{unique:true}),db.collection("posts").createIndex({slug:1},{unique:true}),db.collection("pages").createIndex({slug:1},{unique:true}),db.collection("categories").createIndex({slug:1},{unique:true}),db.collection("site_settings").createIndex({key:1},{unique:true}),db.collection("sessions").createIndex({expiresAt:1},{expireAfterSeconds:0})]);
  console.log(`MongoDB seed complete. Admin: ${email}`);
  await client.close();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
