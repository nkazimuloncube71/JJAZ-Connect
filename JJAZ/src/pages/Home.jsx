import {
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  HandHeart,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const pathways = [
  {
    icon: BookOpenCheck,
    title: 'Build your skills',
    description:
      'Explore learning and training that helps you grow at your own pace.',
    to: '/skills-training',
    action: 'Explore training',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Find opportunities',
    description:
      'Discover programmes and pathways that can help you take your next step.',
    to: '/opportunities',
    action: 'Browse opportunities',
  },
  {
    icon: ShoppingBasket,
    title: 'Share your work',
    description:
      'Showcase your creations and connect with people who value your craft.',
    to: '/marketplace',
    action: 'Visit the marketplace',
  },
]

function Home() {
  return (
    <>
      <section className="overflow-hidden bg-[#49316F] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-purple-50">
              <Sparkles aria-hidden="true" size={16} />
              A place to learn, grow, and connect
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Empowering Abilities. Connecting Opportunities.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-purple-100">
              Your skills and ambitions deserve room to grow. Find inclusive
              training, explore opportunities, and share what you can do.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/opportunities"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#168C83] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#11766f]"
              >
                Explore opportunities
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link
                to="/about-us"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/50 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Learn about us
              </Link>
            </div>
            <p className="mt-6 text-sm text-purple-100">
              Designed around access, choice, and individual strengths.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-8 top-12 size-32 rounded-full bg-[#168C83]/40 blur-2xl" />
            <figure className="relative overflow-hidden rounded-3xl shadow-2xl">
              <img
                src="/images/inclusive-football.jpg"
                alt="Athletes play football outdoors; the player in front uses forearm crutches."
                className="aspect-[4/3] w-full object-cover"
                fetchPriority="high"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-6 pt-16 text-white sm:px-8">
                <p className="text-sm font-semibold text-teal-200">
                  Ability in action
                </p>
                <p className="mt-1 text-xl font-bold sm:text-2xl">
                  Everyone deserves the chance to take part.
                </p>
              </figcaption>
              <span className="absolute right-5 top-5 grid size-12 place-items-center rounded-2xl bg-white text-[#168C83] shadow-lg">
                <HandHeart aria-hidden="true" size={25} />
              </span>
            </figure>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="pathways-heading"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
            Find your way forward
          </p>
          <h2
            id="pathways-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
          >
            Opportunities shaped around you
          </h2>
          <p className="mt-4 text-lg leading-7 text-slate-600">
            Whether you are learning, looking for work, or building something
            of your own, there is more than one way to move forward.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {pathways.map(({ icon: Icon, title, description, to, action }) => (
            <article
              key={title}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-purple-50 text-[#49316F]">
                <Icon aria-hidden="true" size={24} />
              </span>
              <h3 className="mt-5 text-xl font-bold text-[#49316F]">{title}</h3>
              <p className="mt-3 flex-1 leading-7 text-slate-600">
                {description}
              </p>
              <Link
                to={to}
                className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-[#11766f] hover:text-[#49316F]"
              >
                {action}
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="inclusion-heading"
        className="bg-[#f5f6fa]"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2">
          <div className="max-w-xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#168C83]">
              Access creates opportunity
            </p>
            <h2
              id="inclusion-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-[#49316F] sm:text-4xl"
            >
              Ability takes many forms.
            </h2>
            <p className="mt-4 text-lg leading-7 text-slate-600">
              Inclusion means making space for people to learn, contribute,
              create, and participate in ways that work for them.
            </p>
            <Link
              to="/success-stories"
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-[#11766f] hover:text-[#49316F]"
            >
              Discover stories
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <figure className="overflow-hidden rounded-3xl bg-white shadow-lg">
            <img
              src="/images/download%20(7).jpg"
              alt="A wheelchair tennis player prepares to return a shot on court."
              className="aspect-[4/3] w-full object-cover"
              loading="lazy"
            />
            <figcaption className="px-5 py-4 text-sm leading-6 text-slate-600 sm:px-6">
              Participation and opportunity can take many different forms.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-[#f5f6fa]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[#49316F] sm:text-3xl">
              Your abilities can take you further.
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              Create a profile to keep track of your interests, skills, and
              applications as the platform grows.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#49316F] px-5 py-3 font-semibold text-white hover:bg-[#392456]"
          >
            Create an account
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}

export default Home
