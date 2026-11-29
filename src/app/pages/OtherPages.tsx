import { OptimizedImage } from "../components/OptimizedImage";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { 
  Search, Calendar, Clock, ArrowRight, ChevronRight, CheckCircle, 
  Globe, Users, Award, BookOpen, Star, Bot, BarChart3, HelpCircle, 
  Sparkles, Target, Info, Lightbulb, UserCheck, Banknote, GraduationCap,
  Building2, Wallet, Stethoscope, MessageSquare, FileText, Plane, FolderOpen, MessageCircle,
  AlertCircle, ShieldCheck, MapPin, Facebook, Linkedin, Link2, FileCheck
} from "lucide-react";
import { api } from "../services/api";
import { SEO, SITE_URL, siteAssetUrl } from "../components/SEO";
import { CountryCover, getCountryCover, getCountryPhoto } from "../components/layout/CountryCover";
import { useAuth } from "../hooks/useAuth";
import { StoryCard } from "../components/home/StoryCard";
import { TeamSection, OfficeMap } from "../components/TeamSection";
import { 
  GenericGridSkeleton, 
  ServiceSkeleton, 
  BlogSkeleton, 
  NoticeSkeleton, 
  TestimonialSkeleton,
  DetailsSkeleton
} from "../components/ui/PremiumSkeletons";
import { Skeleton } from "../components/ui/skeleton";

