export type ProjectCategory = string;

export function resolveStudioMediaUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  const match = trimmed.match(/^https?:\/\/ais-(?:dev|pre)-[^/]+(\/(?:src\/assets|assets)\/.+)$/i);
  if (match?.[1]) {
    return match[1];
  }
  return trimmed;
}

export type ProjectAspectRatio = '9:16' | '4:5' | '3:4' | '1:1' | '4:3' | '16:9';

export type ProjectStatus = 'published' | 'draft' | 'archived';

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  tags?: string[];
  summary: string;
  client: string;
  year: string;
  role: string;
  duration: string;
  mediaType: 'image' | 'video';
  aspectRatio?: ProjectAspectRatio;
  image?: string;
  video?: string;
  imageAlt?: string;
  galleryImages?: string[];
  isVectorMark?: boolean;
  artworkVariant?: 'editorial-print' | 'kinetic-title' | 'spatial-exhibition';
  deliverables: string[];
  challenge: string;
  solution: string;
  outcome: string;
  featured: boolean;
  status: ProjectStatus;
  seoTitle?: string;
  seoDescription?: string;
  syncedToDb?: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  engagement: string;
  ctaLabel: string;
  sortOrder: number;
  status: 'published' | 'draft';
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  focus: string;
}

export interface SkillItem {
  id: string;
  label: string;
  proficiency: string;
  summary: string;
  relatedCategory: string;
}

export interface ProcessStage {
  id: string;
  step: string;
  title: string;
  description: string;
  duration: string;
  deliverables: string[];
  iconName: 'explore' | 'search' | 'brush' | 'animation' | 'task_alt';
}

export interface MediaAssetItem {
  id: string;
  label: string;
  filename: string;
  url: string;
  mediaType: 'image' | 'video';
  aspectRatio?: ProjectAspectRatio;
  source: 'studio' | 'upload' | 'external';
}

export interface PageContentConfig {
  heroMasthead: string;
  heroGreeting: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroTertiaryCta: string;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutReadMoreLabel: string;
  aboutPortraitCaption: string;
  aboutBioCta: string;
  aboutServicesCta: string;
  projectsHomeEyebrow: string;
  projectsHomeHeading: string;
  projectsArchiveEyebrow: string;
  projectsArchiveHeading: string;
  projectsArchiveDescription: string;
  servicesHomeEyebrow: string;
  servicesHomeHeading: string;
  servicesHomeCta: string;
  servicesPageEyebrow: string;
  servicesPageHeading: string;
  servicesPageDescription: string;
  servicesPageCta: string;
  educationEyebrow: string;
  educationHeading: string;
  skillsEyebrow: string;
  skillsHeading: string;
  processEyebrow: string;
  processHeading: string;
  philosophyLabel: string;
  contactHomeEyebrow: string;
  contactHomeHeading: string;
  contactHomeDescription: string;
  contactHomeCta: string;
  contactHomeSecondaryCta: string;
  aboutPageEyebrow: string;
  aboutPageHeading: string;
  aboutPageCapabilitiesEyebrow: string;
  aboutPageCapabilitiesHeading: string;
  aboutPageExperienceEyebrow: string;
  aboutPageExperienceHeading: string;
  aboutPageEducationEyebrow: string;
  aboutPageEducationHeading: string;
  aboutPageSkillsEyebrow: string;
  aboutPageSkillsHeading: string;
  contactPageEyebrow: string;
  contactPageHeading: string;
  contactPageDescription: string;
  privacyEyebrow: string;
  privacyHeading: string;
  privacyParagraph1: string;
  privacyParagraph2: string;
  privacyParagraph3: string;
  notFoundHeading: string;
  notFoundMessage: string;
  navLabels: {
    home: string;
    about: string;
    projects: string;
    services: string;
    contact: string;
  };
}

export interface SiteSettings {
  siteTitle: string;
  wordmark: string;
  logoUrl: string;
  faviconUrl: string;
  availabilityLabel: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  ogImageUrl: string;
  footerCopy: string;
  showServicesOnHome: boolean;
  showProcessOnHome: boolean;
  navVisibility: {
    about: boolean;
    projects: boolean;
    services: boolean;
    contact: boolean;
  };
  socialLinks: {
    instagram: string;
    behance: string;
    linkedin: string;
    dribbble: string;
  };
  pageContent: PageContentConfig;
}

export interface ActivityLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityTitle: string;
  createdAtLabel?: string;
}

export type UserRole = 'super_admin' | 'admin' | 'user';
export type UserAccountStatus = 'active' | 'suspended';

export interface UserAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserAccountStatus;
  notes?: string;
  createdBy?: string;
  createdAtLabel?: string;
}

