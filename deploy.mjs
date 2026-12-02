import fs from "fs";

const JWT = process.argv[2];
if (!JWT) {
  console.error("Please provide JWT");
  process.exit(1);
}

const assets = JSON.parse(fs.readFileSync("assets_payload.json", "utf8"));
const hashes = assets.map(a => a.key);

async function main() {
  console.log(`Checking ${hashes.length} hashes against Cloudflare Pages...`);
  const checkRes = await fetch("https://api.cloudflare.com/client/v4/pages/assets/check-missing", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${JWT}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ hashes })
  });
  
  const checkData = await checkRes.json();
  console.log("Check missing result:", checkData);
  
  const missingHashes = new Set(checkData.result || []);
  console.log(`Missing hashes count: ${missingHashes.size}`);
  
  if (missingHashes.size > 0) {
    const toUpload = assets.filter(a => missingHashes.has(a.key));
    console.log(`Uploading ${toUpload.length} missing assets...`);
    
    // Chunk in batches of 10 if needed
    const uploadRes = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upload", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${JWT}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(toUpload)
    });
    
    const uploadData = await uploadRes.json();
    console.log("Upload result:", uploadData);
    if (!uploadData.success) {
      throw new Error("Upload failed: " + JSON.stringify(uploadData));
    }
  }
  
  console.log("All assets are ready on Cloudflare!");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
