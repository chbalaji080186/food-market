import Link from 'next/link';
import { BANNER_PHOTOS, bannerUrl } from '@/lib/images';

// The main photo is in /public/banners. The others are in BANNER_PHOTOS (lib/images.ts).

/** Opening of the home page: fresh produce first, the grocery-list service beside it. */
export default function HomeBanners() {
  return (
    <section className="container-site pt-4 sm:pt-6" aria-label="Start shopping">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="relative flex min-h-[300px] overflow-hidden rounded-2xl bg-[#c6e2d0] sm:min-h-[360px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banners/fresh-produce.jpg"
            alt=""
            width={1376}
            height={768}
            fetchPriority="high"
            className="absolute bottom-0 right-0 h-[58%] w-full object-cover object-[92%_78%] sm:h-full sm:object-[100%_70%]"
          />
          <div className="absolute inset-x-0 top-[42%] h-16 bg-gradient-to-b from-[#c6e2d0] to-transparent sm:hidden" />
          <div className="relative z-10 flex max-w-[30rem] flex-col items-start p-5 sm:justify-center sm:p-9">
            <h1 className="text-[28px] leading-[1.08] sm:max-w-[11ch] sm:text-[44px] sm:leading-[1.02]">Fresh vegetables and fruits</h1>
            <p className="mt-2 max-w-[17rem] text-ink/80 sm:mt-3 sm:text-lg">Hand-sorted and delivered the same day.</p>
            <Link href="/category/vegetables/" className="btn-primary mt-4 px-5 sm:mt-6 sm:text-lg">Shop vegetables</Link>
          </div>
        </div>

        <div className="flex overflow-hidden rounded-2xl bg-navy-900 text-white lg:flex-col">
          <div className="flex flex-1 flex-col items-start justify-center p-5 lg:p-6">
            <h2 className="text-[21px] leading-tight sm:text-2xl">Send us your grocery list</h2>
            <p className="mt-1.5 text-white/80">Upload a photo. We pack everything and call you to confirm.</p>
            <Link href="/upload-list/" className="btn-accent mt-4">Upload a list</Link>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bannerUrl(BANNER_PHOTOS.groceryList.src, 900)}
            alt=""
            width={900}
            height={600}
            className="w-[34%] object-cover object-[42%_50%] sm:w-[45%] lg:order-first lg:h-[150px] lg:w-full lg:object-[50%_38%]"
          />
        </div>
      </div>
    </section>
  );
}

/** Wide photo band between aisles. `blend` tints a photo that has a white background. */
export function AisleBanner({ image, tint, blend, title, text, href, cta }: { image: string; tint: string; blend?: boolean; title: string; text: string; href: string; cta: string }) {
  return (
    <section className="container-site mt-12 sm:mt-16">
      <div className="relative flex min-h-[200px] items-center overflow-hidden rounded-2xl" style={{ background: tint }}>
        <div className="absolute inset-y-0 right-0 w-[52%] sm:w-[56%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bannerUrl(image)} alt="" width={1000} height={667} loading="lazy" className={`h-full w-full object-cover object-[62%_50%] ${blend ? 'mix-blend-multiply' : ''}`} />
          <div className="absolute inset-y-0 left-0 w-2/5" style={{ background: `linear-gradient(90deg, ${tint}, ${tint}00)` }} />
        </div>
        <div className="relative z-10 max-w-[12.5rem] py-5 pl-5 sm:max-w-[26rem] sm:p-9">
          <h2 className="text-[22px] leading-tight sm:text-[30px]">{title}</h2>
          <p className="mt-1.5 text-ink/80">{text}</p>
          <Link href={href} className="btn mt-4 bg-white text-ink hover:bg-mist">{cta}</Link>
        </div>
      </div>
    </section>
  );
}