export const DESIGNER_PROFILE = {
  name: 'Amara Brooks',
  displayName: 'AMARA BROOKS',
  rolePrimary: 'Graphic Designer',
  roleSecondary: 'Motion Graphic Artist',
  fullTitle: 'Graphic Designer & Motion Graphic Artist',
  greeting: "Hello, I'm",
  bio: 'I create impactful visual identities, engaging digital experiences, and compelling motion graphics through creative thinking and thoughtful design.',
  story:
    'Working across brand identity, campaign key art, and kinetic motion systems, I help consumer brands and creative teams stand out with sharp art direction and disciplined typographic craft. Every project begins with clear visual strategy before moving into composite design, vector precision, or 1080p vertical reel production.',
  statement: 'Turning ideas into powerful visual experiences.',
  portraitImage: '/src/assets/images/designer_studio_portrait_1796400523468.jpg',
  portraitAlt:
    'Editorial studio portrait of the designer in dark charcoal attire holding a sketchbook against a deep forest-green backdrop',
  heroBackgroundGallery: [
    {
      src: '/src/assets/images/hero_designer_studio_bg_1796401074248.jpg',
      alt: 'Graphic designer working at a deep forest-green studio desk surrounded by typography posters and camera gear',
    },
    {
      src: '/src/assets/images/hero_typography_desk_1796401392062.jpg',
      alt: 'Overhead graphic design drafting mat with Pantone color fan, brass ruler, and amber typography proof sheets',
    },
    {
      src: '/src/assets/images/hero_motion_workstation_1796401391472.jpg',
      alt: 'Motion graphic artist suite with dual monitors showing 3D sculptural curves and animation timelines',
    },
    {
      src: '/src/assets/images/project_social_campaign_1796400525063.jpg',
      alt: 'Editorial campaign posters and digital screens arranged on a dark studio table',
    },
  ],
  laptopMockupImage: '/src/assets/images/contact_laptop_mockup_1796400526527.jpg',
  laptopMockupAlt:
    'Dark matte laptop on an architectural slate desk displaying a deep green and amber graphic design portfolio',
  stats: [
    { label: 'Years Experience', value: '06+' },
    { label: 'Projects Completed', value: '40+' },
    { label: 'Happy Clients', value: '20+' },
  ],
  contact: {
    email: 'haroonlegi@gmail.com',
    website: 'amarabrooks.studio',
    phone: '+1 (415) 890-3412',
    location: 'San Francisco, CA',
  },
  philosophy:
    'Good design is not just how it looks, but how effectively it communicates.',
};

export type DesignerProfile = typeof DESIGNER_PROFILE;

