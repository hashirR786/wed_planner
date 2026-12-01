import { useEffect, useState } from 'react'
import { sanityClient, urlFor } from '../lib/sanity'
import { siteConfig } from '../config/siteConfig'
import { getAssetUrl } from '../utils/asset'

export interface GalleryItem {
  id: string
  title: string
  category: string
  imageUrl: string
}

interface SanityGalleryImage {
  _key: string
  alt?: string
  category?: string
  asset?: {
    _ref: string
    _type: string
  }
}

const fallbackPortfolioItems: GalleryItem[] = siteConfig.portfolio.map((item) => ({
  id: item.id,
  title: item.title,
  category: item.category,
  imageUrl: getAssetUrl(item.image),
}))

export function useGallery() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    sanityClient
      .fetch<SanityGalleryImage[] | null>(
        `*[_type == "gallery"][0].images[]{ _key, alt, category, asset }`
      )
      .then((data) => {
        if (!isMounted) return

        const validSanityItems = (data ?? [])
          .filter((img) => img?.asset?._ref)
          .map((img) => ({
            id: img._key,
            title: img.alt || 'United Stories by Arun',
            category: img.category || 'Couples',
            imageUrl: urlFor(img).width(1000).auto('format').quality(82).url(),
          }))

        setItems(validSanityItems.length > 0 ? validSanityItems : fallbackPortfolioItems)
      })
      .catch((err) => {
        console.error('Failed to load gallery from Sanity, using fallback:', err)
        if (!isMounted) return
        setItems(fallbackPortfolioItems)
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  return { items, loading }
}
