import React from "react";
import img from "../../files/img.png";
import img2 from "../../files/img (1).png";
import HushhTechHeader from "./hushh-tech-header/HushhTechHeader";
import HushhTechFooter from "./hushh-tech-footer/HushhTechFooter";
import HushhTechCta, { HushhTechCtaVariant } from "./hushh-tech-cta/HushhTechCta";

const playfair = { fontFamily: "'Playfair Display', serif" };

export default function Leadership() {
  return (
    <div className="bg-white text-gray-900 min-h-screen antialiased flex flex-col selection:bg-hushh-blue selection:text-white">
      <HushhTechHeader />
      <main className="flex-1 w-full max-w-md mx-auto px-6 pb-28 pt-4 lg:max-w-7xl lg:px-10 xl:px-16 lg:pt-10 lg:pb-32">
        {/* Hero Section */}
        <section className="pt-8 md:pt-16 lg:pt-20 text-center min-h-[50vh] md:min-h-[58vh] flex flex-col justify-center">
          <h1
            className="text-3xl md:text-5xl lg:text-6xl font-light text-black mb-4 md:mb-6 leading-tight tracking-tight max-w-4xl mx-auto"
            style={playfair}
          >
            Empowering Wealth Creation with{" "}
            <span className="text-hushh-blue font-medium not-italic">
              Integrity and Innovation
            </span>
          </h1>
          <p className="text-base md:text-xl text-gray-500 font-light max-w-3xl mx-auto mb-10 md:mb-12 leading-relaxed">
            We blend quantitative expertise with ethical investment practices to deliver personalized financial solutions.
          </p>
        </section>

        {/* Our Mission Section */}
        <section className="pb-12 md:pb-16 pt-4 md:pt-10 bg-ios-gray-bg">
          <div className="max-w-3xl mx-auto">
            <h2
              className="text-2xl md:text-4xl font-light text-black mb-8 text-center tracking-tight"
              style={playfair}
            >
              Our Mission
            </h2>
            <div className="bg-white p-6 md:p-10 rounded-2xl border border-gray-200/60 shadow-sm mb-12 md:mb-32">
              <p className="text-sm md:text-base text-black leading-relaxed font-light mb-6">
                At Hushh Technologies LLC, our mission is to democratize access to sophisticated investment strategies by leveraging cutting-edge 
                artificial intelligence and advanced mathematical models. We are committed to generating consistent, risk-adjusted returns while 
                maintaining the highest standards of transparency and ethical conduct.
              </p>
              <p className="text-sm md:text-base text-black leading-relaxed font-light mb-6">
                We believe that through the power of data science and machine learning, we can unlock investment opportunities that were previously 
                available only to institutional investors, making them accessible to individual investors and smaller institutions alike.
              </p>
            </div>

            <h2
              className="text-2xl md:text-4xl font-light text-black mb-8 text-center tracking-tight mt-8 md:mt-10"
              style={playfair}
            >
              Unique Approach to Investment Management
            </h2>
            <p className="text-sm md:text-base text-black leading-relaxed font-light mb-8">
              At <span className="font-medium">Hushh Technologies</span>, we combine the art of investment with the science of technology:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-16">
              <div className="bg-white p-6 rounded-2xl border border-gray-200/60">
                <h3 className="text-lg text-black mb-4 font-medium" style={playfair}>
                  Differentiation in Investment Approach
                </h3>
                <p className="text-sm text-black leading-relaxed font-light">
                  Unlike traditional funds that rely on speculative returns, Hushh combines high-frequency options income with disciplined, 
                  data-driven long-term growth. We prioritize stability, focusing on high-FCF SPX10 companies that represent the backbone of global markets.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200/60">
                <h3 className="text-lg text-black mb-4 font-medium" style={playfair}>
                  Math-Driven Decision Making
                </h3>
                <p className="text-sm text-black leading-relaxed font-light">
                  Every strategy is informed by rigorous quantitative analysis, ensuring precision and accuracy in our investment decisions.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200/60">
                <h3 className="text-lg text-black mb-4 font-medium" style={playfair}>
                  AI-Powered Insights
                </h3>
                <p className="text-sm text-black leading-relaxed font-light">
                  Leveraging the latest advancements in machine learning, we identify market inefficiencies and capitalize on opportunities in real-time.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200/60">
                <h3 className="text-lg text-black mb-4 font-medium" style={playfair}>
                  Transparency You Can Trust
                </h3>
                <p className="text-sm text-black leading-relaxed font-light">
                  Clear communication and a human-centric approach to wealth creation ensures you always understand our strategies and performance.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Leadership Team Section */}
        <section className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto">
            <h2
              className="text-2xl md:text-4xl font-light text-black mb-4 text-center tracking-tight"
              style={playfair}
            >
              Our Leadership Team
            </h2>
            <p className="text-sm md:text-base text-gray-500 font-light max-w-3xl mx-auto mb-10 md:mb-12 text-center leading-relaxed">
              At Hushh Technologies LLC, our leadership team combines expertise in technology, finance, and strategy to redefine wealth creation.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div className="bg-ios-gray-bg p-8 rounded-2xl border border-gray-200/60 text-center shadow-sm transition-transform duration-300 hover:-translate-y-1">
                <div className="w-[150px] h-[150px] rounded-full overflow-hidden mx-auto mb-6 border-[3px] border-hushh-blue">
                  <img src={img} alt="Manish Sainani" className="w-full h-full object-cover" />
                </div>
                <h3 className="text-2xl mb-2 text-black font-serif" style={playfair}>
                  Manish <span className="text-hushh-blue">Sainani</span>
                </h3>
                <p className="text-black leading-relaxed font-light mb-4 text-sm">
                  Founder & CEO
                </p>
                <p className="text-black leading-relaxed font-light text-sm">
                  With over a decade of leadership at Google, Microsoft, and Splunk, Manish brings unmatched expertise in AI, 
                  machine learning, and data-driven innovation. His vision drives Hushh's mission to empower investors with 
                  sustainable, technology-powered wealth strategies.
                </p>
              </div>

              <div className="bg-ios-gray-bg p-8 rounded-2xl border border-gray-200/60 text-center shadow-sm transition-transform duration-300 hover:-translate-y-1">
                <div className="w-[150px] h-[150px] rounded-full overflow-hidden mx-auto mb-6 border-[3px] border-hushh-blue">
                  <img src={img2} alt="Justin Donaldson" className="w-full h-full object-cover" />
                </div>
                <h3 className="text-2xl mb-2 text-black font-serif" style={playfair}>
                  Justin <span className="text-hushh-blue">Donaldson</span>
                </h3>
                <p className="text-black leading-relaxed font-light mb-4 text-sm">
                  Chief Scientist & Investment Strategist
                </p>
                <p className="text-black leading-relaxed font-light text-sm">
                  Justin leads Hushh's scientific and strategic investment approaches. As the architect behind proprietary 
                  options strategies like "Sell the Wall," he uses advanced quantitative models to deliver consistent, 
                  risk-optimized returns.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Investment Philosophy Section */}
        <section className="py-12 md:py-16 bg-ios-gray-bg">
          <div className="max-w-5xl mx-auto flex flex-col gap-6">
            {[
              {
                emoji: "💰",
                title: "Focus on Free Cash Flow",
                body: "We prioritize companies with strong, predictable free cash flow generation and healthy fundamentals. These are the engines of sustainable returns and perpetual income.",
              },
              {
                emoji: "🏢",
                title: "Long-Term Ownership",
                body: "\"We do not gamble on companies. We own the best businesses on the planet.\" Our approach is to take significant ownership stakes and hold them to compound value over decades.",
              },
              {
                emoji: "⚡",
                title: "AI-Driven Alpha & Systematic Risk Management",
                body: "We leverage proprietary algorithms, advanced mathematics, and AI to continuously extract alpha across internal, value-maximizing strategies — every second, every day. This includes monitoring volatility of varied instruments and ensuring capital preservation while generating superior yield.",
              },
              {
                emoji: "🌟",
                title: "Human Expertise x AI Synergy",
                body: "We believe in the power of human brains and beings to work well together with machines and AI systems. AI provides speed, scale, and data breadth; human insight provides deep understanding, qualitative judgment, and strategic oversight.",
              },
              {
                emoji: "📈",
                title: "Modern Infrastructure, Enhanced Value",
                body: "By building on cutting-edge automation and analytics from day one, we operate with efficiency, aiming to deliver superior risk-adjusted returns by moving beyond outdated, higher-fee models.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white p-8 md:p-12 rounded-2xl border border-gray-200/60 hover:border-hushh-blue/20 hover:shadow-sm transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <div className="text-4xl mt-1 shrink-0">{item.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-xl md:text-3xl font-medium text-black mb-4 md:mb-6 font-serif"
                      style={playfair}
                    >
                      {item.title}
                    </h3>
                    <p className="text-base md:text-xl text-gray-500 leading-relaxed font-light">
                      {item.body}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Join Us Section */}
        <section className="bg-white py-16 text-center">
          <div className="max-w-xl mx-auto px-2">
            <h2
              className="text-2xl md:text-4xl mb-6 text-black tracking-tight font-serif"
              style={playfair}
            >
              Join <span className="text-hushh-blue">Us</span>
            </h2>
            <p className="text-sm md:text-base text-gray-600 font-light mb-8 leading-relaxed">
              Whether you're an individual or an institution, Hushh Technologies LLC invites you to join us on our journey 
              to transform investment strategies through innovative technology and ethical practices.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
              <HushhTechCta
                type="button"
                variant={HushhTechCtaVariant.BLACK}
                onClick={() => { window.location.href = "/contact"; }}
              >
                Contact Us
              </HushhTechCta>
              <HushhTechCta
                type="button"
                variant={HushhTechCtaVariant.WHITE}
                onClick={() => { window.location.href = "/signUp"; }}
              >
                Sign Up Now
              </HushhTechCta>
            </div>
          </div>
        </section>
      </main>
      <HushhTechFooter />
    </div>
  );
}