export const DEFAULT_PAGE_CONTENT: PageContentConfig = {
  heroMasthead: 'PORTFOLIO',
  heroGreeting: "Hello, I'm",
  heroPrimaryCta: 'View Projects',
  heroSecondaryCta: 'About Me',
  heroTertiaryCta: 'Start a Project',
  aboutEyebrow: 'About The Designer',
  aboutHeading: 'About Me',
  aboutReadMoreLabel: 'Read Full Story',
  aboutPortraitCaption: 'Studio Portrait',
  aboutBioCta: 'Explore Full Bio & Experience',
  aboutServicesCta: 'View Services',
  projectsHomeEyebrow: 'Curated Archive',
  projectsHomeHeading: 'Selected Projects',
  projectsArchiveEyebrow: 'Portfolio Archive',
  projectsArchiveHeading: 'All Selected Work',
  projectsArchiveDescription:
    'Complete archive of brand identities, commercial posters, vector emblems, and 1080p social motion reels. Select any work to open its dedicated case study.',
  servicesHomeEyebrow: 'Studio Capabilities',
  servicesHomeHeading: 'Services',
  servicesHomeCta: 'Explore All Services',
  servicesPageEyebrow: 'Creative Direction & Execution',
  servicesPageHeading: 'Services',
  servicesPageDescription:
    'Focused graphic design, social campaign key visuals, and 1080p motion production built for clarity, visual impact, and real commercial delivery.',
  servicesPageCta: 'Request a Quote',
  educationEyebrow: 'Background',
  educationHeading: 'Education',
  skillsEyebrow: 'Capabilities & Tools',
  skillsHeading: 'Skills',
  processEyebrow: 'Methodology',
  processHeading: 'Work Process',
  philosophyLabel: 'Creative Philosophy',
  contactHomeEyebrow: 'Get In Touch',
  contactHomeHeading: "Let's Work Together",
  contactHomeDescription:
    "I'm open to exciting projects, collaborations, and creative opportunities. Let's create something meaningful together.",
  contactHomeCta: 'Available for Freelance',
  contactHomeSecondaryCta: 'Full Project Brief Form',
  aboutPageEyebrow: 'Designer Profile',
  aboutPageHeading: 'A Little About Me',
  aboutPageCapabilitiesEyebrow: 'Capabilities',
  aboutPageCapabilitiesHeading: 'What I Do',
  aboutPageExperienceEyebrow: 'Career Milestones',
  aboutPageExperienceHeading: 'Experience',
  aboutPageEducationEyebrow: 'Academic & Certifications',
  aboutPageEducationHeading: 'Education',
  aboutPageSkillsEyebrow: 'Tools & Craft',
  aboutPageSkillsHeading: 'Skills & Software',
  contactPageEyebrow: 'Start a Conversation',
  contactPageHeading: 'Have a Project in Mind?',
  contactPageDescription:
    'Share your creative brief, launch timeline, and goals. Every inquiry goes directly into my Studio Inbox for personal review.',
  privacyEyebrow: 'Legal & Data Handling',
  privacyHeading: 'Privacy Policy',
  privacyParagraph1:
    'This portfolio website collects only the information you voluntarily submit through the Contact or Start a Project inquiry forms (your name, email address, optional company or budget details, and project brief).',
  privacyParagraph2:
    'Inquiry submissions are stored securely in Google Cloud Firestore solely for the purpose of reviewing your project brief and replying to your request. Your data is never sold or shared with third-party advertisers.',
  privacyParagraph3:
    'Aggregate traffic analytics may be measured using Firebase Analytics to understand general portfolio readership. You may request deletion of any submitted inquiry by contacting our studio email.',
  notFoundHeading: 'Page Not Found',
  notFoundMessage:
    'The page you requested does not exist or has moved. Return to the main portfolio or explore selected projects.',
  navLabels: {
    home: 'Home',
    about: 'About',
    projects: 'Projects',
    services: 'Services',
    contact: 'Contact',
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: 'Amara Brooks — Graphic Designer & Motion Graphic Artist',
  wordmark: 'AMARA BROOKS',
  logoUrl: '/assets/aistudio/Logo_Design_276212aa.jpg',
  faviconUrl: '/assets/aistudio/Logo_Design_276212aa.jpg',
  availabilityLabel: 'Available for Freelance',
  defaultSeoTitle: 'Graphic Designer & Motion Graphic Artist Portfolio',
  defaultSeoDescription:
    'Editorial graphic design, brand identity, high-impact advertising posters, and motion graphics portfolio.',
  ogImageUrl: '/src/assets/images/hero_designer_studio_bg_1796401074248.jpg',
  footerCopy: 'Crafted with visual clarity, kinetic rhythm, and brand precision.',
  showServicesOnHome: true,
  showProcessOnHome: true,
  navVisibility: {
    about: true,
    projects: true,
    services: true,
    contact: true,
  },
  socialLinks: {
    instagram: 'https://instagram.com',
    behance: 'https://behance.net',
    linkedin: 'https://linkedin.com',
    dribbble: 'https://dribbble.com',
  },
  pageContent: DEFAULT_PAGE_CONTENT,
};

export const CATEGORIES_LIST: CategoryItem[] = [
  {
    id: 'social-media-post',
    name: 'Social Media Post',
    slug: 'social-media-post',
    description: 'High-engagement social media campaign creatives, feeds, and story formats.',
    sortOrder: 1,
  },
  {
    id: 'insta-post',
    name: 'Insta Post',
    slug: 'insta-post',
    description: 'Square & 4:5 Instagram posts, holiday cards, and trending vertical reels.',
    sortOrder: 2,
  },
  {
    id: 'banner',
    name: 'Banner',
    slug: 'banner',
    description: 'Event posters, promotional banners, stadium displays, and POS key art.',
    sortOrder: 3,
  },
  {
    id: 'motion-reels',
    name: 'Motion Reels',
    slug: 'motion-reels',
    description: 'Vertical 1080p motion reels, animated title intros, and 3D motion look-dev.',
    sortOrder: 4,
  },
  {
    id: 'brand-identity',
    name: 'Brand Identity',
    slug: 'brand-identity',
    description: 'Vector brand marks, packaging systems, typography lockups, and identity guidelines.',
    sortOrder: 5,
  },
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'brand-identity-graphic-design',
    title: 'Brand Identity & Graphic Design',
    slug: 'brand-identity-graphic-design',
    shortDescription: 'Visual identity systems, custom vector marks, packaging, and editorial typography.',
    fullDescription:
      'Complete brand identity systems engineered for print, merchandise, and digital platforms—from vector logo construction and typographic hierarchy to cohesive packaging rules.',
    deliverables: ['Master Vector Marks', 'Typography & Color Systems', 'Packaging & Merch Files', 'Brand Guidelines'],
    engagement: '2–6 Weeks · Request a Quote',
    ctaLabel: 'Discuss a Project',
    sortOrder: 1,
    status: 'published',
  },
  {
    id: 'social-media-campaign-design',
    title: 'Social Media & Campaign Key Visuals',
    slug: 'social-media-campaign-design',
    shortDescription: 'High-contrast festival posters, product launches, and scroll-stopping campaign composites.',
    fullDescription:
      'Commercial poster architecture, vehicle and product retouching composites, and multi-format social campaign packs crafted for consumer brands and live events.',
    deliverables: ['Event & Retail Key Art', 'Photoshop Photo Composites', 'Instagram & POS Formats', 'Sponsor Grid Lockups'],
    engagement: '1–3 Weeks · Request a Quote',
    ctaLabel: 'Discuss a Project',
    sortOrder: 2,
    status: 'published',
  },
  {
    id: 'motion-graphics-reels',
    title: 'Motion Graphics & Reels Production',
    slug: 'motion-graphics-reels',
    shortDescription: '1080p vertical social reels, animated title intros, and kinetic brand films.',
    fullDescription:
      'Fast-paced beat-synced editing, After Effects bottle and product typography animation, color grading, and multi-channel launch reels built for modern audiences.',
    deliverables: ['1080p Vertical Reels', 'Kinetic Title Sequences', 'Sound-Synced Edits', 'Broadcast & Social Cutdowns'],
    engagement: '1–4 Weeks · Request a Quote',
    ctaLabel: 'Discuss a Project',
    sortOrder: 3,
    status: 'published',
  },
  {
    id: '3d-visualisation-lookdev',
    title: '3D Design & Look Development',
    slug: '3d-visualisation-lookdev',
    shortDescription: 'Sculptural 3D brand motion frames, product lighting, and metallic surface studies.',
    fullDescription:
      'Procedural 3D asset modeling and Cinema 4D / Octane lighting studies tailored for luxury hardware reveals, retail loops, and hero campaign backdrops.',
    deliverables: ['3D Look Development', 'Procedural Surface Loops', 'Studio-Lit 4K Stills', 'Animation Stems'],
    engagement: '3–6 Weeks · Request a Quote',
    ctaLabel: 'Discuss a Project',
    sortOrder: 4,
    status: 'published',
  },
];

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: 'exp-lead-visual-designer',
    role: 'Lead Graphic & Motion Designer',
    organization: 'Independent Studio · Commercial & Beverage Campaigns',
    period: '2023 — Present',
    description:
      'Directing high-impact campaign key visuals, festival posters, vector brand assets, and 1080p motion reels for regional beverage, sports, and entertainment clients.',
  },
  {
    id: 'exp-brand-motion-artist',
    role: 'Brand & Motion Graphic Artist',
    organization: 'Creative Agency Collaborations',
    period: '2021 — 2023',
    description:
      'Designed editorial brand identities, packaging systems, and 3D product motion films across luxury skincare, acoustics, and cultural launches.',
  },
  {
    id: 'exp-visual-designer',
    role: 'Visual Communication Designer',
    organization: 'Print & Digital Design Practice',
    period: '2020 — 2021',
    description:
      'Built modular social campaign systems, custom logotypes, and typography-driven editorial layouts.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'banks-always-better-reel',
    slug: 'always-better-with-banks',
    index: '01',
    title: 'Always Better With Banks',
    category: 'Motion Reels',
    tags: ['Motion Reels', 'Social Media Post', 'Insta Post'],
    summary: 'High-energy trending vertical social reel showcasing Banks Beer Barbados merchandise and festival vibes.',
    client: 'Banks Beer Barbados',
    year: '2025',
    role: 'Motion Graphic Artist & Video Editor',
    duration: '2 Weeks',
    mediaType: 'video',
    aspectRatio: '9:16',
    video:
      '/assets/aistudio/savefromins.com_Always_better_with_Banks._________BanksBeer__Barbados__TrendingReels_0_1080P_0ed2a2d0.mp4',
    imageAlt: 'Always Better With Banks Barbados vertical social campaign reel',
    deliverables: ['1080p Vertical Reel', 'Beat-Synced Transitions', 'Color Grading', 'Social Motion Graphics'],
    challenge:
      'Capture the authentic island festival energy around Banks Beer brand activations in a fast-paced vertical reel format.',
    solution:
      'Edited beat-matched jump cuts showcasing branded merch, chilled cans, and ambassador energy with punchy color timing.',
    outcome: 'Drove high organic reel engagement and share velocity across Barbados Instagram audiences.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-big-reveal-poster',
    slug: 'big-reveal-beer-pork-and-soca',
    index: '02',
    title: 'Big Reveal — Beer, Pork & Soca',
    category: 'Banner',
    tags: ['Banner', 'Social Media Post'],
    summary: 'High-impact festival lineup poster and event key visual for Newton Visitor Centre.',
    client: 'Banks Beer × JD Entertainment',
    year: '2025',
    role: 'Senior Graphic Designer',
    duration: '10 Days',
    mediaType: 'image',
    aspectRatio: '4:5',
    image:
      '/assets/aistudio/___Twas_the_night_before_the_BIG_REVEAL_____and_trust_us__this_one_you_have_to_SEE_to_believe___6a41322d.jpg',
    imageAlt: 'Big Reveal More Vibes Beer Pork and Soca event poster with DJ lineup and dimensional gold title typography',
    deliverables: ['Event Key Visual', '3D Title Lockup', 'Artist Composite', 'Sponsor Footer Bar'],
    challenge:
      'Balance seven featured artists, multi-brand sponsor badges, and event logistics inside one explosive social poster.',
    solution:
      'Anchored the composition with extruded gold-sparkle 3D typography, dynamic red-amber stadium lighting, and clear bottom grid blocks.',
    outcome: 'Primary promotional poster driving record attendance at the August 29 Newton showcase.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-global-taste-reel',
    slug: 'banks-beer-taste-like-home',
    index: '03',
    title: 'Banks Beer — Taste Like Home',
    category: 'Motion Reels',
    tags: ['Motion Reels', 'Social Media Post'],
    summary: 'International Beer Day motion reel connecting Barbados heritage from Rome and Canada to the open sea.',
    client: 'Banks Beer Barbados',
    year: '2025',
    role: 'Motion Designer & Compositor',
    duration: '3 Weeks',
    mediaType: 'video',
    aspectRatio: '9:16',
    video:
      '/assets/aistudio/savefromins.com_When_you_hear_Banks_Beer__you_think_Barbados.______No_matter_where_life_takes_you__Banks_Beer_will_always_taste_like_home._Beer_of_Barbados__we_re_raising_a_toast_to_great_memories__island_vibes_3cf3e602.mp4',
    imageAlt: 'Banks Beer Barbados global diaspora International Beer Day motion reel',
    deliverables: ['Motion Title Intro', 'Bottle Condensation Animation', 'Global Cutdowns', 'End Card Key Visual'],
    challenge:
      'Unite global diaspora clips with polished studio bottle typography for an emotional International Beer Day tribute.',
    solution:
      'Built animated frosted-bottle title sequences and seamless location transitions tying together global voices back to Barbados.',
    outcome: 'Flagship International Beer Day video centerpiece across social and digital channels.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-enjoy-2-dmax',
    slug: 'enjoy-2-dmax-buy-and-win',
    index: '04',
    title: 'Enjoy 2 DMax — Buy & Win',
    category: 'Banner',
    tags: ['Banner', 'Social Media Post'],
    summary: 'Automotive sweepstakes campaign key art pairing Isuzu D-Max 2025 with Banks Beer.',
    client: 'Banks Beer Barbados',
    year: '2025',
    role: 'Art Director & Retoucher',
    duration: '2 Weeks',
    mediaType: 'image',
    aspectRatio: '3:4',
    image: '/assets/aistudio/Enjoy_2_DMax_b3f52547.jpg',
    imageAlt: 'Enjoy 2 DMax Buy 4 Banks Beer Win a 2025 DMax stadium promotional poster',
    deliverables: ['Print & Digital Key Art', 'Vehicle Composite', 'Bottle Retouching', 'Retail POS Display'],
    challenge:
      'Present a grand-prize pickup truck alongside beverage promotional rules with instant retail readability.',
    solution:
      'Composited the crimson Isuzu D-Max onto a dramatic lit stadium pitch with high-contrast condensed headline hierarchy.',
    outcome: 'Deployed nationwide across point-of-sale displays, billboards, and digital campaigns.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-game-on-royals',
    slug: 'game-on-barbados-royals-x-banks',
    index: '05',
    title: 'Game On — Barbados Royals × Banks',
    category: 'Insta Post',
    tags: ['Insta Post', 'Social Media Post', 'Banner'],
    summary: 'Cricket championship co-branded sponsorship poster uniting Barbados Royals and Banks Lager.',
    client: 'Banks Beer × Barbados Royals',
    year: '2024',
    role: 'Visual Designer',
    duration: '10 Days',
    mediaType: 'image',
    aspectRatio: '1:1',
    image: '/assets/aistudio/Game_on_Barbados_x_Banks_3_f9b16d37.jpg',
    imageAlt: 'Game On Barbados Royals and Banks Beer 2024 cricket stadium sponsorship visual',
    deliverables: ['Sponsorship Key Visual', 'Product & Cricket Composite', 'Stadium Backdrop', 'Social Formats'],
    challenge:
      'Merge two iconic Barbadian emblems—the Royals magenta palette and Banks golden amber lager—into one cohesive match-day visual.',
    solution:
      'Created a sunset-lit cricket stadium hero composite featuring frosted bottle condensation, bat, ball, and bold tilted display type.',
    outcome: 'Featured match-day campaign visual throughout the 2024 Caribbean cricket season.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-merry-christmas',
    slug: 'merry-christmas-beach-edition',
    index: '06',
    title: 'Merry Christmas — Beach Edition',
    category: 'Insta Post',
    tags: ['Insta Post', 'Social Media Post'],
    summary: 'Festive Caribbean holiday composite combining frosted bottle photography with coastal lights.',
    client: 'Banks Beer Barbados',
    year: '2024',
    role: 'Photo Compositor & Graphic Designer',
    duration: '1 Week',
    mediaType: 'image',
    aspectRatio: '4:5',
    image:
      '/assets/aistudio/Merry_Christmas_from_us_here_at_Banks__Here_s_to_togetherness__good_vibes_and_a_cold_Banks_sha_6069b4b8.jpg',
    imageAlt: 'Banks Beer bottle wearing a Santa cap nestled in golden beach sand with festive palm tree string lights',
    deliverables: ['Holiday Key Visual', 'CGI Sand & Cap Composite', 'Bokeh Lighting Grade', 'Social Card'],
    challenge:
      'Reimagine traditional winter holiday beer advertising for a warm Caribbean coastal Christmas.',
    solution:
      'Comped a frosted Banks bottle wearing a bespoke Santa hat into sunlit beach sand with warm palm-tree bokeh lights.',
    outcome: 'Delivered highest holiday engagement rate across seasonal brand greetings.',
    featured: true,
    status: 'published',
  },
  {
    id: 'banks-vector-identity',
    slug: 'banks-beer-vector-brand-mark',
    index: '07',
    title: 'Banks Beer Vector Brand Mark',
    category: 'Brand Identity',
    tags: ['Brand Identity'],
    summary: 'Precision vector reconstruction and print-ready emblem system for Banks Beer.',
    client: 'Banks (Barbados) Breweries Ltd.',
    year: '2024',
    role: 'Brand & Vector Designer',
    duration: '1 Week',
    mediaType: 'image',
    aspectRatio: '4:3',
    image: '/assets/aistudio/Vector_Smart_Object_051f7eca.png',
    imageAlt: 'Clean high-contrast vector brand mark of the Banks Beer ribbon emblem',
    isVectorMark: true,
    deliverables: ['Master Vector Mark', 'Print & Packaging Die-Lines', 'Merchandise Lockups', 'Brand Assets'],
    challenge:
      'Produce an infinitely scalable, razor-sharp vector master of the heritage Banks ribbon emblem for large-format banners and merch.',
    solution:
      'Engineered clean Bézier paths with balanced stripe rhythm, crisp serif contours, and exact registration proportions.',
    outcome: 'Adopted as master production artwork across apparel, coolers, event flags, and digital campaigns.',
    featured: true,
    status: 'published',
  },
  {
    id: 'eclipse-brand-identity',
    slug: 'eclipse-botanicals-identity',
    index: '08',
    title: 'Eclipse Botanicals Identity',
    category: 'Brand Identity',
    tags: ['Brand Identity'],
    summary: 'Minimalist luxury stationery and amber foil packaging system for Eclipse Botanicals.',
    client: 'Eclipse Botanicals',
    year: '2025',
    role: 'Lead Brand Designer',
    duration: '8 Weeks',
    mediaType: 'image',
    aspectRatio: '16:9',
    image: '/src/assets/images/project_brand_identity_1796400523590.jpg',
    imageAlt:
      'Minimalist luxury brand identity stationery and packaging design with warm orange foil accents on dark emerald slate',
    deliverables: ['Brand Strategy', 'Custom Wordmark', 'Foil Packaging', 'Stationery System'],
    challenge:
      'Create a tactile luxury packaging suite standing apart from sterile clinical skincare brands.',
    solution:
      'Paired deep mineral-green cotton stock with warm copper-amber hot foil stamping.',
    outcome: '+64% retail sell-through across 18 flagship boutiques within 90 days of launch.',
    featured: false,
    status: 'published',
  },
  {
    id: 'solis-motion-graphics',
    slug: 'solis-acoustics-3d-motion',
    index: '09',
    title: 'Solis Acoustics 3D Motion',
    category: 'Motion Reels',
    tags: ['Motion Reels'],
    summary: 'Abstract 3D sculptural animation and brand film direction for Solis Audio.',
    client: 'Solis Acoustics',
    year: '2025',
    role: '3D & Motion Graphic Artist',
    duration: '6 Weeks',
    mediaType: 'image',
    aspectRatio: '16:9',
    image: '/src/assets/images/project_motion_graphics_1796400524711.jpg',
    imageAlt:
      'Abstract 3D motion graphics still frame with sculptural brushed bronze and emerald metallic ribbons and warm amber rim lighting',
    deliverables: ['3D Look Development', 'Product Reveal Film', 'Sound-Synced Loops', '4K Stills'],
    challenge:
      'Translate spatial acoustic engineering into an abstract, emotive launch film.',
    solution:
      'Sculpted procedural brushed-bronze and emerald ribbons reacting to audio stems in Cinema 4D.',
    outcome: 'Featured in 14 flagship retail displays and lifted product pre-orders by 38%.',
    featured: false,
    status: 'published',
  },
];