// ======================== COUNTRIES PAGE ========================
export function CountriesPage() {
  const [countries, setCountries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const data = await api.get('/countries');
        setCountries(data);
      } catch (err) {
        console.error("Failed to fetch countries", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const filtered = countries.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.popularSubjects?.some((s: string) => s.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Study Abroad Countries for International Students | Cost, Visa & Scholarships"
        description="Compare study abroad countries including Japan, Russia, Turkey, Saudi Arabia, Hungary, Romania, Italy, China and more for international students."
        keywords="best countries to study abroad, low cost study abroad, study in Europe"
        canonical="/countries"
        ogImage="/countries/covers/japan.webp"
        ogImageAlt="Mount Fuji, Japan"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Study Abroad Destinations</h1>
          <p className="text-red-200 mb-6">Compare study destinations, estimated costs, and scholarship options</p>
          <div className="max-w-md mx-auto relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} aria-label="Search country or subject" placeholder="Search country or subject…" className="w-full pl-11 pr-4 py-3 rounded-xl text-sm brand-card-surface text-gray-900 placeholder:text-gray-400 focus:outline-none border border-brand-card-edge shadow-sm" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {loading ? (
          <GenericGridSkeleton />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.length === 0 && (
              <p className="col-span-full rounded-2xl border border-brand-card-edge bg-white p-6 text-center text-gray-700">
                {search ? "No destinations match your search." : "Study destinations are temporarily unavailable."}
              </p>
            )}
            {filtered.map(c => (
              <Link 
                key={c.slug || c.id || c._id} 
                to={`/countries/${c.slug || c.id || c._id}`} 
                className="group brand-card-surface rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 border border-brand-card-edge"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#39000D]">
                  <CountryCover country={c} sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#21000B]/95 via-[#21000B]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-white/90">{c.continent}</p>
                      <h2 className="text-2xl font-bold leading-tight text-white">{c.name}</h2>
                    </div>
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-white/30 bg-black/25 text-2xl backdrop-blur-sm">{c.flag}</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Scholarships</span>
                      <div className="font-bold text-sm" style={{ color: "#500000" }}>{c.scholarshipCount || 0}+ Available</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Living Cost</span>
                      <div className="font-bold text-sm text-gray-800">{c.livingCost?.split("/")[0]}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {!c.ieltsRequired && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider" style={{ backgroundColor: "#50000012", color: "#500000" }}>IELTS alternatives may be accepted</span>}
                    {c.partTimeWork && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 uppercase tracking-wider border border-emerald-100">Part-time Work</span>}
                    {c.prPathway && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 uppercase tracking-wider border border-blue-100">PR Pathway</span>}
                  </div>
                  <div className="pt-4 border-t border-gray-50">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2 tracking-widest">Popular Subjects</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.popularSubjects?.slice(0, 3).map((s: string) => (
                        <span key={s} className="text-[11px] px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-gray-600 font-medium">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ======================== COUNTRY DETAILS ========================
export function CountryDetailsPage() {
  const { id } = useParams();
  const [country, setCountry] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [relatedScholarships, setRelatedScholarships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setCountry(null);
    setNotFound(false);
    setRelatedScholarships([]);

    async function fetchData() {
      try {
        const data = await api.get(`/countries/${id}`);
        if (!current) return;
        setCountry(data);
        setLoading(false);
        const scholarships = await api.get("/scholarships");
        if (current) setRelatedScholarships(scholarships.filter((item: any) => item.country === data.name));
      } catch (error) {
        if (current) {
          if (error instanceof Error && "status" in error && error.status === 404) setNotFound(true);
          console.error("Failed to fetch destination data", error);
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { current = false; };
  }, [id]);

  if (loading) return <DetailsSkeleton />;
  if (!country) return (
    <div className="grid min-h-[55vh] place-items-center px-4 text-center">
      <SEO title="Destination Unavailable | RizQara" description="Browse study abroad destinations." noIndex={notFound} canonical={`/countries/${id}`} />
      <div>
        <h1 className="mb-4 text-2xl font-bold">Destination unavailable</h1>
        <Link to="/countries" className="inline-block rounded-xl bg-[#500000] px-5 py-2 text-white">Browse destinations</Link>
      </div>
    </div>
  );

  const countryPath = `/countries/${country.slug || country.id || country._id}`;
  const cover = getCountryCover(country);
  const photo = getCountryPhoto(country);
  const title = `Study in ${country.name} | Costs & Scholarships`;
  const description = `Explore studying in ${country.name}. Compare estimated tuition and living costs, popular subjects, and scholarships for international students.`;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO
        title={title}
        description={description}
        canonical={countryPath}
        ogImage={cover}
        ogImageAlt={photo?.alt || `Study abroad in ${country.name}`}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            description,
            url: new URL(countryPath, SITE_URL).href,
            ...(cover && { primaryImageOfPage: { "@type": "ImageObject", contentUrl: siteAssetUrl(cover), caption: photo?.alt } }),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Countries", item: `${SITE_URL}/countries` },
              { "@type": "ListItem", position: 3, name: country.name, item: new URL(countryPath, SITE_URL).href },
            ],
          },
        ]}
      />
      <div className="relative isolate overflow-hidden bg-[#39000D]">
        <CountryCover country={country} hero sizes="100vw" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#21000B] via-[#21000B]/65 to-[#21000B]/30" />
        <div className="relative mx-auto flex min-h-[24rem] max-w-5xl flex-col justify-between gap-16 px-4 py-6 sm:min-h-[30rem] sm:py-9">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 self-start rounded-full bg-black/65 px-3 py-2 text-xs font-medium text-white">
            <Link to="/" className="hover:underline">Home</Link><ChevronRight size={12} aria-hidden="true" />
            <Link to="/countries" className="hover:underline">Countries</Link><ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page">{country.name}</span>
          </nav>
          <div className="max-w-2xl pb-3 text-white">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/90">
              <span aria-hidden="true" className="text-2xl">{country.flag}</span> {country.continent}
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Study in {country.name}</h1>
            {photo && <p className="mt-3 text-sm text-white/90"><MapPin size={14} aria-hidden="true" className="mr-1.5 inline" />{photo.alt}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[#500000]">Costs and study options</h2>
            {country.description && <p className="mt-2 text-sm leading-relaxed text-gray-800">{country.description}</p>}
            <p className="mt-2 text-sm leading-relaxed text-gray-700">
              Tuition and living costs are estimates. Check the university or scholarship provider for current fees, language requirements, and eligibility before applying.
            </p>
          </div>
          <Link to="/scholarships" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#500000] px-4 text-sm font-semibold text-white">
            Browse scholarships <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {[
            { label: "Tuition Range", value: country.tuitionRange, icon: <Banknote size={18} /> },
            { label: "Living Cost", value: country.livingCost, icon: <MapPin size={18} /> },
            { label: "Currency", value: country.currency, icon: <Wallet size={18} /> },
            { label: "Language", value: country.language, icon: <MessageSquare size={18} /> },
            { label: "Available Scholarships", value: relatedScholarships.length || country.scholarshipCount || "See listings", icon: <GraduationCap size={18} /> },
            { label: "English Language Proof", value: country.ieltsRequired ? "Check programme requirements" : "IELTS alternatives may be accepted", icon: <FileCheck size={18} /> },
          ].map((item, i) => (
            <div key={i} className="brand-card-surface rounded-xl p-4 shadow-sm border border-brand-card-edge">
              <div className="text-[#500000] mb-1">{item.icon}</div>
              <div className="text-xs text-gray-500">{item.label}</div>
              <div className="text-sm font-bold text-gray-900 mt-0.5">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="brand-card-surface rounded-2xl p-5 shadow-sm border border-brand-card-edge mb-6">
          <h2 className="font-bold text-gray-900 mb-3">Popular Subjects in {country.name}</h2>
          <div className="flex flex-wrap gap-2">
            {country.popularSubjects?.map((s: string) => <span key={s} className="px-3 py-1.5 rounded-full text-sm border" style={{ borderColor: "#50000030", color: "#500000" }}>{s}</span>)}
          </div>
        </div>

        {relatedScholarships.length > 0 && (
          <div>
            <h2 className="font-bold text-gray-900 mb-4">Scholarships in {country.name}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {relatedScholarships.map((s: any) => (
                <Link key={s.slug || s.id || s._id} to={`/scholarships/${s.slug || s.id || s._id}`} className="brand-card-surface rounded-xl overflow-hidden shadow-sm hover:shadow-md transition border border-brand-card-edge flex gap-3 p-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                    <OptimizedImage src={s.image} alt={s.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">{s.name}</h4>
                    <p className="text-xs text-gray-500 mb-1">{s.fundingType}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "Open" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{s.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {photo && (
          <p className="mt-8 text-xs text-gray-600">
            Cover photo: <a href={photo.source} className="underline">{photo.title}</a>{photo.author && ` by ${photo.author}`}.
            {" "}{photo.licenseUrl ? <a href={photo.licenseUrl} className="underline">{photo.license}</a> : photo.license}. Resized and cropped for display.
          </p>
        )}
      </div>
    </div>
  );
}

// ======================== SERVICES PAGE ========================
export function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const data = await api.get('/services');
        setServices(data);
      } catch (err) {
        console.error("Failed to fetch services", err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Study Abroad Consultancy Services | RizQara Global Education"
        description="Get profile evaluation, scholarship matching, university shortlisting, SOP, CV, recommendation letter, application and visa guidance support."
        keywords="study abroad consultancy, scholarship application support, SOP writing, visa guidance"
        canonical="/services"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-2">Our Services</h1>
          <p className="text-red-200">Complete study abroad support from profile evaluation to visa approval</p>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-12">
        {loading ? (
          <ServiceSkeleton />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {services.map(s => (
              <Link key={s.slug || s.id || s._id} to={`/services/${s.slug || s.id || s._id}`} className="brand-card-surface rounded-2xl p-6 shadow-sm border border-brand-card-edge hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[#500000]" style={{ backgroundColor: "#50000010" }}>
                    {s.isFree ? <CheckCircle size={22} /> : <Target size={22} />}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${s.isFree ? "bg-green-100 text-green-700" : "bg-amber-50 text-amber-700"}`}>{s.isFree ? "FREE" : s.price}</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[#500000] transition-colors">{s.title}</h3>
                <p className="text-sm text-gray-500 mb-4 leading-relaxed line-clamp-2">{s.description}</p>
                <ul className="space-y-2 mb-5">
                  {s.features?.slice(0, 3).map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                      <CheckCircle size={12} className="text-green-500 flex-shrink-0 mt-0.5" />{f}
                    </li>
                  ))}
                </ul>
                <div className="py-2.5 text-center text-sm font-bold text-[#500000] rounded-xl bg-[#50000008] border border-[#50000015]">
                  View Details <ArrowRight size={14} className="inline ml-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
        <div className="bg-gradient-to-r from-[#500000] to-[#39000D] rounded-2xl p-8 text-center text-white">
          <h3 className="text-xl font-bold mb-2">Not sure which service you need?</h3>
          <p className="text-red-200 mb-5">Book a free consultation call. Our advisors will guide you to the right service.</p>
          <Link to="/contact" className="inline-block px-8 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition" style={{ backgroundColor: "white", color: "#500000" }}>
            Book Free Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ServiceDetailsPage() {
  const { id } = useParams();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchService = async () => {
      try {
        const data = await api.get(`/services/${id}`);
        setService(data);
      } catch (err) {
        console.error("Failed to fetch service details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id]);

  if (loading) return <DetailsSkeleton />;

  if (!service) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><h2 className="text-2xl font-bold mb-4">Service not found</h2><Link to="/services" className="text-white px-5 py-2 rounded-xl" style={{ backgroundColor: "#500000" }}>Back to Services</Link></div></div>;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title={`${service.title} | Study Abroad Services`}
        description={service.description}
        keywords={`${service.title}, study abroad ${service.title}, scholarship support`}
        canonical={`/services/${service.slug || service._id}`}
        ogImage={service.image}
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-2 text-red-200 text-xs mb-4">
            <Link to="/" className="hover:text-white">Home</Link><ChevronRight size={12} />
            <Link to="/services" className="hover:text-white">Services</Link><ChevronRight size={12} />
            <span className="text-white">{service.title}</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">{service.title}</h1>
          <p className="text-red-200 max-w-2xl leading-relaxed">{service.description}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="brand-card-surface rounded-2xl p-8 shadow-sm border border-brand-card-edge">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles size={20} className="text-[#500000]" /> What's Included
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {service.features?.map((f: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700 font-medium">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="brand-card-surface rounded-2xl p-8 shadow-sm border border-brand-card-edge">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Info size={20} className="text-[#500000]" /> Service Description
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {service.description}. Our expert team at RizQara Global Education ensures that you receive the highest quality of service and guidance. We have helped hundreds of students achieve their dreams with this specific service.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="brand-card-surface rounded-2xl p-6 shadow-sm border border-brand-card-edge sticky top-24">
              <div className="text-center mb-6">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Service Price</div>
                <div className="text-3xl font-black text-gray-900">{service.isFree ? "FREE" : service.price}</div>
              </div>
              <Link to="/contact" className="block w-full py-3.5 text-center font-bold text-white rounded-xl shadow-lg shadow-[#50000030] transition hover:opacity-90 active:scale-95 mb-4" style={{ backgroundColor: "#500000" }}>
                Book This Service
              </Link>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <Clock size={14} className="text-[#500000]" /> 24/7 Support
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <UserCheck size={14} className="text-[#500000]" /> Expert Guidance
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <ShieldCheck size={14} className="text-[#500000]" /> Verified Process
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ======================== BLOG PAGE ========================
export function BlogPage() {
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await api.get('/blogs');
        setBlogPosts(data);
      } catch (err) {
        console.error("Failed to fetch blogs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const categories = ["All", ...Array.from(new Set(blogPosts.map(b => b.category)))];
  const filtered = blogPosts.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = !q || b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q);
    const matchCat = activeCategory === "All" || b.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Study Abroad Blog | Scholarship, Visa & Admission Tips"
        description="Read useful guides about scholarships, no IELTS study abroad, university admission, SOP writing, visa preparation and country-wise study options."
        keywords="study abroad blog, scholarship guidance, admission tips"
        canonical="/blog"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Blog & Knowledge Hub</h1>
          <p className="text-red-200 mb-6">Scholarship guides, country guides, SOP tips, and study abroad resources</p>
          <div className="max-w-md mx-auto relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles..." className="w-full pl-11 pr-4 py-3 rounded-xl text-sm brand-card-surface text-gray-900 placeholder:text-gray-400 focus:outline-none border border-brand-card-edge shadow-sm" />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <BlogSkeleton />
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map(c => (
                <button key={c} onClick={() => setActiveCategory(c)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${activeCategory === c ? "text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#50000030]"}`} style={activeCategory === c ? { backgroundColor: "#500000" } : {}}>
                  {c}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(b => (
                <Link key={b.id || b._id} to={`/blog/${b.slug || b._id || b.id}`} className="group brand-card-surface rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-brand-card-edge">
                  <div className="relative h-44 overflow-hidden">
                    <OptimizedImage src={b.image} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute top-3 left-3">
                      <span className="px-2 py-1 rounded text-xs font-medium text-white" style={{ backgroundColor: "#500000" }}>{b.category}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h4 className="font-bold text-gray-900 text-sm mb-2 group-hover:text-[#500000] transition-colors line-clamp-2">{b.title}</h4>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2">{b.excerpt}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {b.tags?.slice(0, 3).map((tag: string) => <span key={tag} className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-500">{tag}</span>)}
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar size={10} />{b.date}</span>
                      <span className="flex items-center gap-1"><Clock size={10} />{b.readTime}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ======================== BLOG DETAILS ========================
export function BlogDetailsPage() {
  const { slug } = useParams();
  const id = slug;
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const handleProfileCheck = () => {
    if (isLoggedIn) {
      navigate("/dashboard/messages");
    } else {
      navigate("/register");
    }
  };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        if (!id) return;
        const data = await api.get(`/blogs/${id}`);
        setPost(data);
      } catch (err) {
        console.error("Failed to fetch blog post", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  if (loading) return <DetailsSkeleton />;

  if (!post) return <div className="min-h-screen flex items-center justify-center"><Link to="/blog" className="text-white px-5 py-2 rounded-xl" style={{ backgroundColor: "#500000" }}>Back to Blog</Link></div>;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title={`${post.title} | RizQara Global Education Blog`}
        description={post.excerpt}
        keywords={`${post.title}, ${post.category}, scholarship tips, study abroad guide`}
        canonical={`/blog/${post.slug || post._id}`}
        ogImage={post.image}
        ogType="article"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": post.title,
            "description": post.excerpt,
            "image": post.image,
            "author": { "@type": "Person", "name": post.author },
            "publisher": {
              "@type": "Organization",
              "name": "RizQara Global Education",
              "logo": { "@type": "ImageObject", "url": "https://rizqaraglobaleducation.vercel.app/logo.png" }
            },
            "datePublished": post.createdAt || post.date
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rizqaraglobaleducation.vercel.app/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://rizqaraglobaleducation.vercel.app/blog" },
              { "@type": "ListItem", "position": 3, "name": post.title, "item": `https://rizqaraglobaleducation.vercel.app/blog/${post.slug || post._id}` }
            ]
          }
        ]}
      />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
          <Link to="/">Home</Link><ChevronRight size={12} /><Link to="/blog">Blog</Link><ChevronRight size={12} /><span className="text-gray-800">{post.category}</span>
        </div>
        <div className="brand-card-surface rounded-2xl overflow-hidden shadow-sm border border-brand-card-edge">
          <OptimizedImage src={post.image} loading="eager" alt={post.title} className="w-full h-64 object-cover" />
          <div className="p-8">
            <span className="text-xs px-3 py-1 rounded-full text-white mb-4 inline-block" style={{ backgroundColor: "#500000" }}>{post.category}</span>
            <h1 className="text-2xl font-bold text-gray-900 mt-3 mb-4">{post.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">
              <span className="flex items-center gap-1"><Users size={14} />{post.author}</span>
              <span className="flex items-center gap-1"><Calendar size={14} />{post.date}</span>
              <span className="flex items-center gap-1"><Clock size={14} />{post.readTime}</span>
            </div>
            <div className="text-gray-600 leading-relaxed mb-5 blog-content whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: post.content }} />
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-sm font-bold text-gray-900 mb-3">Share this guide:</p>
              <div className="flex items-center gap-3">
                <a 
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} 
                  target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-all"
                  title="Share on Facebook"
                >
                  <Facebook size={18} />
                </a>
                <a 
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`} 
                  target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] flex items-center justify-center hover:bg-[#0A66C2] hover:text-white transition-all"
                  title="Share on LinkedIn"
                >
                  <Linkedin size={18} />
                </a>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Link copied to clipboard! You can now share it on Instagram or other platforms.");
                  }}
                  className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-all"
                  title="Copy Link"
                >
                  <Link2 size={18} />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-5 mt-5 border-t border-gray-50">
              {post.tags?.map((tag: string) => <span key={tag} className="px-3 py-1 rounded-full text-xs border" style={{ borderColor: "#50000030", color: "#500000" }}>{tag}</span>)}
            </div>
          </div>
        </div>
        <div className="mt-6 p-5 bg-gradient-to-r from-[#500000] to-[#39000D] rounded-2xl text-white text-center">
          <h3 className="font-bold mb-2">Need Personalized Guidance?</h3>
          <p className="text-red-200 text-sm mb-4">Get a free profile check from our experts.</p>
          <button 
            onClick={handleProfileCheck}
            className="inline-block px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90" 
            style={{ backgroundColor: "white", color: "#500000" }}
          >
            Free Profile Check
          </button>
        </div>
      </div>
    </div>
  );
}

// ======================== NOTICE PAGE ========================
export function NoticePage() {
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const data = await api.get('/notices');
        setNotices(data);
      } catch (err) {
        console.error("Failed to fetch notices", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  const cats = ["All", ...Array.from(new Set(notices.map(n => n.category)))];
  const filtered = notices.filter(n => filter === "All" || n.category === filter);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Scholarship Notices & Deadline Updates | RizQara Global Education"
        description="Get latest scholarship notices, deadline reminders, embassy updates, application announcements and study abroad news for international students."
        keywords="scholarship notices, scholarship deadlines, latest scholarship updates"
        canonical="/notice"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-2">Notices & Announcements</h1>
          <p className="text-red-200">Stay updated with the latest scholarship deadlines, embassy updates, and important announcements</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <NoticeSkeleton />
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-6">
              {cats.map(c => (
                <button key={c} onClick={() => setFilter(c)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${filter === c ? "text-white" : "bg-white border border-gray-200 text-gray-600"}`} style={filter === c ? { backgroundColor: "#500000" } : {}}>
                  {c}
                </button>
              ))}
            </div>
            <div className="space-y-4">
              {filtered.map(n => (
                <div key={n.id || n._id} className="brand-card-surface rounded-xl shadow-sm border p-5" style={{ borderColor: n.isUrgent ? "#50000030" : "#f0f0f0", borderLeftWidth: n.isUrgent ? 4 : 1, borderLeftColor: n.isUrgent ? "#500000" : "#f0f0f0" }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {n.isUrgent && <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-600 flex items-center gap-1"><AlertCircle size={10} /> Urgent</span>}
                        {n.isImportant && <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#50000012] text-[#500000] flex items-center gap-1"><Star size={10} fill="#500000" /> Important</span>}
                        <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500">{n.category}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 mb-2">{n.title}</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">{n.content}</p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                        <Calendar size={10} /> {n.date}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ======================== SUCCESS GALLERY ========================
export function SuccessGalleryPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState("All");

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const data = await api.get('/testimonials');
        setTestimonials(data);
      } catch (err) {
        console.error("Failed to fetch testimonials", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

  const countries = ["All", ...Array.from(new Set(testimonials.map(t => t.country).filter(Boolean)))];
  const shown = country === "All" ? testimonials : testimonials.filter(t => t.country === country);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Student Success Gallery | RizQara Global Education Achievements"
        description="View the success stories of international students who achieved their study abroad dreams and scholarships with RizQara Global Education."
        keywords="study abroad success stories, scholarship winners global"
        canonical="/success-gallery"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="pt-12 pb-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-semibold uppercase tracking-widest mb-3">Student Stories</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Success Gallery</h1>
          <p className="text-red-200">Real students, real scholarships, real success</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-10 pb-14">
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { value: "500+", label: "Students Guided" }, { value: "95%", label: "Success Rate" }, { value: "25+", label: "Countries" }
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 text-center shadow-[0_10px_30px_-15px_rgba(80,0,0,0.35)]">
              <div className="text-2xl font-black mb-1" style={{ color: "#500000" }}>{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {countries.length > 2 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8" role="group" aria-label="Filter by destination">
            {countries.map(c => (
              <button
                key={c}
                onClick={() => setCountry(c)}
                aria-pressed={country === c}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${country === c ? "bg-[#500000] text-white" : "bg-white text-gray-600 hover:text-[#500000] border border-[#500000]/10"}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <TestimonialSkeleton />
        ) : shown.length === 0 ? (
          <p className="text-center text-gray-500 py-16">No stories yet — check back soon.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map(t => <StoryCard key={t._id || t.id} story={t} />)}
          </div>
        )}

        <div className="mt-12 rounded-3xl p-8 text-center" style={{ background: "linear-gradient(135deg, #500000, #2A0008)" }}>
          <h2 className="text-2xl font-bold text-white mb-2">Your story could be next</h2>
          <p className="text-red-200 text-sm mb-5">Get a free profile check and find the scholarships you can win.</p>
          <Link to="/contact" className="inline-flex px-6 py-3 rounded-full bg-white text-sm font-bold" style={{ color: "#500000" }}>Get Free Profile Check</Link>
        </div>
      </div>
    </div>
  );
}

// ======================== ABOUT PAGE ========================
export function AboutPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="About RizQara Global Education | International Scholarship Guidance Platform"
        description="RizQara Global Education helps international students find scholarships, prepare documents, apply to universities and track their study abroad journey."
        keywords="RizQara Global Education, about study abroad consultancy"
        canonical="/about"
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-16 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-3">About RizQara Global Education</h1>
          <p className="text-red-200 max-w-2xl mx-auto leading-relaxed">
            Your premier international scholarship portal and study abroad consultancy, dedicated to helping students achieve their global education dreams.
          </p>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-10 mb-12">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              RizQara Global Education was founded with a single mission: to make study abroad accessible and achievable for every student, regardless of their financial background or country of origin.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We believe every student deserves accurate, verified information and genuine guidance — not false promises. Our platform combines cutting-edge technology with expert human guidance to deliver the most comprehensive scholarship service.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: <GraduationCap size={24} />, title: "1000+ Scholarships", desc: "Verified from official sources" },
              { icon: <Globe size={24} />, title: "25+ Countries", desc: "Study destinations covered" },
              { icon: <Users size={24} />, title: "500+ Students", desc: "Successfully guided" },
              { icon: <CheckCircle size={24} />, title: "95% Success Rate", desc: "Application success rate" },
            ].map((s, i) => (
              <div key={i} className="brand-card-surface rounded-xl p-4 shadow-sm border border-brand-card-edge text-center">
                <div className="text-[#500000] mb-2 flex justify-center">{s.icon}</div>
                <div className="font-bold text-gray-900 text-sm">{s.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="brand-card-surface rounded-2xl p-8 shadow-sm border border-brand-card-edge mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-5">Why We're Different</h3>
          <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: <Search size={20} />, title: "Verified Information", desc: "Every scholarship listed is verified directly from official government and university sources. No outdated or inaccurate information." },
                { icon: <Bot size={20} />, title: "AI-Powered Matching", desc: "Our intelligent system matches students with the most suitable scholarships based on their complete profile and preferences." },
                { icon: <UserCheck size={20} />, title: "Dedicated Advisors", desc: "Each student gets a personal advisor who guides them through the entire process from profile evaluation to visa approval." },
                { icon: <BarChart3 size={20} />, title: "Real-time Tracking", desc: "Students can track every step of their application in real-time through our comprehensive dashboard system." },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 p-4 rounded-xl" style={{ backgroundColor: "#FDF5F7" }}>
                  <span className="text-[#500000] mt-1">{item.icon}</span>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">{item.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <TeamSection />
        <div className="mb-10"><OfficeMap /></div>

        <div className="text-center">
          <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold hover:opacity-90 transition" style={{ backgroundColor: "#500000" }}>
            Start Your Journey with Us <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ======================== FAQ PAGE ========================
export function FAQPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const data = await api.get('/faqs');
        setFaqs(data);
      } catch (err) {
        console.error("Failed to fetch faqs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const cats = ["All", ...Array.from(new Set(faqs.map(f => f.category)))];
  const filtered = faqs.filter(f => {
    const q = search.toLowerCase();
    const matchSearch = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    const matchCat = activeCategory === "All" || f.category === activeCategory;
    return matchSearch && matchCat;
  });

  if (loading) return <GenericGridSkeleton />;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Frequently Asked Questions | RizQara Global Education Support"
        description="Find answers to common questions about scholarships, study abroad process, document preparation, and RizQara services."
        keywords="study abroad FAQ, scholarship application FAQ, RizQara support"
        canonical="/faq"
        schema={faqs.length > 0 ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqs.slice(0, 10).map(f => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": f.answer
            }
          }))
        }] : undefined}
      />
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-12 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-2">Frequently Asked Questions</h1>
          <p className="text-red-200 mb-6">Find answers to the most common questions about studying abroad</p>
          <div className="max-w-md mx-auto relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search questions..." className="w-full pl-11 pr-4 py-3 rounded-xl text-sm brand-card-surface text-gray-900 placeholder:text-gray-400 focus:outline-none border border-brand-card-edge shadow-sm" />
          </div>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-6">
          {cats.map(c => (
            <button key={c} onClick={() => setActiveCategory(c)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${activeCategory === c ? "text-white" : "bg-white border border-gray-200 text-gray-600"}`} style={activeCategory === c ? { backgroundColor: "#500000" } : {}}>
              {c}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {filtered.map(f => (
            <div key={f.id || f._id} className="brand-card-surface rounded-xl overflow-hidden shadow-sm border border-brand-card-edge">
              <button onClick={() => setOpen(open === (f.id || f._id) ? null : (f.id || f._id))} className="w-full flex items-center justify-between px-5 py-4 text-left">
                <span className="text-sm font-semibold text-gray-900 pr-4">{f.question}</span>
                <ChevronRight size={16} className={`text-gray-400 flex-shrink-0 transition-transform ${open === (f.id || f._id) ? "rotate-90" : ""}`} />
              </button>
              {open === (f.id || f._id) && (
                <div className="px-5 pb-5">
                  <p className="text-sm text-gray-600 leading-relaxed">{f.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-8">
            <div className="text-[#500000] mb-3 flex justify-center"><HelpCircle size={48} /></div>
            <p className="text-gray-500">No questions found. <button onClick={() => setSearch("")} className="underline" style={{ color: "#500000" }}>Clear search</button></p>
          </div>
        )}
        <div className="mt-8 bg-gradient-to-r from-[#500000] to-[#39000D] rounded-2xl p-6 text-center text-white">
          <h3 className="font-bold mb-2">Still have questions?</h3>
          <p className="text-red-200 text-sm mb-4">Our advisors are ready to help. Contact us anytime.</p>
          <Link to="/contact" className="inline-block px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90" style={{ backgroundColor: "white", color: "#500000" }}>Ask Our Advisor</Link>
        </div>
      </div>
    </div>
  );
}

// ======================== AI GUIDE PAGE ========================
// ======================== NO IELTS LANDING PAGE ========================
export function NoIELTSPage() {
  const [scholarships, setScholarships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        const data = await api.get('/scholarships');
        // Filter for No IELTS
        setScholarships(data.filter((s: any) => !s.ieltsRequired));
      } catch (err) {
        console.error("Failed to fetch scholarships", err);
      } finally {
        setLoading(false);
      }
    };
    fetchScholarships();
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO 
        title="Study Abroad Without IELTS for International Students | 2027 Guide"
        description="Find fully funded scholarships and universities that don't require IELTS for international students. Learn about MOI, Duolingo, and other alternatives."
        keywords="study abroad without IELTS, no IELTS scholarship 2027, MOI accepted universities"
        canonical="/no-ielts-scholarships-for-international-students"
      />
      
      <div style={{ background: "linear-gradient(135deg, #500000, #39000D)" }} className="py-16 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-4 text-white">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-bold tracking-wider uppercase">Verified Alternatives</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-4">Study Abroad Without IELTS</h1>
          <p className="text-red-100 text-lg max-w-2xl mx-auto leading-relaxed">
            Discover 500+ scholarships and universities in Japan, Hungary, Russia, and more that accept MOI or have no IELTS requirements for international students.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Available No-IELTS Scholarships</h2>
            {loading ? (
              <div className="grid sm:grid-cols-2 gap-5">
                {[1,2,3,4].map(i => <div key={i} className="h-64 bg-white rounded-2xl animate-pulse" />)}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {scholarships.map(s => (
                  <Link key={s._id} to={`/scholarships/${s.slug || s._id}`} className="brand-card-surface rounded-2xl p-5 shadow-sm border border-brand-card-edge hover:shadow-xl transition-all">
                    <OptimizedImage src={s.image} alt={s.name} className="w-full h-32 object-cover rounded-xl mb-4" />
                    <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1">{s.name}</h3>
                    <p className="text-xs text-gray-500 mb-3">{s.country} • {s.scholarshipType}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700 uppercase">MOI Accepted</span>
                      <span className="text-xs font-bold text-[#500000]">Apply Now <ArrowRight size={12} className="inline" /></span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="brand-card-surface rounded-2xl p-6 shadow-sm border border-brand-card-edge">
              <h3 className="font-bold text-gray-900 mb-4">IELTS Alternatives</h3>
              <div className="space-y-4">
                {[
                  { title: "MOI Certificate", desc: "Medium of Instruction certificate from your previous institution." },
                  { title: "Duolingo English Test", desc: "Faster and cheaper alternative to IELTS, accepted by many." },
                  { title: "English Interview", desc: "Some universities conduct internal interviews to assess skills." },
                  { title: "Internal Test", desc: "University's own English proficiency test after arrival." },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#50000008] flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={16} className="text-[#500000]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-800">{item.title}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#500000] to-[#39000D] rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold mb-2">Need a MOI Draft?</h3>
              <p className="text-red-100 text-xs mb-5 leading-relaxed">
                We provide professionally drafted Medium of Instruction (MOI) templates that are accepted by global universities.
              </p>
              <Link to="/contact" className="block text-center py-3 bg-white text-[#500000] font-bold rounded-xl text-sm hover:scale-[1.02] transition-all">
                Request MOI Guide
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 brand-card-surface rounded-3xl p-8 md:p-12 shadow-sm border border-brand-card-edge">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-gray-800 mb-2">Is a MOI certificate valid for Japan MEXT?</h4>
              <p className="text-sm text-gray-500">Yes, for the MEXT University Recommendation track, many Japanese universities accept a Medium of Instruction (MOI) certificate if your previous degree was in English.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-2">Which European countries accept MOI?</h4>
              <p className="text-sm text-gray-500">Hungary (Stipendium Hungaricum), Romania, Russia, and some universities in Italy and Germany accept MOI for certain programs.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-2">Can I get a student visa without IELTS?</h4>
              <p className="text-sm text-gray-500">Yes, if you have an unconditional offer letter from a university that waived IELTS, most embassies (like Japan, Russia, Hungary) will issue a visa.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-2">Is Duolingo accepted everywhere?</h4>
              <p className="text-sm text-gray-500">No, it's widely accepted in the USA and Canada, but limited in Europe and Asia. Always check the specific university requirements.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}