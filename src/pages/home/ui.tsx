/**
 * Home Page — UI / Presentation
 * Follows the same design language as onboarding steps 1-8,
 * profile page, login/signup — Playfair Display headings,
 * font-medium weight.
 *
 * Responsive for PC (md/lg) while preserving max-w-md on mobile.
 */
import { useHomeLogic } from "./logic";
import HushhTechHeader from "../../components/hushh-tech-header/HushhTechHeader";
import HushhTechFooter, {
  HushhFooterTab,
} from "../../components/hushh-tech-footer/HushhTechFooter";
import HushhTechCta, {
  HushhTechCtaVariant,
} from "../../components/hushh-tech-cta/HushhTechCta";

/* ── Consistent heading style (same as onboarding/profile) ── */
const playfair = { fontFamily: "'Playfair Display', serif" };

export default function HomePage() {
  const { session, primaryCTA, onNavigate } = useHomeLogic();

  return (
    <div
      data-page="home"
      className="bg-white antialiased text-gray-900 min-h-screen flex flex-col relative selection:bg-hushh-blue selection:text-white"
    >
      {/* ═══ Header (fixed to top with ticker) ═══ */}
      <HushhTechHeader />

      {/* ═══ Main Content — responsive max-w ═══ */}
      <main className="flex-1 px-6 pb-32 flex flex-col gap-12 pt-4 md:pt-12 max-w-md md:max-w-4xl lg:max-w-5xl mx-auto w-full">

        {/* ── Hero ── */}
        <section className="py-4 md:py-10">
          <div className="inline-block px-3 py-1 mb-5 md:mb-8 border border-hushh-blue/20 rounded-full bg-hushh-blue/5">
            <span className="text-[10px] md:text-xs tracking-widest uppercase font-medium text-hushh-blue flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-hushh-blue rounded-full" />
              AI-Powered Investing
            </span>
          </div>
          <h1
            className="text-[2.75rem] md:text-6xl lg:text-[5.5rem] leading-[1.1] font-normal text-black tracking-tight font-serif"
            style={playfair}
          >
            Investing in <br className="md:hidden" /> the{" "}
            <span className="text-gray-400 italic font-light">Future.</span>
          </h1>
          <p className="text-gray-500 text-sm md:text-lg font-light mt-3 md:mt-6 leading-relaxed max-w-sm md:max-w-2xl">
            The world's first AI-powered Berkshire Hathaway. Merging rigorous
            data science with human wisdom.
          </p>
        </section>

        {/* ── Feature Cards (AI-Powered / Human-Led) ── */}
        <section className="grid grid-cols-2 md:grid-cols-2 gap-4 md:gap-8">
          <div className="bg-ios-gray-bg p-5 md:p-8 rounded-2xl md:rounded-3xl border border-gray-200/60 flex flex-col justify-between min-h-[180px] md:min-h-[220px] hover:border-hushh-blue/30 transition-colors">
            <span className="material-symbols-outlined thin-icon text-3xl md:text-5xl mb-4 md:mb-8 text-hushh-blue">
              neurology
            </span>
            <div>
              <h3
                className="text-lg md:text-2xl font-medium mb-1 md:mb-2 font-serif"
                style={playfair}
              >
                AI-Powered
              </h3>
              <p className="text-xs md:text-sm text-gray-500 font-light leading-relaxed">
                Institutional analytics processing millions of signals.
              </p>
            </div>
          </div>
          <div className="bg-ios-gray-bg p-5 md:p-8 rounded-2xl md:rounded-3xl border border-gray-200/60 flex flex-col justify-between min-h-[180px] md:min-h-[220px] hover:border-hushh-blue/30 transition-colors">
            <span className="material-symbols-outlined thin-icon text-3xl md:text-5xl mb-4 md:mb-8 text-ios-dark">
              supervised_user_circle
            </span>
            <div>
              <h3
                className="text-lg md:text-2xl font-medium mb-1 md:mb-2 font-serif"
                style={playfair}
              >
                Human-Led
              </h3>
              <p className="text-xs md:text-sm text-gray-500 font-light leading-relaxed">
                Seasoned oversight ensuring long-term strategic vision.
              </p>
            </div>
          </div>
        </section>

        {/* ── Primary CTAs ── */}
        <section className="flex flex-col md:flex-row gap-3 md:gap-5 mt-2">
          <HushhTechCta
            onClick={primaryCTA.action}
            disabled={primaryCTA.loading}
            variant={HushhTechCtaVariant.BLACK}
            className="md:w-auto md:px-10 md:h-16 md:text-base rounded-2xl"
          >
            {primaryCTA.text}
            <span className="material-symbols-outlined thin-icon text-lg md:text-xl">arrow_forward</span>
          </HushhTechCta>
          <HushhTechCta
            onClick={() => onNavigate("/discover-fund-a")}
            variant={HushhTechCtaVariant.WHITE}
            className="md:w-auto md:px-10 md:h-16 md:text-base rounded-2xl"
          >
            Discover Fund A
          </HushhTechCta>
        </section>

        {/* ── Trust strip ── */}
        <section className="border-t border-b border-gray-100 py-5 md:py-8 flex justify-center items-center gap-6 md:gap-12 mt-6">
          <div className="flex items-center gap-2 md:gap-3">
            <span className="material-symbols-outlined thin-icon text-lg md:text-2xl text-ios-green">
              verified_user
            </span>
            <span className="text-[10px] md:text-xs font-medium tracking-widest uppercase text-gray-400">
              SEC Registered
            </span>
          </div>
          <div className="w-1 h-1 bg-gray-300 rounded-full" />
          <div className="flex items-center gap-2 md:gap-3">
            <span className="material-symbols-outlined thin-icon text-lg md:text-2xl text-hushh-blue">
              lock
            </span>
            <span className="text-[10px] md:text-xs font-medium tracking-widest uppercase text-gray-400">
              Bank Level Security
            </span>
          </div>
        </section>

        {/* ── The Hushh Advantage ── */}
        <section className="md:mt-8">
          <div className="text-center md:text-left">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-gray-400 mb-2 font-medium">Why Hushh</p>
            <h2
              className="text-2xl md:text-4xl font-medium mb-8 md:mb-12 tracking-tight font-serif"
              style={playfair}
            >
              The Hushh Advantage
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8">
            {[
              { icon: "analytics", color: "text-hushh-blue", bg: "bg-hushh-blue/10", title: "Data Driven", desc: "Decisions based on facts, not emotions." },
              { icon: "savings", color: "text-ios-green", bg: "bg-ios-green/10", title: "Low Fees", desc: "More of your returns stay in your pocket." },
              { icon: "workspace_premium", color: "text-ios-yellow", bg: "bg-ios-yellow/10", title: "Expert Vetted", desc: "Top-tier financial minds at work." },
              { icon: "autorenew", color: "text-hushh-blue", bg: "bg-hushh-blue/10", title: "Automated", desc: "Set it and forget it peace of mind." },
            ].map((item) => (
              <div key={item.icon} className="flex flex-col items-center md:items-start text-center md:text-left gap-3 md:gap-4">
                <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full border border-gray-200/60 flex items-center justify-center ${item.bg}`}>
                  <span className={`material-symbols-outlined thin-icon md:text-3xl ${item.color}`}>{item.icon}</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm md:text-lg mb-1">{item.title}</h4>
                  <p className="text-[11px] md:text-sm text-gray-500 font-light max-w-[120px] md:max-w-none mx-auto md:mx-0">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Fund A Card ── */}
        <section className="relative mt-4 md:mt-12">
          <div className="bg-ios-dark text-white p-8 md:p-12 rounded-2xl md:rounded-[2rem] relative overflow-hidden shadow-2xl">
            {/* Glow effects — Apple blue accent */}
            <div className="absolute -top-10 -right-10 w-40 md:w-72 h-40 md:h-72 bg-hushh-blue/15 rounded-full blur-3xl md:blur-[80px]" />
            <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-hushh-blue/5 to-transparent" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-12">
              <div className="flex-1">
                <div className="flex justify-between items-start md:items-center md:justify-start md:gap-6 mb-4 md:mb-8">
                  <div>
                    <span className="text-[10px] md:text-xs font-medium tracking-widest uppercase text-white/50 mb-1 block">
                      Flagship Product
                    </span>
                    <h2
                      className="text-3xl md:text-5xl font-medium font-serif"
                      style={playfair}
                    >
                      Fund A
                    </h2>
                  </div>
                  <span className="bg-hushh-blue/20 backdrop-blur-md px-3 py-1 md:px-4 md:py-2 rounded-full text-[10px] md:text-xs font-medium uppercase tracking-wider border border-hushh-blue/30 text-hushh-blue self-start mt-1 md:mt-0">
                    High Growth
                  </span>
                </div>

                <div className="space-y-4 md:space-y-0 md:flex md:gap-16 my-2">
                  <div>
                    <span className="text-xs md:text-sm text-white/50 block mb-1 md:mb-2">Target Net IRR</span>
                    <span className="text-[48px] md:text-[64px] font-serif font-light tracking-tighter text-ios-green leading-none" style={playfair}>
                      18-23%
                    </span>
                  </div>
                  <div>
                    <span className="text-xs md:text-sm text-white/50 block mb-1 md:mb-2">Inception Year</span>
                    <span className="font-serif text-[36px] md:text-[48px] leading-none text-white/90" style={playfair}>2024</span>
                  </div>
                </div>
              </div>

              <div
                className="pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/10 md:pl-12 flex md:flex-col items-center md:items-start justify-between md:justify-center group cursor-pointer"
                onClick={() => onNavigate("/discover-fund-a")}
                role="button"
                tabIndex={0}
                aria-label="View performance details"
                onKeyDown={(e) => { if (e.key === 'Enter') onNavigate("/discover-fund-a"); }}
              >
                <span className="text-xs md:text-sm font-medium tracking-wide uppercase text-hushh-blue mb-0 md:mb-3">
                  Performance Details
                </span>
                <span className="material-symbols-outlined thin-icon text-sm md:text-2xl text-hushh-blue group-hover:translate-x-2 transition-transform">
                  arrow_forward
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Feature Grid ── */}
        <section className="md:mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { icon: "rocket_launch", color: "text-hushh-blue", title: "High Growth", desc: "Accelerated returns strategy" },
              { icon: "pie_chart", color: "text-ios-yellow", title: "Diversified", desc: "Multi-sector allocation" },
              { icon: "trending_up", color: "text-ios-green", title: "Liquid", desc: "Quarterly redemption windows" },
              { icon: "security", color: "text-hushh-blue", title: "Secure", desc: "Regulated custodian assets" },
            ].map((item) => (
              <div key={item.icon} className="bg-ios-gray-bg border border-gray-200/60 p-4 md:p-6 rounded-2xl md:rounded-3xl hover:border-hushh-blue/30 hover:shadow-sm transition-all">
                <span className={`material-symbols-outlined thin-icon ${item.color} mb-2 md:mb-4 md:text-3xl`}>
                  {item.icon}
                </span>
                <h5 className="font-medium text-sm md:text-base mb-1">{item.title}</h5>
                <p className="text-[10px] md:text-xs text-gray-500 font-light leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Bottom CTAs ── */}
        <section className="flex flex-col md:flex-row md:justify-center gap-3 py-6 md:py-16">
          <HushhTechCta
            onClick={() => onNavigate("/discover-fund-a")}
            variant={HushhTechCtaVariant.BLACK}
            className="md:w-auto md:px-10 md:h-16 md:text-base rounded-2xl"
          >
            Explore Our Approach
            <span className="material-symbols-outlined thin-icon text-lg md:text-xl">arrow_right_alt</span>
          </HushhTechCta>
          <HushhTechCta
            onClick={() => onNavigate("/community")}
            variant={HushhTechCtaVariant.WHITE}
            className="md:w-auto md:px-10 md:h-16 md:text-base rounded-2xl"
          >
            Learn More
          </HushhTechCta>
        </section>

        {/* ── Disclaimer ── */}
        <footer className="mb-8 md:mb-16">
          <p
            className="text-[10px] md:text-xs text-gray-400 text-center leading-relaxed italic max-w-xs md:max-w-3xl mx-auto font-serif"
            style={playfair}
          >
            Investing involves risk, including possible loss of principal. Past
            performance does not guarantee future results. Hushh Technologies is
            an SEC registered investment advisor.
          </p>
        </footer>
      </main>

      {/* ═══ Footer Nav ═══ */}
      <div className="md:hidden">
        <HushhTechFooter activeTab={HushhFooterTab.HOME} />
      </div>
    </div>
  );
}