export const DEFAULT_MEDIA_LIBRARY: MediaAssetItem[] = [
  {
    id: 'media-always-better-reel',
    label: 'Always Better With Banks (1080p Reel)',
    filename: 'savefromins.com_Always_better_with_Banks..._0ed2a2d0.mp4',
    url: '/assets/aistudio/savefromins.com_Always_better_with_Banks._________BanksBeer__Barbados__TrendingReels_0_1080P_0ed2a2d0.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    source: 'studio',
  },
  {
    id: 'media-taste-like-home-reel',
    label: 'Banks Beer — Taste Like Home (1080p Reel)',
    filename: 'savefromins.com_When_you_hear_Banks_Beer..._3cf3e602.mp4',
    url: '/assets/aistudio/savefromins.com_When_you_hear_Banks_Beer__you_think_Barbados.______No_matter_where_life_takes_you__Banks_Beer_will_always_taste_like_home._Beer_of_Barbados__we_re_raising_a_toast_to_great_memories__island_vibes_3cf3e602.mp4',
    mediaType: 'video',
    aspectRatio: '9:16',
    source: 'studio',
  },
  {
    id: 'media-big-reveal-poster',
    label: 'Big Reveal — Beer, Pork & Soca Poster',
    filename: '___Twas_the_night_before_the_BIG_REVEAL..._6a41322d.jpg',
    url: '/assets/aistudio/___Twas_the_night_before_the_BIG_REVEAL_____and_trust_us__this_one_you_have_to_SEE_to_believe___6a41322d.jpg',
    mediaType: 'image',
    aspectRatio: '4:5',
    source: 'studio',
  },
  {
    id: 'media-enjoy-2-dmax',
    label: 'Enjoy 2 DMax Promotional Poster',
    filename: 'Enjoy_2_DMax_b3f52547.jpg',
    url: '/assets/aistudio/Enjoy_2_DMax_b3f52547.jpg',
    mediaType: 'image',
    aspectRatio: '3:4',
    source: 'studio',
  },
  {
    id: 'media-game-on-royals',
    label: 'Game On — Barbados Royals × Banks',
    filename: 'Game_on_Barbados_x_Banks_3_f9b16d37.jpg',
    url: '/assets/aistudio/Game_on_Barbados_x_Banks_3_f9b16d37.jpg',
    mediaType: 'image',
    aspectRatio: '1:1',
    source: 'studio',
  },
  {
    id: 'media-merry-christmas',
    label: 'Merry Christmas — Beach Edition Poster',
    filename: 'Merry_Christmas_from_us_here_at_Banks..._6069b4b8.jpg',
    url: '/assets/aistudio/Merry_Christmas_from_us_here_at_Banks__Here_s_to_togetherness__good_vibes_and_a_cold_Banks_sha_6069b4b8.jpg',
    mediaType: 'image',
    aspectRatio: '4:5',
    source: 'studio',
  },
  {
    id: 'media-vector-mark',
    label: 'Banks Beer Vector Brand Mark (PNG)',
    filename: 'Vector_Smart_Object_051f7eca.png',
    url: '/assets/aistudio/Vector_Smart_Object_051f7eca.png',
    mediaType: 'image',
    aspectRatio: '4:3',
    source: 'studio',
  },
  {
    id: 'media-portrait',
    label: 'Studio Portrait',
    filename: 'designer_studio_portrait_1796400523468.jpg',
    url: '/src/assets/images/designer_studio_portrait_1796400523468.jpg',
    mediaType: 'image',
    aspectRatio: '3:4',
    source: 'studio',
  },
  {
    id: 'media-eclipse-brand',
    label: 'Eclipse Botanicals Stationery',
    filename: 'project_brand_identity_1796400523590.jpg',
    url: '/src/assets/images/project_brand_identity_1796400523590.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-solis-motion',
    label: 'Solis Acoustics 3D Render',
    filename: 'project_motion_graphics_1796400524711.jpg',
    url: '/src/assets/images/project_motion_graphics_1796400524711.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-hero-studio',
    label: 'Hero Background — Designer Studio Desk',
    filename: 'hero_designer_studio_bg_1796401074248.jpg',
    url: '/src/assets/images/hero_designer_studio_bg_1796401074248.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-hero-typography',
    label: 'Hero Background — Typography Drafting Desk',
    filename: 'hero_typography_desk_1796401392062.jpg',
    url: '/src/assets/images/hero_typography_desk_1796401392062.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-hero-motion',
    label: 'Hero Background — Motion Graphics Workstation',
    filename: 'hero_motion_workstation_1796401391472.jpg',
    url: '/src/assets/images/hero_motion_workstation_1796401391472.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-hero-posters',
    label: 'Hero Background — Editorial Campaign Table',
    filename: 'project_social_campaign_1796400525063.jpg',
    url: '/src/assets/images/project_social_campaign_1796400525063.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-laptop-mockup',
    label: 'Contact Showcase — Laptop Mockup',
    filename: 'contact_laptop_mockup_1796400526527.jpg',
    url: '/src/assets/images/contact_laptop_mockup_1796400526527.jpg',
    mediaType: 'image',
    aspectRatio: '16:9',
    source: 'studio',
  },
  {
    id: 'media-brand-logo',
    label: 'Brand Monogram Logo & Favicon',
    filename: 'Logo_Design_276212aa.jpg',
    url: '/assets/aistudio/Logo_Design_276212aa.jpg',
    mediaType: 'image',
    aspectRatio: '1:1',
    source: 'studio',
  },
];

