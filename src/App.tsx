/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import studioMark from './studio-mark.svg';
import Announcements from './Announcements';
import {
  Music,
  Cpu,
  Store,
  Users,
  Monitor,
  Gamepad2,
  Tv,
  Leaf,
  ArrowRight,
  ExternalLink,
  Menu,
  X,
  Zap,
  Globe,
  Cloud,
  Layers,
  ChevronRight,
  Server, ShieldCheck, RadioTower, Network
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DIVISIONS = [
  {
    id: 'music',
    title: 'Music and Record Label',
    description: 'Independent record label featuring artist ZPHRIS. Producing original music and entertainment projects.',
    icon: Music,
    link: 'https://music.grstudios.shop/',
    status: 'Operational',
    color: 'from-purple-500/20 to-transparent',
  },
  {
    id: 'media',
    title: 'Digital Media and Entertainment',
    description: 'Original media, entertainment, and creative projects produced under the GR Studios AI brand.',
    icon: Tv,
    status: 'Active',
    color: 'from-blue-500/20 to-transparent',
  },
  {
    id: 'software',
    title: 'Software and AI Development',
    description: 'Cutting-edge software development and artificial intelligence initiatives.',
    icon: Cpu,
    status: 'In Development',
    color: 'from-cyan-500/20 to-transparent',
  },
  {
    id: 'creator',
    title: 'Digital Creator Services',
    description: 'Creator-focused projects, digital content, and professional creative services.',
    icon: Users,
    status: 'Active',
    color: 'from-indigo-500/20 to-transparent',
  },
  {
    id: 'store',
    title: 'Online Store and Merchandise',
    description: 'Official storefront for GR Studios merchandise, music, digital products, and memberships.',
    icon: Store,
    link: 'https://store.grstudios.shop/',
    status: 'Operational',
    color: 'from-amber-500/20 to-transparent',
  },
  {
    id: 'electronics',
    title: 'Computers and Electronics',
    description: 'Initiatives involving desktops, laptops, servers, and innovative technology products.',
    icon: Monitor,
    status: 'Planned',
    color: 'from-slate-500/20 to-transparent',
  },
  {
    id: 'gaming',
    title: 'Gaming and Original IP',
    description: 'Original gaming projects and creative intellectual property development.',
    icon: Gamepad2,
    status: 'In Progress',
    color: 'from-emerald-500/20 to-transparent',
  },
  {
    id: 'lawncare',
    title: 'Lawncare and Snow Removal',
    description: 'Professional lawncare and seasonal snow removal services division.',
    icon: Leaf,
    status: 'Regional',
    color: 'from-green-500/20 to-transparent',
  },
];

const NETWORK_FEATURES = [
  { label: 'Independent network infrastructure', icon: Server },
  { label: 'Private servers and cloud hosting', icon: Cloud },
  { label: 'Cybersecurity and firewalls', icon: ShieldCheck },
  { label: 'WireGuard VPN integration', icon: RadioTower },
  { label: 'Network management', icon: Monitor },
  { label: 'Secure service connectivity', icon: Network },
  { label: 'Future autonomous capabilities', icon: Globe },
];

const FUTURE_PROJECTS = [
  {
    title: 'Social Platform',
    url: 'https://social.grstudios.shop/',
    status: 'Planned — Coming Soon',
    icon: Globe,
    desc: 'Connecting our community through a unified digital landscape.'
  },
  {
    title: 'Cloud Infrastructure',
    url: 'https://cloud.grstudios.shop/',
    status: 'Planned — Not Yet Available',
    icon: Cloud,
    desc: 'Scalable and secure cloud solutions built for the next generation.'
  },
  {
    title: 'Streaming Platform',
    url: 'https://stream.grstudios.shop/',
    status: 'Planned — Not Yet Available',
    icon: Layers,
    desc: 'A premium destination for original digital entertainment.'
  },
];

const homePath = '/';
const announcementsPath = '/announcements';
const isAnnouncementsPage = window.location.pathname.replace(/\/$/, '') === '/announcements'
  || new URLSearchParams(window.location.search).get('view') === 'announcements';

const NAVIGATION = [
  { label: 'Home', href: homePath },
  { label: 'Announcements', href: announcementsPath },
  { label: 'Divisions', href: homePath + '#divisions' },
  { label: 'Websites', href: homePath + '#websites' },
  { label: 'About', href: homePath + '#about' },
];

const OFFICIAL_LINKS = [
  { name: 'GR Studios AI Music', url: 'https://music.grstudios.shop/', status: 'Operational' },
  { name: 'Online Store', url: 'https://store.grstudios.shop/', status: 'Operational' },
  { name: 'App Store', url: 'https://appstore.grstudios.shop/', status: 'Operational' },
  { name: 'Legal & Business', url: 'https://legal.grstudios.shop/', status: 'Operational' },
  { name: 'Documents', url: 'https://doc.grstudios.shop/', status: 'Operational' },
];

const SectionHeader = ({ title, subtitle, kicker }: { title: string, subtitle?: string, kicker?: string }) => (
  <div className="mb-16">
    {kicker && (
      <span className="inline-block text-[10px] font-bold tracking-[0.2em] uppercase text-brand-blue mb-4">
        {kicker}
      </span>
    )}
    <h2 className="text-3xl lg:text-5xl font-bold mb-6">{title}</h2>
    {subtitle && <p className="text-slate-400 max-w-2xl text-lg leading-relaxed">{subtitle}</p>}
  </div>
);

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <div className="min-h-screen flex flex-col font-['DM_Sans']">
      {/* Background Layers */}
      <div className="fixed inset-0 bg-dark-obsidian -z-50" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.05),transparent_50%)] -z-40" />

      {/* Navigation */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'glass-dark py-4 shadow-2xl' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-8">
          <a href={homePath} className="studio-brand">
            <img src={studioMark} alt="" width="46" height="46" />
            <span>GR Studios AI</span>
          </a>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            {NAVIGATION.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                aria-current={isAnnouncementsPage && href === announcementsPath ? 'page' : undefined}
                className="text-sm font-medium text-slate-400 hover:text-white transition-all hover:tracking-wider"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors"
              onClick={toggleMenu}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-dark-obsidian pt-24 pb-8 px-8 lg:hidden"
          >
            <nav id="mobile-navigation" aria-label="Mobile navigation" className="flex flex-col gap-6">
              {NAVIGATION.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isAnnouncementsPage && href === announcementsPath ? 'page' : undefined}
                  className="text-3xl font-bold border-b border-white/5 pb-4 hover:text-brand-blue transition-colors"
                >
                  {label}
                </a>
              ))}
              <a
                href="https://store.grstudios.shop/"
                className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold flex items-center justify-between group"
              >
                <span>Visit Our Store</span>
                <ArrowRight className="group-hover:translate-x-2 transition-transform" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {isAnnouncementsPage ? <Announcements basePath={announcementsPath} /> : <main>
        <section id="home" className="network-hero" aria-labelledby="home-title">
          <div className="network-hero-content">
            <p className="network-eyebrow">Independent music, media, and technology</p>
            <h1 id="home-title">GR Studios AI</h1>
            <p className="network-intro">GR Studios AI LLC is an independent studio creating original music and entertainment, developing software, and building digital services for creators and audiences.</p>

            <div className="mt-7 flex flex-wrap gap-4">
              <a className="network-cta" href="#about">Meet the studio <ArrowRight aria-hidden="true" size={18} /></a>
              <a className="network-cta studio-secondary" href={announcementsPath}>Read announcements</a>
            </div>
          </div>
        </section>

        {/* Future Roadmap */}
        <section id="announcements" aria-labelledby="announcements-title" className="scroll-mt-24 py-24 lg:py-32 relative border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div id="future" className="mb-12 scroll-mt-24">
              <h2 id="announcements-title" className="text-3xl lg:text-5xl font-bold mb-6">Studio Roadmap</h2>
              <p className="text-slate-400 max-w-2xl text-lg leading-relaxed">
                Explore planned projects from GR Studios AI.
              </p>
              <a className="announcement-link mt-4" href={announcementsPath}>Browse all announcements <ArrowRight size={18} aria-hidden="true" /></a>
            </div>

            <article id="networking" className="network-feature mb-8" aria-labelledby="networking-title">
              <p className="network-eyebrow">Featured roadmap project</p>
              <h2 id="networking-title">Networking System</h2>
              <p className="network-status">Planned <span aria-hidden="true">·</span> Launch date to be announced</p>
              <p className="network-description">
                We’re planning independent networking infrastructure to give GR Studios AI more control over how our services are hosted, secured, and connected.
              </p>
              <ul className="network-capabilities">
                {NETWORK_FEATURES.map(({ label, icon: Icon }) => (
                  <li key={label}><Icon aria-hidden="true" size={26} /><span>{label}</span></li>
                ))}
              </ul>
              <a className="announcement-link" href={announcementsPath + '?post=networking'}>Read the networking announcement <ArrowRight aria-hidden="true" size={18} /></a>
            </article>

            <article className="my-8 rounded-3xl border border-violet-400/30 bg-violet-950/30 p-6 lg:p-8" aria-labelledby="hiring-title">
              <p className="network-eyebrow">Planned</p>
              <h3 id="hiring-title" className="text-2xl font-bold mt-2">Growing the GR Studios AI team</h3>
              <p className="text-slate-300 mt-3 max-w-3xl">We plan to hire employees as the studio grows. We’ll post roles, requirements, and application instructions here when hiring opens.</p>
            </article>

            <div className="grid md:grid-cols-3 gap-10">
              {FUTURE_PROJECTS.map((project, i) => (
                <motion.div
                  key={project.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="p-12 rounded-[40px] glass-dark border-white/5 text-center flex flex-col items-center hover:bg-white/[0.05] transition-all duration-500"
                >
                  <div className="w-20 h-20 rounded-3xl glass border-white/10 flex items-center justify-center mb-10 shadow-2xl">
                    <project.icon className="w-10 h-10 text-slate-400" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{project.title}</h3>
                  <span className="px-4 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-[10px] font-black tracking-[0.1em] uppercase mb-6">
                    {project.status}
                  </span>
                  <p className="text-slate-400 text-sm leading-relaxed mb-8 font-light">{project.desc}</p>
                  <p className="text-[10px] text-slate-600 font-mono tracking-tighter">{project.url}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>


        {/* Divisions Section */}
        <section id="divisions" className="scroll-mt-24 py-20 lg:py-28 relative overflow-hidden bg-white/[0.01]">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <SectionHeader
                title="Studio Divisions"
                subtitle="Explore the teams and projects that make up GR Studios AI. Each division shows its current status."
              />
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {DIVISIONS.map((div, i) => (
                <motion.div
                  key={div.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="group relative"
                >
                  <div className="h-full p-10 rounded-[32px] glass-dark border-white/[0.05] group-hover:border-white/20 transition-all flex flex-col hover:scale-[1.02] duration-500">
                    <div className={`absolute inset-0 bg-gradient-to-br ${div.color} opacity-0 group-hover:opacity-100 transition-opacity rounded-[32px]`} />

                    <div className="relative mb-10">
                      <div className="w-16 h-16 rounded-2xl glass border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-xl">
                        <div.icon className="w-8 h-8 text-white group-hover:text-glow-blue transition-colors" />
                      </div>
                    </div>

                    <div className="relative flex-grow">
                      <h3 className="text-xl font-bold mb-4 group-hover:text-brand-blue transition-colors">{div.title}</h3>
                      <p className="text-slate-400 text-sm leading-relaxed mb-8 font-light">{div.description}</p>
                    </div>

                    <div className="relative flex items-center justify-between pt-6 border-t border-white/5">
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">{div.status}</span>
                      {div.link && (
                        <a href={div.link} className="w-10 h-10 rounded-full glass border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all">
                          <ArrowRight size={18} />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Music Spotlight */}
        <section className="py-32 lg:py-48 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="rounded-[60px] p-12 lg:p-24 relative overflow-hidden glass-dark border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-purple/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-purple/50 to-transparent" />

              <div className="grid lg:grid-cols-2 gap-20 items-center relative z-10">
                <div>
                  <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full glass border-purple-500/30 text-brand-purple text-[10px] font-black tracking-[0.2em] uppercase mb-10">
                    <Music size={14} />
                    <span>Independent Spotlight</span>
                  </div>

                  <h2 className="text-5xl lg:text-8xl font-black mb-8 leading-tight">ZPHRIS</h2>

                  <p className="text-xl text-slate-300 mb-12 leading-relaxed font-light">
                    ZPHRIS (pronounced Zephyris) is an independent recording artist under GR Studios AI, creating original music across multiple genres and blending creative storytelling with innovative sound.
                  </p>

                  <a
                    href="https://music.grstudios.shop/"
                    className="inline-flex items-center gap-4 px-10 py-5 rounded-2xl bg-brand-purple hover:bg-brand-purple/80 text-white font-bold transition-all group shadow-[0_0_30px_rgba(168,85,247,0.3)]"
                  >
                    Explore Discography
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>

                <div className="relative flex justify-center">
                  <div className="aspect-square w-full max-w-md rounded-[40px] overflow-hidden border border-white/20 bg-slate-800 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] rotate-6 group">
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/40 via-transparent to-brand-blue/40 z-10 opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center p-12">
                      <Music className="w-full h-full text-white/5 animate-pulse" />
                    </div>
                  </div>
                  <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-brand-purple/20 blur-[120px]" />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Network Directory */}
        <section id="websites" className="scroll-mt-24 py-20 lg:py-28 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-4xl font-bold mb-4">Official Websites</h2>
                <p className="text-slate-400 max-w-xl text-lg font-light leading-relaxed">Find GR Studios AI music, stores, and public documents.</p>
              </motion.div>

              <motion.a
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                href="https://legal.grstudios.shop/"
                className="group px-8 py-4 rounded-2xl glass border-white/10 text-sm font-bold flex items-center gap-3 hover:bg-white hover:text-black transition-all"
              >
                Legal & Business Directory
                <ExternalLink size={16} className="group-hover:rotate-45 transition-transform" />
              </motion.a>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {OFFICIAL_LINKS.map((link, i) => (
                <motion.a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="p-8 rounded-3xl glass-dark border-white/5 hover:border-white/20 transition-all flex flex-col gap-6 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full blur-[40px] pointer-events-none" />

                  <div className="flex items-center justify-between relative">
                    <span className="text-lg font-bold text-white group-hover:text-brand-blue transition-colors">{link.name}</span>
                    <div className="w-10 h-10 rounded-full glass border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                      <ExternalLink size={14} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 relative">
                    <span className="text-[10px] text-brand-blue font-black uppercase tracking-[0.1em]">{link.status}</span>
                    <span className="text-xs text-slate-600 font-mono truncate">{link.url}</span>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>
        {/* About Section */}
        <section id="about" className="scroll-mt-24 py-20 lg:py-28 relative border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-24 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <SectionHeader
                  title="About GR Studios AI"
                  subtitle="We’re an independent studio working across music, media, software, and online services. This is our home for studio news, project plans, and links to our official websites."
                />

                <div className="space-y-8">
                  <div className="p-8 rounded-3xl glass-dark">
                    <h3 className="text-xl font-bold mb-3 flex items-center gap-3">
                      <Zap size={20} className="text-brand-blue" />
                      Music and original media
                    </h3>
                    <p className="text-slate-400 leading-relaxed font-light">
                      Our independent record label features ZPHRIS. We also develop original entertainment and creative projects under GR Studios AI.
                    </p>
                  </div>

                  <div className="p-8 rounded-3xl glass-dark">
                    <h3 className="text-xl font-bold mb-3 flex items-center gap-3">
                      <Cpu size={20} className="text-brand-purple" />
                      Software and digital services
                    </h3>
                    <p className="text-slate-400 leading-relaxed font-light">
                      We develop software and AI projects and plan new services for creators and the studio’s online community.
                    </p>
                  </div>
                </div>
              </motion.div>

              <div className="relative">
                <div className="aspect-[4/5] rounded-[40px] overflow-hidden border border-white/10 group relative shadow-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/30 via-transparent to-brand-purple/30 z-10 opacity-60 mix-blend-overlay group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 bg-slate-900 flex items-center justify-center overflow-hidden">
                    <Cpu className="w-48 h-48 text-white/5 rotate-12 group-hover:scale-110 transition-transform duration-1000" />
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute -top-12 -right-12 w-64 h-64 bg-brand-blue/20 rounded-full blur-[100px] -z-10" />
                <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-brand-purple/20 rounded-full blur-[80px] -z-10" />
              </div>
            </div>
          </div>
        </section>

      </main>}

      {/* Footer */}
      <footer className="mt-auto shrink-0 py-10 md:py-12 border-t border-white/10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8 lg:gap-12 mb-8">
            <div className="max-w-md">
              <div className="flex items-center gap-3 mb-4">
                <img src={studioMark} alt="" width="48" height="48" />
                <span className="text-xl sm:text-2xl font-black tracking-tight font-['Plus_Jakarta_Sans']">GR Studios AI LLC</span>
              </div>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5 italic">
                “Where Imagination Meets Intelligence.”
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Est. 2024
                </div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  All Systems Verified
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:gap-10">
              <div className="space-y-4 min-w-0">
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">Company</h4>
                <div className="flex flex-col gap-2">
                  {NAVIGATION.map(({ label, href }) => (
                    <a key={href} href={href} className="text-slate-300 hover:text-white transition-colors text-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue">{label}</a>
                  ))}
                </div>
              </div>

              <div className="space-y-4 min-w-0">
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white">Network</h4>
                <div className="flex flex-col gap-2">
                  <a href="https://music.grstudios.shop/" className="text-slate-300 hover:text-white transition-colors text-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue">Music</a>
                  <a href="https://store.grstudios.shop/" className="text-slate-300 hover:text-white transition-colors text-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue">Store</a>
                  <a href="https://legal.grstudios.shop/" className="text-slate-300 hover:text-white transition-colors text-sm py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-blue">Legal</a>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="text-xs text-slate-300 font-medium leading-relaxed">
              &copy; {new Date().getFullYear()} GR Studios AI LLC. All rights reserved.
            </div>
            <p className="text-xs text-slate-400 max-w-md text-left md:text-right leading-relaxed">
              Certain divisions operate under regional availability. All intellectual property protected under GR Studios AI LLC.
            </p>
          </div>
        </div>

        {/* Background Decorative */}
        <div className="absolute bottom-0 left-0 w-full h-[120px] bg-gradient-to-t from-brand-blue/5 to-transparent pointer-events-none" />
      </footer>
    </div>
  );
}
