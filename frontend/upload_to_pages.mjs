import fs from "fs";

async function upload(jwt) {
  const assets = JSON.parse(fs.readFileSync("../assets_payload.json", "utf-8"));
  const hashes = assets.map(a => a.key);

  console.log(`Checking ${hashes.length} hashes against Cloudflare asset store...`);
  const checkRes = await fetch("https://api.cloudflare.com/client/v4/pages/assets/check-missing", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwt}`
    },
    body: JSON.stringify({ hashes })
  });
  const checkData = await checkRes.json();
  console.log("Check missing response:", JSON.stringify(checkData));

  const missingHashes = checkData.result || [];
  const toUpload = assets.filter(a => missingHashes.includes(a.key));

  if (toUpload.length > 0) {
    console.log(`Uploading ${toUpload.length} missing assets...`);
    const uploadRes = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`
      },
      body: JSON.stringify(toUpload)
    });
    const uploadData = await uploadRes.json();
    console.log("Upload response:", JSON.stringify(uploadData));
  } else {
    console.log("All assets already uploaded!");
  }

  console.log("Upserting hashes...");
  const upsertRes = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upsert-hashes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwt}`
    },
    body: JSON.stringify({ hashes })
  });
  const upsertData = await upsertRes.json();
  console.log("Upsert response:", JSON.stringify(upsertData));
  console.log("Asset upload workflow complete!");
}

const jwt = process.env.CF_PAGES_UPLOAD_JWT;
if (!jwt) throw new Error("Missing CF_PAGES_UPLOAD_JWT");
upload(jwt).catch(console.error);
