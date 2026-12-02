import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  HandHeart,
  UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const principles = [
  {
    icon: HandHeart,
    title: 'Dignity and choice',
    description:
      'People should be able to explore pathways that fit their interests, goals, and circumstances.',
  },
  {
    icon: Compass,
    title: 'Access and independence',
    description:
      'Clear information and accessible interactions can help people make informed next steps.',
  },
  {
    icon: UsersRound,
    title: 'Connection and participation',
    description:
      'Learning, work, and community opportunities are stronger when more people can take part.',
  },
]

const steps = [
  {
    icon: Compass,
    number: '01',
    title: 'Explore',
    description:
      'Browse training programmes and opportunities in one place.',
  },
  {
    icon: BookOpenCheck,
    number: '02',
    title: 'Build',
    description:
      'Create a profile and, as the platform grows, record skills and work.',
  },
  {
    icon: UsersRound,
    number: '03',
    title: 'Connect',
    description:
      'Apply for programmes and discover ways to share your skills.',
  },
]

function About() {
  return (
    <>
      <section className="overflow-hidden bg-[#49316F] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-18 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-purple-50">
              <HandHeart aria-hidden="true" size={17} />
              About AbilityConnect
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              More pathways. More possibilities.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-purple-100">
              AbilityConnect is a digital skills and opportunities platform
              designed to help people with disabilities explore training,
              discover opportunities, and share what they can do.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/opportunities"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#168C83] px-5 py-3 font-semibold text-white hover:bg-[#11766f]"
              >
                Explore opportunities
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/50 px-5 py-3 font-semibold text-white hover:bg-white/10"
              >
                Contact us
              </Link>
            </div>
          </div>

          <figure className="relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl">
            <img
              src="/images/download%20(7).jpg"
              alt="A wheelchair tennis player prepares to return a shot on court."
              className="aspect-[4/3] w-full object-cover"
              fetchPriority="high"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-6 pt-16 text-base font-semibold leading-6 text-white sm:px-8">
              Access and participation create room for people to pursue what
              matters to them.
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        aria-labelledby="purpose-heading"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
              Our purpose
            </p>
            <h2
              id="purpose-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
            >
              Opportunity should be easier to find.
            </h2>
          </div>
          <div className="space-y-5 text-lg leading-8 text-slate-600">
            <p>
              Skills, training, and work opportunities can be difficult to
              navigate when information is scattered or inaccessible.
              AbilityConnect brings these pathways together in a welcoming
              starting point.
            </p>
            <p>
              The platform is being developed to support exploration and
              connection—not to define what a person can achieve. Each person
              chooses the goals and next steps that work for them.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="principles-heading"
        className="bg-[#f5f6fa]"
      >
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
              What guides us
            </p>
            <h2
              id="principles-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
            >
              Inclusion in the details
            </h2>
            <p className="mt-4 text-lg leading-7 text-slate-600">
              Accessibility, independence, and respect should shape every part
              of the experience.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-purple-50 text-[#49316F]">
                  <Icon aria-hidden="true" size={24} />
                </span>
                <h3 className="mt-5 text-xl font-bold text-[#49316F]">
                  {title}
                </h3>
                <p className="mt-3 leading-7 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="journey-heading"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
            A connected journey
          </p>
          <h2
            id="journey-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
          >
            Start where you are
          </h2>
          <p className="mt-4 text-lg leading-7 text-slate-600">
            There is no single route to learning, work, or independence.
          </p>
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, number, title, description }) => (
            <li
              key={number}
              className="rounded-2xl border border-slate-200 p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-xl bg-teal-50 text-[#11766f]">
                  <Icon aria-hidden="true" size={24} />
                </span>
                <span className="text-sm font-bold tracking-wider text-slate-500">
                  {number}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-[#49316F]">
                {title}
              </h3>
              <p className="mt-3 leading-7 text-slate-600">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-purple-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-2 md:items-center md:py-16">
          <div>
            <h2 className="text-2xl font-bold text-[#49316F] sm:text-3xl">
              Inspired by inclusion in Zimbabwe
            </h2>
            <p className="mt-4 leading-7 text-slate-700">
              AbilityConnect is inspired by the inclusion and empowerment work
              of organizations such as the Jairos Jiri Association. It is an
              independent digital project and is not an official Jairos Jiri
              Association website or service.
            </p>
          </div>
          <div className="rounded-2xl border border-purple-200 bg-white p-6 sm:p-7">
            <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
              Our tagline
            </p>
            <p className="mt-3 text-2xl font-bold leading-snug text-[#49316F]">
              Empowering Abilities.
              <br />
              Connecting Opportunities.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#49316F] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Find a next step that works for you.
            </h2>
            <p className="mt-3 leading-7 text-purple-100">
              Explore training and opportunities, or get in touch with the
              AbilityConnect team.
            </p>
          </div>
          <Link
            to="/opportunities"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#168C83] px-5 py-3 font-semibold text-white hover:bg-[#11766f]"
          >
            Browse opportunities
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}

export default About
