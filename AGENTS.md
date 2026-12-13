# BEMA development rules
- Shoptet Classic; prefix custom CSS classes, IDs and variables with bema-.
- CSS first, vanilla JS only; preserve native navigation, search, cart, checkout and AJAX.
- Mobile-first, keyboard accessibility, WCAG 2.2 AA target, reduced motion.
- Lighthouse target 95+ on mobile and desktop; measure rather than guarantee. LCP <= 2.5s, CLS <= 0.1, INP <= 200ms.
- Additional gzip budget: CSS 30 kB, JS 40 kB.
- Preserve server-rendered content, canonical URLs, structured data; llms.txt and Markdown supplement SEO, not replace it.
- Keep src and dist synchronized. Development via jsDelivr; final export to Shoptet CDN.
- Public repository: no credentials, customer data or unapproved client source/assets.

## Production launch checklist — QuickFinder
- Replace sandbox product supplier XML feed with production feed in HTML data-feed. Never commit the hash or private supplier XML to public GitHub. Confirm public/customer-facing data only; browser-visible feed URL must be safe to disclose, otherwise serve a sanitized public JSON feed through backend. Verify exact XML schema, category/parameter mapping, price visibility, volume units, variant deduplication, filtered Shoptet category links and performance before launch.

- BundleBand: before launch verify compatible neck/closure pairs, actual quantity-tier prices and real automatic 5% cart discount; draft HTML is visual only. Verify bottom banner placement and ordering independently of footer columns.

- EcoSection: verify evidence and scope for rPET carbon-footprint reduction up to 70%, lightweighting 20–30%, MONIKA 1 l pallet utilization 96.9%, and EKO-KOM savings before publication. Verify actual rPET category link and bottom-banner placement; host original film and poster on Shoptet CDN.

- PrintSlab: verify production links to print inquiry and printing information, minimum order 1,000 units and service technologies. Homepage teaser is local preview only; full printing configurator remains separate.

- B2BBento: homepage CSV animation and invoice toggle are demonstration only. Verify real ERP CSV import, reorder, invoice eligibility, contract price lists, order templates, registration/login URLs before production; do not advertise unsupported B2B features. Demo quantities and order identifiers are illustrative.

- Newsletter: preserve native Shoptet subscription/consent/validation, verify exact form markup and successful subscription; the mockup's first-order −5% offer requires confirmed coupon automation before launch.

- ProductionSpec: verify monthly manufacturing capacity, machine counts, volume ranges, certification dates, UCHEM description and destination URLs before launch; use original production photo on Shoptet CDN.

- SamplesSlab: verify /vzorky/ sample-request page, eligibility for free samples, three-business-day dispatch promise and phone number before launch. CTA is not the actual request workflow.

- Category listing: verify real Classic category DOM, native filters/sort/pagination and responsive cards. Implement LineupPlate with verified physical product heights, volume chips, active filters, grid/list, promo tiles and SEO FAQ in later iterations. Do not replace native commerce with mockup data.

- Potisk article: replace temporary /lahve/ source with verified printable-only category; verify currency and availability, exact product drawing and print zones, price tiers, logo draft transfer and real inquiry endpoint; preview currently generic, pricing not implemented. Verify article editor preserves controls and native H1.

- SamplesPage: connect real secure request endpoint with server validation, spam protection, consent and monthly eligibility enforcement; verify sample-eligible products, category URLs, full catalogue search/pagination, ARES autofill, account prefill, compatible closures, product deep links and success state. Current form is explicitly a draft, not a submission. No personal data sent or stored.

- Product detail: initial CSS uses expected Classic markup, verify actual product DOM and native variants, stock, cart, quantity rules and gallery; mockup 7:5 gallery/buybox, conditional sticky behavior, technical drawings, native price ladder, closure compatibility, mobile ATC and related products need further integration. Avoid regex minification that removes descendant spaces before pseudo-classes; preserve CSS source whitespace until a safe build is available.

- Active development sandbox: https://828767.myshoptet.com/ (replaces 830671). Audit migrated hardcoded links, category slugs and XML feed separately. Brand artwork: standalone assets/bema-logo-dark-background.svg and assets/bema-logo-light-background.svg; CSS URLs relative to dist bundle, preserve directory structure when exporting to Shoptet CDN. Header dark on homepage, light elsewhere; footer always dark. Never use raw symbol sprite as an img.

- MegaSortiment v2: desktop three-column enhancement from original MegaPanel/MegaSortiment mockup; native category links and mobile markup retained. Verify Classic dropdown hover/focus/escape, menu helper, stacking and overflow on sandbox. Featured product is first actual listing item, not confirmed bestseller. No mock category counts, neck/volume filter URLs or sector data until feed verified. Verify samples link and contact details before production.

- Ekodesign page (/ekodesign/): static article HTML in src/html/ekodesign-page.html; upload asset pack BEMA_ekodesign_upload.zip to /user/documents/upload/. Calculator ported from mockup and checked against EKO-KOM tariff dated 1 Jan 2026, limited to rigid single-use retail PET/PE/PP. Base PET assumes zero rPET; new beverage PET uses capped 35% bonus and <=3 l threshold. Annual fixed fee excluded. Revalidate tariff before production and each year, plus actual product claims (KLAUDIE, MONIKA 96.9%, 8 x 155, ESG/ISO), case-study/article links and rPET filter. Product strip uses actual product-detail requests lazily; missing routes use PET catalog, not mock prices. Pallet is static SVG, film loads on click. Verify Shoptet article markup, calculator/mobile and all assets after upload.

- Header/compare: preserve native cart trigger and login action; compare uses up to 4 same-breadcrumb-category products, browser localStorage and lazy detail HTML extraction. Technical/filter parameters must be publicly rendered in detail tables; admin-only fields not available. Verify actual detail markup, category identity, variant handling, header counts, login session links, mobile and cart updates on sandbox. Comparison is a modal rather than mockup's dedicated /porovnani route; no fake mock prices or compatibility data.

- Compare v1.1: selection is synchronous, independent of detail fetch. Prefer originating category listing, allow common catalog group across imported subcategories; unknown breadcrumb never blocks selection. Detail fetch enriches selected cards and comparison rows asynchronously. Existing selections retained. Verify runtime in Shoptet; no guarantee of exact category enforcement when origin is unknown.

- FilterPanel: enhance actual native Classic filter sections and sorting without replacing native inputs. Activate imported parameters in category settings; verify DOM wrappers, AJAX refresh, color values, responsive layout and selected filter counts on sandbox. No synthetic filter URLs or counts. Mobile uses existing native panel.

- Category cards: technical title blocks use explicit native detail parameters and explicit name tokens only. Lazy detail HTML requests limited to 3 concurrent, cached per page. Imported filtering properties not publicly rendered may need dedicated public product data source; do not expose private export or simulate tier prices. Native cart and comparison preserved; validate after AJAX, mobile and variant products. Favorites/sample shortcuts and carton stepper not implemented in this iteration.
