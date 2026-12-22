import {
  ArrowRight,
  CircleCheck,
  Package,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

type Step = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const STEPS: readonly Step[] = [
  {
    title: "1. Register",
    description: "Create your account in seconds",
    icon: UserRound,
  },
  {
    title: "2. List or Buy",
    description: "Post your product or find what you need",
    icon: Package,
  },
  {
    title: "3. Make Secure Payment",
    description: "Pay safely through our secure system",
    icon: ShieldCheck,
  },
  {
    title: "4. Get It Done",
    description: "Complete your transaction with confidence",
    icon: CircleCheck,
  },
];

/** "How Bechedaw Works?" four-step strip shown on the home page. */
function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10"
    >
      <h2
        id="how-it-works-heading"
        className="text-xl font-bold tracking-[-0.025em] text-ink sm:text-2xl"
      >
        How Bechedaw Works?
      </h2>

      <ol className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:gap-1">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isLast = index === STEPS.length - 1;

          return (
            <li
              key={step.title}
              className="flex flex-1 flex-col items-center gap-2 md:flex-row md:items-start md:gap-1"
            >
              <Item className="flex-1 flex-col items-center gap-3 rounded-none px-2 py-0 text-center">
                <ItemMedia className="size-16 self-center! rounded-full bg-brand/10 text-brand">
                  <Icon
                    className="size-7"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </ItemMedia>
                <ItemContent className="items-center gap-1">
                  <ItemTitle className="line-clamp-none justify-center text-base font-bold text-ink">
                    {step.title}
                  </ItemTitle>
                  <ItemDescription className="max-w-[200px] text-center! text-subtle">
                    {step.description}
                  </ItemDescription>
                </ItemContent>
              </Item>

              {!isLast && (
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 shrink-0 rotate-90 text-brand md:mt-5 md:rotate-0"
                />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export { HowItWorks };
export default HowItWorks;
