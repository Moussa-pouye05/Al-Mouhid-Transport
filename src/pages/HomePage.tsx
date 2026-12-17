import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Box,
  FileText,
  Headphones,
  Home,
  Luggage,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import {
  BRAND_CONTACT,
  COVERAGE_CITIES,
  FLEET_VEHICLES,
  HERO_VIDEO_SRC,
  IMAGES,
  SEO_FAQ_ITEMS,
  SEO_SERVICES,
} from '../data/catalog';
import {
  createIconPopVariants,
  createStaggerItemVariants,
  PREMIUM_EASE,
  SectionReveal,
  StaggerGroup,
  useIsCompactMotion,
} from '../components/MotionPrimitives';
import { SenegalCoverageMap } from '../components/SenegalCoverageMap';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const SERVICE_ICONS = {
  bagages: Luggage,
  demenagement: Home,
  marchandises: Truck,
  emballage: Box,
} as const;

const WHY_CHOOSE_ITEMS = [
  {
    id: 'experience',
    icon: Award,
    title: "Plus de dix ans d'expérience",
    description:
      "Une connaissance approfondie des itinéraires et des exigences du transport routier à Dakar et sur l'ensemble du territoire sénégalais.",
  },
  {
    id: 'securite',
    icon: ShieldCheck,
    title: 'Sécurité des biens',
    description:
      "Manipulation précautionneuse, arrimage adapté et vigilance constante du départ jusqu'à la remise de vos bagages, meubles ou marchandises.",
  },
  {
    id: 'accompagnement',
    icon: Headphones,
    title: 'Accompagnement personnalisé',
    description:
      'Une équipe disponible, un suivi attentif de votre trajet et des échanges directs par téléphone ou WhatsApp selon vos contraintes.',
  },
  {
    id: 'flotte-devis',
    icon: FileText,
    title: 'Flotte adaptée et devis sur mesure',
    description:
      'Des véhicules adaptés à différents volumes et des propositions transparentes ajustées à votre chargement et à votre trajet.',
  },
] as const;

