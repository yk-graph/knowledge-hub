import { cn } from 'cn'
import { getImageProps } from 'next/image'

export type PhotoName = 'hero' | 'ask' | 'create' | 'improve' | 'posts' | 'contact'

export function Photo({
  name,
  sizes,
  eager = false,
  className,
}: {
  name: PhotoName
  sizes: string
  eager?: boolean
  className?: string
}) {
  const common = { alt: '', fill: true, sizes }
  const { props: laptop } = getImageProps({
    ...common,
    src: `/images/introduction/${name}.webp`,
  })
  const { props: phone } = getImageProps({
    ...common,
    src: `/images/introduction/${name}-phone.webp`,
  })

  return (
    <picture>
      <source media="(min-width: 48rem)" srcSet={laptop.srcSet} sizes={sizes} />
      <img
        {...phone}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        className={cn('object-cover', className)}
      />
    </picture>
  )
}