export const EDUCATION_LIST: EducationItem[] = [
  {
    id: 'risd',
    degree: 'B.F.A. in Graphic Design & Visual Communication',
    institution: 'Rhode Island School of Design (RISD)',
    year: '2020',
    focus: 'Editorial typography, brand systems, and visual storytelling.',
  },
  {
    id: 'school-of-motion',
    degree: 'Advanced Motion Design & 3D Direction',
    institution: 'School of Motion',
    year: '2022',
    focus: 'Keyframe choreography, Cinema 4D procedural workflows, and compositing.',
  },
  {
    id: 'cooper-type',
    degree: 'Condensed Display & Editorial Type Intensive',
    institution: 'Cooper Union Type Program',
    year: '2023',
    focus: 'Optical spacing, variable grid typography, and publication design.',
  },
];

export const SKILLS_LIST: SkillItem[] = [
  {
    id: 'graphic-design',
    label: 'Graphic Design',
    proficiency: 'Core Practice · 6+ Years',
    summary: 'Layout systems, editorial print, poster architecture, and visual hierarchy.',
    relatedCategory: 'Branding',
  },
  {
    id: 'photoshop',
    label: 'Adobe Photoshop',
    proficiency: 'Expert · Daily Workflow',
    summary: 'High-contrast editorial retouching, composite key art, and campaign mockups.',
    relatedCategory: 'Campaigns',
  },
  {
    id: 'illustrator',
    label: 'Adobe Illustrator',
    proficiency: 'Expert · Daily Workflow',
    summary: 'Precision vector logotypes, custom iconography, and print-ready die lines.',
    relatedCategory: 'Branding',
  },
  {
    id: 'after-effects',
    label: 'Adobe After Effects',
    proficiency: 'Expert · Motion Lead',
    summary: 'Kinetic typography, expressions-driven UI rigs, and broadcast title compositing.',
    relatedCategory: 'Motion',
  },
  {
    id: 'premiere-pro',
    label: 'Adobe Premiere Pro',
    proficiency: 'Advanced · Editorial Cut',
    summary: 'Rhythmic brand film editing, sound-design pacing, and multi-aspect campaign delivery.',
    relatedCategory: 'Motion',
  },
  {
    id: 'figma',
    label: 'Figma',
    proficiency: 'Expert · Design Systems',
    summary: 'Component libraries, interactive prototypes, and responsive digital art direction.',
    relatedCategory: 'Campaigns',
  },
  {
    id: 'motion-graphics',
    label: 'Motion Graphics',
    proficiency: 'Core Practice · 5+ Years',
    summary: '2D/3D brand motion languages, launch reels, and frame-by-frame timing curves.',
    relatedCategory: 'Motion',
  },
  {
    id: 'branding',
    label: 'Branding',
    proficiency: 'Core Practice · 6+ Years',
    summary: 'Complete visual identity systems, tone-of-voice alignment, and brand guidelines.',
    relatedCategory: 'Branding',
  },
  {
    id: 'social-media-design',
    label: 'Social Media Design',
    proficiency: 'Advanced · Campaign Systems',
    summary: 'High-conversion modular templates and animated campaign suites for launches.',
    relatedCategory: 'Campaigns',
  },
  {
    id: '3d-modeling',
    label: '3D Modeling',
    proficiency: 'Advanced · Cinema 4D & Octane',
    summary: 'Procedural sculptural forms, tactile shaders, and studio-lit product stills.',
    relatedCategory: 'Motion',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    id: 'discover',
    step: '01',
    title: 'Discover',
    description: 'Understand project goals, audience, and requirements.',
    duration: 'Week 1',
    deliverables: ['Stakeholder Brief', 'Audience Mapping', 'Project Roadmap'],
    iconName: 'explore',
  },
  {
    id: 'research',
    step: '02',
    title: 'Research',
    description: 'Explore references, ideas, and creative directions.',
    duration: 'Week 2',
    deliverables: ['Visual Audit', 'Moodboards & Color Studies', 'Typography Benchmarks'],
    iconName: 'search',
  },
  {
    id: 'design',
    step: '03',
    title: 'Design',
    description: 'Develop engaging visual concepts and layouts.',
    duration: 'Weeks 3–4',
    deliverables: ['Identity Concepts', 'Editorial Grids', 'Key Frame Boards'],
    iconName: 'brush',
  },
  {
    id: 'develop',
    step: '04',
    title: 'Develop',
    description: 'Refine designs, animations, and visual elements.',
    duration: 'Weeks 5–6',
    deliverables: ['Motion Choreography', '3D Lighting & Shaders', 'Print Proofing'],
    iconName: 'animation',
  },
  {
    id: 'deliver',
    step: '05',
    title: 'Deliver',
    description: 'Finalize and deliver polished creative work.',
    duration: 'Week 7',
    deliverables: ['Master Asset Archive', 'Brand Guidelines PDF', '4K Motion Deliverables'],
    iconName: 'task_alt',
  },
];
