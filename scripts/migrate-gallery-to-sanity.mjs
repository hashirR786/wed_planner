import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { createClient } from '@sanity/client'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const token = process.env.SANITY_API_TOKEN
if (!token) {
  console.error('Error: SANITY_API_TOKEN environment variable is required.')
  console.error('Create an Editor token at https://www.sanity.io/manage -> Project x7fb7njo -> API -> Tokens')
  console.error('Then run in PowerShell:')
  console.error('  $env:SANITY_API_TOKEN="your-token-here"; node scripts/migrate-gallery-to-sanity.mjs')
  process.exit(1)
}

const client = createClient({
  projectId: 'x7fb7njo',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
})

const portfolioPath = path.join(rootDir, 'src', 'config', 'generated_portfolio.json')
const portfolioItems = JSON.parse(fs.readFileSync(portfolioPath, 'utf8'))

async function main() {
  console.log(`Found ${portfolioItems.length} portfolio items to upload to Sanity...`)

  const existingDoc = await client.fetch(`*[_type == "gallery"][0]{ _id, title, images }`)
  const existingImages = Array.isArray(existingDoc?.images) ? existingDoc.images : []

  const uploadedImages = []

  for (let i = 0; i < portfolioItems.length; i++) {
    const item = portfolioItems[i]
    const relativePath = item.image.replace(/^\/+/, '')
    const fullPath = path.join(rootDir, 'public', relativePath)

    if (!fs.existsSync(fullPath)) {
      console.warn(`[${i + 1}/${portfolioItems.length}] Skipping missing file: ${fullPath}`)
      continue
    }

    console.log(`[${i + 1}/${portfolioItems.length}] Uploading ${relativePath} (${item.category})...`)
    const asset = await client.assets.upload('image', fs.createReadStream(fullPath), {
      filename: path.basename(fullPath),
    })

    uploadedImages.push({
      _type: 'image',
      _key: crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      alt: item.title,
      category: item.category,
      asset: {
        _type: 'reference',
        _ref: asset._id,
      },
    })
  }

  const combinedImages = [...existingImages, ...uploadedImages]

  if (existingDoc?._id) {
    console.log(`Updating existing gallery document (${existingDoc._id}) with ${combinedImages.length} total photos...`)
    await client
      .patch(existingDoc._id)
      .set({ images: combinedImages })
      .commit()
  } else {
    console.log(`Creating new gallery document with ${combinedImages.length} photos...`)
    await client.create({
      _type: 'gallery',
      title: 'Main Portfolio Gallery',
      images: combinedImages,
    })
  }

  console.log('Migration complete! Check your Sanity Studio: https://united-stories-by-arun.sanity.studio/')
}

main().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
