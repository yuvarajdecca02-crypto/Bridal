import Link from 'next/link';

const features = [
  {
    title: 'Verified Artists',
    description: "Browse portfolios and reviews from Hyderabad's top bridal makeup artists.",
  },
  {
    title: 'Easy Booking',
    description: 'Pick a service and an open slot, and confirm your booking in minutes.',
  },
  {
    title: 'Real Reviews',
    description: 'See ratings and feedback from real brides before you book.',
  },
];

export default function Home() {
  return (
    <div>
      <section className="flex flex-col items-center gap-6 py-16 text-center">
        <span className="rounded-full bg-blush-100 px-4 py-1 text-sm font-medium text-blush-700">
          Hyderabad&apos;s Bridal Beauty Marketplace
        </span>
        <h1 className="font-display max-w-2xl text-4xl leading-tight text-blush-900 sm:text-5xl">
          Book premium, personalized bridal makeup artists
        </h1>
        <p className="max-w-xl text-blush-900/70">
          Discover trusted bridal makeup artists in Hyderabad, view their portfolios, and book your
          big-day look with confidence.
        </p>
        <div className="flex gap-4">
          <Link
            href="/artists"
            className="rounded-full bg-blush-600 px-6 py-3 font-medium text-white hover:bg-blush-700"
          >
            Find an Artist
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-blush-300 px-6 py-3 font-medium text-blush-700 hover:bg-blush-50"
          >
            Join as an Artist
          </Link>
        </div>
      </section>

      <section className="grid gap-6 py-12 sm:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-blush-100 bg-white p-6 shadow-sm">
            <h3 className="font-display text-xl text-blush-800">{feature.title}</h3>
            <p className="mt-2 text-sm text-blush-900/70">{feature.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
