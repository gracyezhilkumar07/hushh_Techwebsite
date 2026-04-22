/**
 * Community List — UI / Presentation (Revamped)
 * Apple iOS colors, Playfair Display headings, proper English capitalization.
 * Matches Home + Fund A design language.
 * Logic stays in logic.ts — zero data here.
 */
import { Link } from "react-router-dom";
import { useCommunityListLogic } from "./logic";
import HushhTechBackHeader from "../../components/hushh-tech-back-header/HushhTechBackHeader";
import HushhTechFooter, {
  HushhFooterTab,
} from "../../components/hushh-tech-footer/HushhTechFooter";
import NDARequestModal from "../../components/NDARequestModal";
import NDADocumentModal from "../../components/NDADocumentModal";

/* ── Playfair heading style ── */
const playfair = { fontFamily: "'Playfair Display', serif" };

export default function CommunityPage() {
  const {
    filteredContent,
    dropdownOptions,
    apiLoading,
    selectedCategory,
    searchQuery,
    setSearchQuery,
    ndaApproved,
    showNdaModal,
    setShowNdaModal,
    showNdaDocModal,
    setShowNdaDocModal,
    ndaMetadata,
    session,
    onCategoryChange,
    handleBackClick,
    setNdaApproved,
    getPostDescription,
    formatDisplayDate,
    getPostUrl,
    toTitleCase,
    NDA_OPTION,
  } = useCommunityListLogic();

  return (
    <div
      className="bg-white text-gray-900 min-h-screen antialiased flex flex-col selection:bg-hushh-blue selection:text-white"
    >
      {/* ═══ Header ═══ */}
      <HushhTechBackHeader
        onBackClick={handleBackClick}
        rightType="hamburger"
      />

      {/* ═══ Main — desktop-responsive layout ═══ */}
      <main className="px-6 flex-grow max-w-md md:max-w-7xl mx-auto w-full pb-32 md:px-12">
        {/* ── Hero ── */}
        <section className="pt-6 pb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-hushh-blue/20 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-hushh-blue rounded-full" />
            <span className="text-[10px] md:text-xs tracking-[0.15em] uppercase font-medium text-hushh-blue">
              Community
            </span>
          </div>
          <h1
            className="text-[22px] md:text-4xl font-medium text-black mb-2"
            style={playfair}
          >
            Community
            <br />
            <span className="text-gray-400 italic font-light">
              Latest Updates.
            </span>
          </h1>
          <p className="text-[13px] text-gray-400 font-light leading-relaxed max-w-xs md:max-w-xl">
            Insights, news, and privacy technology updates from Hushh Technologies.
          </p>
        </section>

        {/* ── Search ── */}
        <section className="mb-6">
          <div className="relative w-full max-w-md md:max-w-2xl">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              search
            </span>
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-2xl border border-gray-200 bg-white text-[13px] text-black placeholder:text-gray-400 font-light focus:outline-none focus:border-hushh-blue transition-colors"
            />
          </div>
        </section>

        {/* ── Category Filter ── */}
        <section className="mb-8">
          <div className="relative w-full max-w-md md:max-w-2xl">
            <select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full h-12 px-4 rounded-2xl border border-gray-200 bg-white text-[13px] text-black font-light appearance-none focus:outline-none focus:border-hushh-blue transition-colors cursor-pointer"
            >
              {dropdownOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "All" ? "Category: All" : toTitleCase(opt)}
                </option>
              ))}
            </select>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
              expand_more
            </span>
          </div>
        </section>

        {/* ── Post List ── */}
        <section>
          {apiLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-hushh-blue border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredContent.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContent.map((post, index) => (
                <Link
                  key={post.id}
                  to={getPostUrl(post)}
                  className="group p-6 rounded-3xl border border-gray-100 bg-white hover:border-hushh-blue/20 hover:shadow-lg transition-all duration-300"
                >
                  {/* date pill */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-hushh-blue/10 mb-4">
                    <span className="text-[10px] md:text-xs uppercase tracking-wider font-medium text-hushh-blue">
                      {formatDisplayDate(post.date)}
                    </span>
                  </div>

                  {post.category && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-gray-100 text-[10px] md:text-xs font-medium text-gray-600 mb-3">
                      {post.category}
                    </span>
                  )}

                  {/* title */}
                  <h3
                    className="text-[15px] md:text-lg font-medium text-black mb-3 group-hover:text-hushh-blue transition-colors"
                    style={playfair}
                  >
                    {post.title}
                  </h3>

                  {/* description */}
                  <p className="text-[12px] md:text-sm text-gray-400 font-light leading-relaxed mb-4">
                    {getPostDescription(post)}
                  </p>

                  {/* read more */}
                  <div className="inline-flex items-center gap-1 text-[12px] md:text-sm font-medium text-hushh-blue">
                    Read More
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="material-symbols-outlined text-4xl text-gray-300 mb-4">
                {searchQuery ? "search_off" : "article"}
              </span>
              <p className="text-[13px] text-gray-400 font-light mb-2">
                {searchQuery
                  ? `No results for "${searchQuery}"`
                  : selectedCategory === NDA_OPTION && !ndaApproved
                  ? "Please complete NDA approval to view sensitive documents."
                  : "No content available."}
              </p>
              {searchQuery && (
                <p className="text-[12px] text-gray-300 font-light">
                  Try adjusting your search terms or browse by category.
                </p>
              )}
            </div>
          )}
        </section>
      </main>

      {/* ═══ Footer Nav — hidden on desktop ═══ */}
      <div className="md:hidden">
        <HushhTechFooter
          session={session}
          onNavigate={() => {}}
          activeTab={HushhFooterTab.COMMUNITY}
        />
      </div>

      {/* ═══ NDA Modals ═══ */}
      <NDARequestModal
        isOpen={showNdaModal}
        onClose={() => setShowNdaModal(false)}
        session={session}
        onSubmit={() => {}}
      />
      <NDADocumentModal
        isOpen={showNdaDocModal}
        onClose={() => setShowNdaDocModal(false)}
        session={session}
        ndaMetadata={ndaMetadata}
        onAccept={() => {
          setNdaApproved(true);
          setShowNdaDocModal(false);
        }}
      />
    </div>
  );
}