export function HomePage({ onNavigate }: HomePageProps) {
  const [selectedCity, setSelectedCity] = useState<string>('Dakar');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [skipVideoPlayback, setSkipVideoPlayback] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const navConn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return Boolean(reducedMotion || navConn?.saveData);
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const prefersReduced = useReducedMotion();
  const isCompact = useIsCompactMotion();
  const allowHoverMotion = !prefersReduced && !isCompact;

  const cardVariants = useMemo(
    () => createStaggerItemVariants(isCompact ? 12 : 20, isCompact ? 0.45 : 0.55),
    [isCompact]
  );

  const cityChipVariants = useMemo(
    () => createStaggerItemVariants(isCompact ? 8 : 12, isCompact ? 0.38 : 0.45),
    [isCompact]
  );

  const iconVariants = useMemo(
    () => createIconPopVariants(isCompact ? 0.38 : 0.48),
    [isCompact]
  );

  const heroTitleVariants: Variants = useMemo(
    () => ({
      hidden: {},
      visible: {
        transition: {
          staggerChildren: isCompact ? 0.08 : 0.12,
          delayChildren: 0.08,
        },
      },
    }),
    [isCompact]
  );

  const heroLineVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 0, y: isCompact ? 10 : 18 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: isCompact ? 0.45 : 0.55,
          ease: PREMIUM_EASE,
        },
      },
    }),
    [isCompact]
  );

  const heroActionsVariants: Variants = useMemo(
    () => ({
      hidden: {},
      visible: {
        transition: {
          staggerChildren: isCompact ? 0.07 : 0.1,
          delayChildren: isCompact ? 0.3 : 0.42,
        },
      },
    }),
    [isCompact]
  );

  const heroActionItemVariants: Variants = useMemo(
    () => ({
      hidden: { opacity: 0, y: isCompact ? 8 : 14 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: isCompact ? 0.4 : 0.48,
          ease: PREMIUM_EASE,
        },
      },
    }),
    [isCompact]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const navConn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const syncPreference = () => {
      setSkipVideoPlayback(Boolean(mq.matches || navConn?.saveData));
    };
    syncPreference();
    mq.addEventListener?.('change', syncPreference);
    return () => mq.removeEventListener?.('change', syncPreference);
  }, []);

  useEffect(() => {
    if (skipVideoPlayback || videoFailed) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = true;
    const playAttempt = videoEl.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Fallback élégant sur l'image poster si la lecture automatique est bloquée
      });
    }
  }, [skipVideoPlayback, videoFailed]);

  return (
    <div className="flex-1 flex flex-col">
      {/* SECTION 2 : HERO */}
      <section
        id="accueil"
        className="relative w-full overflow-hidden bg-brand-navy py-16 lg:py-24 min-h-[540px] lg:min-h-[600px] flex items-center"
      >
        {/* Image poster / secours affichée immédiatement pour le chargement et en cas d'échec ou d'animation réduite */}
        <img
          src={IMAGES.heroVideoPoster}
          alt="Véhicule utilitaire AL MOUHID TRANSPORT en circulation pour le transport de bagages, déménagement et marchandises au Sénégal"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[72%_center] md:object-[76%_center] lg:object-[78%_center] scale-[1.12] md:scale-[1.06] lg:scale-100"
        />

        {/* Vidéo d'arrière-plan en lecture automatique, muette et en boucle */}
        {!skipVideoPlayback && !videoFailed && (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={IMAGES.heroVideoPoster}
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-[72%_center] md:object-[76%_center] lg:object-[78%_center] scale-[1.12] md:scale-[1.06] lg:scale-100 transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={HERO_VIDEO_SRC} type="video/mp4" />
          </video>
        )}

        {/* Superposition sombre directionnelle : gauche dense pour le texte, droite transparente pour faire ressortir le véhicule */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-navy/90 via-brand-navy/65 to-brand-navy/10 md:from-brand-navy/92 md:via-brand-navy/50 md:to-transparent lg:from-brand-navy/92 lg:via-brand-navy/45 lg:to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 lg:hidden bg-gradient-to-b from-brand-navy/20 via-transparent to-brand-navy/30"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 w-full">
          <div className="max-w-3xl mx-auto flex flex-col items-center text-center gap-5 sm:gap-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: PREMIUM_EASE }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-gold/45 bg-brand-navy/65 backdrop-blur-sm text-brand-white font-hero text-xs sm:text-sm font-medium tracking-wide"
            >
              <Truck className="w-4 h-4 text-brand-gold shrink-0" aria-hidden="true" />
              <span>Service professionnel 7j/7</span>
            </motion.div>

            <motion.h1
              variants={heroTitleVariants}
              initial={prefersReduced ? false : 'hidden'}
              animate="visible"
              className="font-hero font-extrabold text-3xl sm:text-5xl lg:text-[54px] lg:leading-[1.12] tracking-tight text-brand-white text-balance drop-shadow-[0_2px_12px_rgba(16,31,56,0.65)]"
            >
              <motion.span variants={heroLineVariants} className="inline-block">
                Partout au Sénégal,
              </motion.span>{' '}
              <motion.span variants={heroLineVariants} className="inline-block">
                vos bagages voyagent
              </motion.span>{' '}
              <motion.span variants={heroLineVariants} className="inline-block text-brand-gold">
                en sécurité
              </motion.span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: isCompact ? 10 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: isCompact ? 0.45 : 0.55,
                delay: isCompact ? 0.24 : 0.34,
                ease: PREMIUM_EASE,
              }}
              className="font-hero text-base sm:text-lg text-brand-white/90 text-pretty max-w-2xl leading-relaxed drop-shadow-[0_1px_8px_rgba(16,31,56,0.75)]"
            >
              Plus de 10 ans d&apos;expérience - Service fiable, rapide et professionnel partout au
              Sénégal et au-delà.
            </motion.p>

            {/* Boutons d'action */}
            <motion.div
              variants={heroActionsVariants}
              initial={prefersReduced ? false : 'hidden'}
              animate="visible"
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3.5 pt-2 w-full"
            >
              <motion.button
                type="button"
                variants={heroActionItemVariants}
                whileHover={allowHoverMotion ? { y: -2 } : undefined}
                whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                onClick={() => onNavigate('/devis')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-brand-gold text-on-brand-gold font-hero text-[15px] font-bold shadow-lg shadow-brand-gold/20 transition-colors hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-white whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Demander un devis</span>
              </motion.button>

              <motion.a
                href={BRAND_CONTACT.phoneHref}
                variants={heroActionItemVariants}
                whileHover={allowHoverMotion ? { y: -2 } : undefined}
                whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                aria-label={`Appeler maintenant au ${BRAND_CONTACT.phoneDisplay}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg border border-brand-white/35 bg-brand-navy/55 backdrop-blur-sm text-brand-white font-hero text-[15px] font-semibold transition-colors hover:bg-brand-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Appeler maintenant</span>
              </motion.a>

              <motion.a
                href={BRAND_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                variants={heroActionItemVariants}
                whileHover={allowHoverMotion ? { y: -2 } : undefined}
                whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-whatsapp text-on-whatsapp font-hero text-[15px] font-bold shadow-lg shadow-black/20 transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-white whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </motion.a>
            </motion.div>

            <motion.a
              href="#vehicules"
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62, ease: PREMIUM_EASE }}
              whileHover={allowHoverMotion ? { y: 2 } : undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('vehicules')?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="Découvrir notre flotte de véhicules"
              className="mt-3 inline-flex items-center justify-center w-6 h-10 rounded-full border border-brand-white/40 text-brand-white/75 hover:border-brand-gold hover:text-brand-gold transition-colors"
            >
              <span className="w-1 h-2 rounded-full bg-current -translate-y-1.5" />
            </motion.a>
          </div>
        </div>
      </section>

      {/* SECTION 4 : NOTRE FLOTTE DE VÉHICULES */}
      <section id="vehicules" className="w-full bg-light-surface py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
          <SectionReveal>
            <header className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-3xl lg:text-4xl text-light-on-surface text-balance">
                Notre flotte de véhicules
              </h2>
              <p className="font-body text-base text-light-on-surface-variant text-pretty">
                Comparez nos quatre catégories de véhicules utilitaires et camions pour vos bagages,
                déménagements ou marchandises, et demandez un devis adapté à votre chargement.
              </p>
            </header>
          </SectionReveal>

          <StaggerGroup
            stagger={0.12}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {FLEET_VEHICLES.map((vehicle) => (
              <motion.article
                key={vehicle.id}
                variants={cardVariants}
                whileHover={
                  allowHoverMotion
                    ? { y: -5, transition: { duration: 0.28, ease: PREMIUM_EASE } }
                    : undefined
                }
                className="group flex flex-col h-full overflow-hidden rounded-md bg-light-surface border border-light-outline-variant/60 shadow-sm transition-shadow duration-300 hover:shadow-md hover:border-brand-gold/45"
              >
                <div
                  className={`w-full aspect-[4/3] border-b border-light-outline-variant/40 overflow-hidden flex items-center justify-center ${
                    vehicle.imageMode === 'contain'
                      ? 'bg-light-surface p-2'
                      : 'bg-light-surface-container-low'
                  }`}
                >
                  <img
                    src={vehicle.image}
                    alt={vehicle.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                      vehicle.imageMode === 'contain' ? 'object-contain' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="flex flex-col gap-3 p-4 flex-1">
                  <header className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-secondary">
                      {vehicle.dimensionTag}
                    </span>
                    <h3 className="font-title font-semibold text-base text-light-on-surface transition-colors duration-200 group-hover:text-brand-navy">
                      {vehicle.name}
                    </h3>
                  </header>
                  <p className="font-body text-sm text-light-on-surface-variant text-pretty flex-1 leading-relaxed">
                    {vehicle.description}
                  </p>
                  <div className="pt-2 mt-auto">
                    <motion.button
                      type="button"
                      whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
                      onClick={() =>
                        onNavigate(`/devis?vehicule=${encodeURIComponent(vehicle.name)}`)
                      }
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-light-primary text-light-on-primary font-label text-[15px] font-semibold transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold cursor-pointer"
                    >
                      <span>Demander un devis</span>
                    </motion.button>
                  </div>
                </div>
              </motion.article>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 4B : NOS SERVICES DE TRANSPORT ET D'EMBALLAGE */}
      <section
        id="services"
        className="w-full bg-light-surface-container-low py-16 lg:py-20 border-t border-light-outline-variant/50"
      >
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
          <SectionReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <header className="flex flex-col gap-2 max-w-2xl">
                <h2 className="font-headline text-3xl lg:text-4xl text-light-on-surface text-balance">
                  Nos services de transport à Dakar et au Sénégal
                </h2>
                <p className="font-body text-base text-light-on-surface-variant text-pretty">
                  Des prestations adaptées aux particuliers et professionnels : taxi bagage,
                  déménagement complet, livraison de marchandises et emballage sécurisé.
                </p>
              </header>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="/devis"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/devis');
                  }}
                  className="group inline-flex items-center gap-1.5 font-label text-sm font-semibold text-brand-navy hover:text-light-secondary transition-colors"
                >
                  <span>Demander un devis</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
                <span className="text-light-outline-variant" aria-hidden="true">
                  ·
                </span>
                <a
                  href="/suivi"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/suivi');
                  }}
                  className="group inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-secondary hover:text-brand-navy transition-colors"
                >
                  <span>Suivre mon transport</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </SectionReveal>

          <StaggerGroup
            stagger={0.12}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {SEO_SERVICES.map((service) => {
              const Icon =
                SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] || Truck;
              return (
                <motion.article
                  key={service.id}
                  variants={cardVariants}
                  whileHover={
                    allowHoverMotion
                      ? { y: -4, transition: { duration: 0.25, ease: PREMIUM_EASE } }
                      : undefined
                  }
                  className="group flex flex-col gap-3.5 p-6 rounded-md bg-light-surface border border-light-outline-variant/60 shadow-sm transition-all duration-300 hover:shadow-md hover:border-brand-gold/50"
                >
                  <motion.div
                    variants={iconVariants}
                    className="w-11 h-11 rounded bg-brand-navy flex items-center justify-center text-brand-gold shrink-0 transition-transform duration-300 group-hover:scale-105"
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </motion.div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-light-secondary">
                      {service.subtitle}
                    </span>
                    <h3 className="font-title font-semibold text-lg text-light-on-surface">
                      {service.title}
                    </h3>
                  </div>
                  <p className="font-body text-sm text-light-on-surface-variant text-pretty leading-relaxed flex-1">
                    {service.description}
                  </p>
                </motion.article>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 5 : NOTRE COUVERTURE GÉOGRAPHIQUE */}
      <section
        id="zone-intervention"
        className="w-full bg-light-surface py-16 lg:py-24 border-t border-light-outline-variant/50"
      >
        <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <SectionReveal>
              <header className="flex flex-col gap-2.5">
                <h2 className="font-headline text-3xl lg:text-4xl text-light-on-surface text-balance">
                  Nous transportons vos biens partout au Sénégal.
                </h2>
                <p className="font-body text-base text-light-on-surface-variant text-pretty leading-relaxed">
                  Depuis Dakar, Pikine, Guédiawaye et Rufisque, nos équipes assurent vos
                  déménagements, livraisons et transports de bagages vers Thiès, Mbour, Touba,
                  Saint-Louis, Kaolack, Ziguinchor, Tambacounda et l&apos;ensemble des 14 régions du
                  Sénégal.
                </p>
              </header>
            </SectionReveal>

            <StaggerGroup stagger={0.055} className="grid grid-cols-2 gap-3">
              {COVERAGE_CITIES.map((city) => {
                const isSelected = selectedCity === city.name;
                return (
                  <motion.button
                    key={city.name}
                    type="button"
                    variants={cityChipVariants}
                    whileHover={
                      allowHoverMotion
                        ? { y: -2, transition: { duration: 0.2, ease: PREMIUM_EASE } }
                        : undefined
                    }
                    whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
                    onClick={() => setSelectedCity(city.name)}
                    className={`flex items-center gap-2.5 p-3 rounded border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-brand-navy text-brand-white border-brand-navy shadow-sm'
                        : 'bg-light-surface text-light-on-surface border-light-outline-variant/60 hover:border-brand-gold'
                    }`}
                  >
                    <MapPin
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isSelected ? 'text-brand-gold' : 'text-light-secondary'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-label text-sm font-semibold">{city.name}</span>
                  </motion.button>
                );
              })}
            </StaggerGroup>

            <SectionReveal delay={0.1}>
              <div className="flex flex-col gap-2">
                <p className="font-body text-sm text-light-on-surface-variant">
                  Zone d&apos;intervention : Dakar et toutes les localités, communes et régions du
                  Sénégal sur demande.
                </p>
                <a
                  href="/devis"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/devis');
                  }}
                  className="group inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-secondary hover:text-brand-navy w-fit transition-colors"
                >
                  <span>Estimer votre trajet au Sénégal</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </SectionReveal>
          </div>

          <div className="lg:col-span-7">
            <SenegalCoverageMap
              selectedCity={selectedCity}
              onSelectCity={(city) => setSelectedCity(city)}
            />
          </div>
        </div>
      </section>

      {/* SECTION 6 : POURQUOI NOUS CHOISIR ? */}
      <section
        id="a-propos"
        className="w-full bg-light-surface-container-low py-16 lg:py-24 border-t border-light-outline-variant/50"
      >
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
          <SectionReveal>
            <header className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-3xl lg:text-4xl text-light-on-surface text-balance">
                Pourquoi choisir Al Mouhid Transport ?
              </h2>
              <p className="font-body text-base text-light-on-surface-variant text-pretty">
                Des engagements concrets pour assurer la préparation, la protection et la
                tranquillité de chacun de vos transports au Sénégal.
              </p>
            </header>
          </SectionReveal>

          <StaggerGroup
            stagger={0.11}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
          >
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.id}
                  variants={cardVariants}
                  whileHover={
                    allowHoverMotion
                      ? { y: -3, transition: { duration: 0.24, ease: PREMIUM_EASE } }
                      : undefined
                  }
                  className="group flex flex-col justify-between h-full p-6 rounded-md bg-light-surface border border-light-outline-variant/50 transition-all duration-300 hover:shadow-md hover:border-brand-gold/45"
                >
                  <div className="flex flex-col gap-4">
                    <motion.div
                      variants={iconVariants}
                      className="w-11 h-11 rounded bg-brand-navy flex items-center justify-center text-brand-gold transition-transform duration-300 group-hover:scale-105"
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </motion.div>
                    <h3 className="font-title font-semibold text-lg text-light-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-base text-light-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}

            {/* Engagement 5 (Mis en avant) : Service d'emballage soigné */}
            <motion.article
              variants={cardVariants}
              whileHover={
                allowHoverMotion
                  ? { y: -3, transition: { duration: 0.25, ease: PREMIUM_EASE } }
                  : undefined
              }
              className="group md:col-span-2 grid grid-cols-1 md:grid-cols-12 items-stretch overflow-hidden rounded-md bg-light-surface border border-light-outline-variant/50 transition-all duration-300 hover:shadow-md hover:border-brand-gold/45"
            >
              <div className="md:col-span-7 p-6 lg:p-8 flex flex-col justify-center gap-4">
                <motion.div
                  variants={iconVariants}
                  className="w-11 h-11 rounded bg-brand-navy flex items-center justify-center text-brand-gold transition-transform duration-300 group-hover:scale-105"
                >
                  <Package className="w-5 h-5" aria-hidden="true" />
                </motion.div>
                <h3 className="font-title font-semibold text-xl text-light-on-surface">
                  Un service d&apos;emballage soigné
                </h3>
                <p className="font-body text-base text-light-on-surface-variant text-pretty max-w-prose">
                  Nous proposons un service d&apos;emballage déménagement à Dakar et partout au
                  Sénégal pour protéger vos meubles, marchandises, cartons et équipements avant leur
                  transport. Une préparation adaptée pour préserver vos biens tout au long du
                  trajet.
                </p>
              </div>
              <div className="md:col-span-5 min-h-[220px] bg-light-surface-container overflow-hidden">
                <img
                  src={IMAGES.packagingTeam}
                  alt="Équipe AL MOUHID TRANSPORT assurant l'emballage et la protection de meubles et cartons pour déménagement à Dakar et au Sénégal"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </motion.article>
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 6B : QUESTIONS FRÉQUENTES (FAQ) */}
      <section
        id="faq"
        className="w-full bg-light-surface py-16 lg:py-24 border-t border-light-outline-variant/50"
      >
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-8">
          <SectionReveal>
            <header className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-3xl lg:text-4xl text-light-on-surface text-balance">
                Questions fréquentes sur nos services de transport
              </h2>
              <p className="font-body text-base text-light-on-surface-variant text-pretty">
                Tout savoir sur nos devis, nos véhicules utilitaires, le suivi de trajet, l&apos;emballage
                et notre couverture partout au Sénégal.
              </p>
            </header>
          </SectionReveal>

          <SectionReveal delay={0.08}>
            <div className="max-w-4xl flex flex-col divide-y divide-light-outline-variant/60 rounded-lg border border-light-outline-variant/70 bg-light-surface-container-low/50 overflow-hidden">
              {SEO_FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question} className="bg-light-surface">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-light-surface-container-low/60 transition-colors cursor-pointer"
                    >
                      <h3 className="font-title font-semibold text-base sm:text-lg text-light-on-surface">
                        {item.question}
                      </h3>
                      {/* Icône + / − avec rotation fluide */}
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{
                          duration: prefersReduced ? 0.01 : 0.28,
                          ease: PREMIUM_EASE,
                        }}
                        className="relative w-5 h-5 flex items-center justify-center text-light-secondary shrink-0"
                        aria-hidden="true"
                      >
                        <span className="absolute w-3.5 h-[2px] rounded-full bg-current" />
                        <motion.span
                          animate={{
                            scaleY: isOpen ? 0 : 1,
                            opacity: isOpen ? 0 : 1,
                          }}
                          transition={{
                            duration: prefersReduced ? 0.01 : 0.22,
                            ease: PREMIUM_EASE,
                          }}
                          className="absolute w-[2px] h-3.5 rounded-full bg-current"
                        />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="faq-answer"
                          initial={
                            prefersReduced
                              ? { opacity: 1, height: 'auto' }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={
                            prefersReduced
                              ? { opacity: 0, height: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: prefersReduced ? 0.01 : 0.3,
                            ease: PREMIUM_EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-5 pt-0">
                            <p className="font-body text-base text-light-on-surface-variant leading-relaxed text-pretty">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* SECTION 7 : CALL TO ACTION */}
      <section className="w-full bg-brand-navy py-16 lg:py-24">
        <SectionReveal className="max-w-[1280px] mx-auto px-6 flex flex-col items-center text-center gap-6">
          <div className="w-12 h-1 bg-brand-gold" aria-hidden="true" />
          <h2 className="font-headline text-3xl lg:text-4xl text-brand-white text-balance max-w-2xl">
            Vous avez un transport à organiser ?
          </h2>
          <p className="font-body text-lg text-light-on-primary-container text-pretty max-w-prose">
            Parlez-nous de votre projet de transport de bagages, déménagement ou livraison de
            marchandises et obtenez un devis adapté à vos besoins.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
            <motion.button
              type="button"
              whileHover={allowHoverMotion ? { y: -2 } : undefined}
              whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
              transition={{ duration: 0.2, ease: PREMIUM_EASE }}
              onClick={() => onNavigate('/devis')}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded bg-brand-gold text-on-brand-gold font-label text-[15px] font-semibold transition-colors hover:brightness-105 cursor-pointer"
            >
              <span>Demander mon devis</span>
            </motion.button>

            <motion.a
              href={BRAND_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={allowHoverMotion ? { y: -2 } : undefined}
              whileTap={!prefersReduced ? { scale: 0.985 } : undefined}
              transition={{ duration: 0.2, ease: PREMIUM_EASE }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded border border-brand-white/30 text-brand-white font-label text-[15px] font-semibold transition-colors hover:bg-brand-white/10"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Échanger sur WhatsApp</span>
            </motion.a>
          </div>
        </SectionReveal>
      </section>
    </div>
  );
}
