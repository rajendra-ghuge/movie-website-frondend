import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    Download,
    ShieldCheck,
    Cpu,
    Tv,
    Smartphone,
    Subtitles,
    Zap,
    Radio,
    HardDriveDownload,
    Lock,
    UserCheck,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Star,
    Ban,
    Infinity as InfinityIcon,
    Clapperboard,
    Music,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api, { DEFAULT_CONFIG } from '../api';
import { resolveAppDownloadLinks, resolveAppVersion } from '../utils/appLinks';
import '../styles/appLanding.css';

const PLATFORMS = [
    { name: 'Netflix', logo: '/app/logos/ic_ott_netflix.png' },
    { name: 'Prime Video', logo: '/app/logos/ic_ott_prime.png' },
    { name: 'Disney+', logo: '/app/logos/ic_ott_disney.png' },
    { name: 'Apple TV+', logo: '/app/logos/ic_ott_appletv.png' },
    { name: 'HBO Max', logo: '/app/logos/ic_ott_hbo.png' },
    { name: 'Crunchyroll', logo: '/app/logos/ic_ott_crunchyroll.png' },
];

const FEATURES = [
    {
        icon: Cpu,
        title: 'Dual Video Engine & AdBlock',
        desc: 'Native Media3 ExoPlayer paired with a custom AdBlockWebView that blocks popups, redirects, and pre-roll video ads.',
    },
    {
        icon: Subtitles,
        title: '4K UHD, Multi-Audio & Subtitles',
        desc: 'Adaptive 4K/1080p/720p playback with audio track switching, external .vtt/.srt subtitles, and Picture-in-Picture mode.',
    },
    {
        icon: Zap,
        title: 'Smart Auto-Fallback',
        desc: '15+ embed servers plus direct cloud providers (4KHDHub, HDHub4u, MoviesDrive, Yupflix, Aoneroom) with automatic quality & server failover.',
    },
    {
        icon: Radio,
        title: 'Live TV & IPTV',
        desc: 'Live channels with ClearKey DRM, HLS prefetching, and TimeShift rewind/seek buffer for uninterrupted live streaming.',
    },
    {
        icon: HardDriveDownload,
        title: 'Turbo Downloader',
        desc: 'Multi-threaded background downloader with pause/resume, plus seamless 1DM / ADM / ADM Pro external downloader support.',
    },
    {
        icon: Tv,
        title: 'Android TV & Firestick Ready',
        desc: 'Leanback TV launcher, full D-Pad remote navigation, and TV-optimized player controls built for the big screen.',
    },
    {
        icon: Clapperboard,
        title: 'Daily TV Serials Hub',
        desc: 'Catch latest Hindi, Marathi, Tamil, Telugu & Kannada serial episodes from Zee TV, Colors, Sab TV, and Sony TV.',
    },
    {
        icon: Music,
        title: 'Built-in YT Music Mode',
        desc: 'Switch to Music mode anytime for moods, song mixes, curated playlists, and your personal music library.',
    },
];

const MOBILE_SCREENSHOTS = [
    {
        src: '/app/home-screen.webp',
        title: 'Home & OTT Explorer',
        subtitle: 'Curated trending movies, series & platform collections',
    },
    {
        src: '/app/livetv-screen.webp',
        title: 'Live TV Channels',
        subtitle: '1300+ live channels across Movies, Sports, News & Kids',
    },
    {
        src: '/app/player-screen.webp',
        title: 'Native Media3 Player',
        subtitle: 'TimeShift buffer, quality, audio & channel guide in one view',
    },
    {
        src: '/app/serials-screen.webp',
        title: 'Daily TV Serials',
        subtitle: 'Regional & Hindi episodes organized by channel & language',
    },
    {
        src: '/app/music-screen.webp',
        title: 'Built-in Music Mode',
        subtitle: 'Moods, genres, song mixes & personal music library',
    },
];

const TV_SCREENSHOTS = [
    {
        src: '/app/tv-screen.webp',
        title: 'Android TV Home',
        subtitle: 'Big-screen Leanback layout with D-Pad focus navigation',
    },
    {
        src: '/app/tv-livetv-screen.webp',
        title: 'TV Live Channels Grid',
        subtitle: '5-column remote-friendly channel switcher across 1300+ channels',
    },
    {
        src: '/app/tv-player-screen.webp',
        title: 'TV Player & Guide',
        subtitle: 'D-Pad shortcuts for Genre, Channel zapping & Fullscreen',
    },
    {
        src: '/app/tv-serials-screen.webp',
        title: 'TV Serials Hub',
        subtitle: 'Browse 30+ channels & daily episodes from your couch',
    },
    {
        src: '/app/tv-music-screen.webp',
        title: 'TV Music Mode',
        subtitle: 'Song mixes & persistent mini-player optimized for Smart TVs',
    },
];

const SECURITY_CARDS = [
    {
        icon: ShieldCheck,
        title: 'Signed Release Build',
        desc: 'Signed with our private release keystore to prevent tampering, unauthorized edits, or fake updates.',
    },
    {
        icon: Lock,
        title: 'No Root Required',
        desc: 'Runs safely in standard user mode on Android phones, tablets, Firestick, and Smart TVs.',
    },
    {
        icon: UserCheck,
        title: 'Zero Tracking & No Login',
        desc: 'Favorites, Continue Watching, and watch history stay locally on your device — no account needed.',
    },
];

const INSTALL_STEPS = [
    {
        num: '01',
        title: 'Download APK',
        desc: 'Choose Mobile (arm64-v8a • 23.1 MB) for phones/tablets or Android TV / Firestick (armeabi-v7a • 20.6 MB).',
    },
    {
        num: '02',
        title: 'Enable Unknown Sources',
        desc: 'Allow "Install from this source" in Android or TV settings for your browser or Downloader app.',
    },
    {
        num: '03',
        title: 'Install & Stream',
        desc: 'Open the downloaded APK file, tap Install, and start watching movies, series, and Live TV.',
    },
];

const FAQS = [
    {
        q: 'Is HDHUB really free?',
        a: 'Yes, 100% free forever. There are no subscriptions, hidden paywalls, or account login required.',
    },
    {
        q: 'Which APK should I download for TV vs Phone?',
        a: 'Download armeabi-v7a (20.6 MB) for 32-bit Android TVs, Mi TV, and Firestick devices. Download arm64-v8a (23.1 MB) for modern Android phones and tablets.',
    },
    {
        q: 'Can I download movies for offline viewing?',
        a: 'Yes! Use the built-in multi-threaded Turbo Downloader with pause/resume, or send links directly to 1DM, ADM, or ADM Pro.',
    },
];

function ScreenshotImage({ src, alt, label, eager = false }) {
    const [failed, setFailed] = useState(false);

    if (failed) {
        return (
            <div className="apk-screen-fallback" aria-label={alt}>
                <div>
                    <div className="apk-fallback-bar">
                        <span>HDHUB</span>
                        <span>4K</span>
                    </div>
                    <div className="apk-fallback-cards">
                        <div className="apk-fallback-card" />
                        <div className="apk-fallback-card" />
                        <div className="apk-fallback-card" />
                        <div className="apk-fallback-card" />
                    </div>
                </div>
                <div className="apk-fallback-label">{label}</div>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            onError={() => setFailed(true)}
        />
    );
}

export default function AppDownloadPage({ initialSection = '' }) {
    const [openFaq, setOpenFaq] = useState(0);
    const [screenshotTab, setScreenshotTab] = useState('mobile');
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const galleryRef = useRef(null);

    const updateGalleryArrows = useCallback(() => {
        const el = galleryRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 8);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    }, []);

    useEffect(() => {
        const el = galleryRef.current;
        if (el) el.scrollTo({ left: 0 });
        const raf = requestAnimationFrame(updateGalleryArrows);
        window.addEventListener('resize', updateGalleryArrows);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', updateGalleryArrows);
        };
    }, [screenshotTab, updateGalleryArrows]);

    const scrollGallery = (dir) => {
        const el = galleryRef.current;
        if (!el) return;
        const step = screenshotTab === 'tv' ? 500 : 320;
        el.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    const { data: serverConfig } = useQuery({
        queryKey: ['serverConfig'],
        queryFn: () => api.getServerConfig(),
        staleTime: 1000 * 60 * 5,
    });

    const { tvLink, mobileLink } = resolveAppDownloadLinks(serverConfig, DEFAULT_CONFIG.app_download_link);
    const appVersion = resolveAppVersion(serverConfig, mobileLink, tvLink, 'v1.5');

    useEffect(() => {
        document.title = 'HDHUB App — Stream Movies, Series & Live TV on Android & Smart TV';

        const preloadTvShots = () => {
            TV_SCREENSHOTS.forEach((shot) => {
                const img = new Image();
                img.src = shot.src;
            });
        };

        let idleId = null;
        let timerId = null;
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            idleId = window.requestIdleCallback(preloadTvShots, { timeout: 2500 });
        } else {
            timerId = setTimeout(preloadTvShots, 1200);
        }

        return () => {
            if (idleId && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
                window.cancelIdleCallback(idleId);
            }
            if (timerId) clearTimeout(timerId);
        };
    }, []);

    useEffect(() => {
        if (!initialSection) {
            window.scrollTo(0, 0);
            return;
        }
        const target = document.getElementById(initialSection);
        if (target) {
            setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
        }
    }, [initialSection]);

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const hdHubBrand = (
        <span className="apk-navbar-brand">
            <span className="apk-brand-badge">HD</span>
            <span className="apk-brand-word">HUB</span>
        </span>
    );

    return (
        <div className="apk-landing">
            <Navbar brand={hdHubBrand} />

            {/* Hero Section */}
            <section className="apk-hero">
                <div className="apk-glow apk-glow--hero-amber" />
                <div className="apk-glow apk-glow--hero-left" />
                <div className="apk-container">
                    <div className="apk-hero-grid">
                        <div>
                            <div className="apk-status-pill">
                                <span className="apk-pulse-dot" />
                                <span>{appVersion.toUpperCase()} • ANDROID &amp; SMART TV</span>
                            </div>

                            <h1 className="apk-hero-title">
                                STREAM MOVIES, SERIES &amp; <span>LIVE TV</span>
                            </h1>

                            <p className="apk-hero-sub">
                                Watch 4K movies, multi-audio web series, and live IPTV channels with built-in ad-blocking,
                                auto-switching servers, and zero buffering.
                            </p>

                            <div className="apk-hero-ctas">
                                <button type="button" className="apk-btn-primary" onClick={() => scrollToSection('download')}>
                                    <Download size={18} />
                                    <span>DOWNLOAD FREE APK</span>
                                </button>
                            </div>

                            <div className="apk-trust-strip">
                                <span className="apk-trust-item">
                                    <Star size={15} color="#fdd835" fill="#fdd835" />
                                    4.9 Rating
                                </span>
                                <span className="apk-trust-sep">•</span>
                                <span className="apk-trust-item">
                                    <Ban size={15} color="#22c55e" />
                                    Ad-Free
                                </span>
                                <span className="apk-trust-sep">•</span>
                                <span className="apk-trust-item">
                                    <InfinityIcon size={15} color="#38bdf8" />
                                    Free Forever
                                </span>
                            </div>
                        </div>

                        <div className="apk-hero-visual">
                            <div className="apk-phone-frame">
                                <div className="apk-phone-notch" />
                                <div className="apk-phone-screen">
                                    <ScreenshotImage
                                        src="/app/home-screen.webp"
                                        alt="HDHUB Home Screen"
                                        label="Place home-screen.webp in public/app/"
                                        eager
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platform Marquee Strip */}
            <section className="apk-marquee-section" aria-label="Supported OTT platforms">
                <p className="apk-marquee-label">CURATED ACROSS TOP ENTERTAINMENT PLATFORMS</p>
                <div className="apk-marquee-viewport">
                    <div className="apk-marquee-track">
                        {[...PLATFORMS, ...PLATFORMS].map((platform, idx) => (
                            <div className="apk-platform-pill" key={`${platform.name}-${idx}`}>
                                <img
                                    src={platform.logo}
                                    alt={platform.name}
                                    className="apk-platform-logo"
                                    loading="lazy"
                                />
                                <span>{platform.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="apk-section">
                <div className="apk-container">
                    <div className="apk-section-head">
                        <span className="apk-eyebrow">BUILT FOR SPEED &amp; QUALITY</span>
                        <h2 className="apk-section-title">Why Choose HDHUB?</h2>
                        <p className="apk-section-sub">
                            Engineered with a native playback core, smart server failover, and zero-clutter navigation for both
                            touchscreens and TV remotes.
                        </p>
                    </div>

                    <div className="apk-grid-4">
                        {FEATURES.map((feat) => {
                            const Icon = feat.icon;
                            return (
                                <article className="apk-card" key={feat.title}>
                                    <div className="apk-card-icon">
                                        <Icon size={22} />
                                    </div>
                                    <h3 className="apk-card-title">{feat.title}</h3>
                                    <p className="apk-card-desc">{feat.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* App Screenshots */}
            <section id="screenshots" className="apk-section apk-section--alt">
                <div className="apk-container">
                    <div className="apk-section-head">
                        <span className="apk-eyebrow">INTERFACE PREVIEW</span>
                        <h2 className="apk-section-title">App Screenshots</h2>
                        <p className="apk-section-sub">
                            Clean dark AMOLED interface designed for effortless browsing, live channel zapping, and 4K playback.
                        </p>
                        <div className="apk-gallery-tabs" role="tablist" aria-label="Device screenshots">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={screenshotTab === 'mobile'}
                                className={`apk-gallery-tab ${screenshotTab === 'mobile' ? 'is-active' : ''}`}
                                onClick={() => setScreenshotTab('mobile')}
                            >
                                <Smartphone size={15} />
                                <span>Mobile</span>
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={screenshotTab === 'tv'}
                                className={`apk-gallery-tab ${screenshotTab === 'tv' ? 'is-active' : ''}`}
                                onClick={() => setScreenshotTab('tv')}
                            >
                                <Tv size={15} />
                                <span>Android TV</span>
                            </button>
                        </div>
                    </div>

                    <div className="apk-gallery-wrap">
                        {canScrollLeft && (
                            <button
                                type="button"
                                className="apk-gallery-arrow apk-gallery-arrow--left"
                                aria-label="Scroll screenshots left"
                                onClick={() => scrollGallery(-1)}
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <div className="apk-gallery-grid" ref={galleryRef} onScroll={updateGalleryArrows}>
                            {(screenshotTab === 'tv' ? TV_SCREENSHOTS : MOBILE_SCREENSHOTS).map((shot) => (
                                <div
                                    className={`apk-gallery-item ${screenshotTab === 'tv' ? 'apk-gallery-item--tv' : ''}`}
                                    key={shot.src}
                                >
                                    <div className={screenshotTab === 'tv' ? 'apk-gallery-tv' : 'apk-gallery-phone'}>
                                        <ScreenshotImage src={shot.src} alt={shot.title} label={`Place ${shot.src}`} />
                                    </div>
                                    <h3 className="apk-gallery-caption">{shot.title}</h3>
                                    <p className="apk-gallery-sub">{shot.subtitle}</p>
                                </div>
                            ))}
                        </div>
                        {canScrollRight && (
                            <button
                                type="button"
                                className="apk-gallery-arrow apk-gallery-arrow--right"
                                aria-label="More screenshots"
                                onClick={() => scrollGallery(1)}
                            >
                                <ChevronRight size={20} />
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Security & Privacy */}
            <section id="security" className="apk-section">
                <div className="apk-container">
                    <div className="apk-section-head">
                        <span className="apk-eyebrow apk-eyebrow--green">
                            <ShieldCheck size={14} />
                            100% SAFE &amp; VERIFIED
                        </span>
                        <h2 className="apk-section-title">Security &amp; Privacy First</h2>
                        <p className="apk-section-sub">
                            Verified release binaries with zero invasive permissions and no personal data collection.
                        </p>
                    </div>

                    <div className="apk-grid-4">
                        {SECURITY_CARDS.map((card) => {
                            const Icon = card.icon;
                            return (
                                <article className="apk-card apk-card--green" key={card.title}>
                                    <div className="apk-card-icon apk-card-icon--green">
                                        <Icon size={22} />
                                    </div>
                                    <h3 className="apk-card-title">{card.title}</h3>
                                    <p className="apk-card-desc">{card.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Download & Installation Guide */}
            <section id="install" className="apk-section apk-section--alt">
                <div className="apk-container" id="download">
                    <div className="apk-section-head">
                        <span className="apk-eyebrow">GET STARTED IN SECONDS</span>
                        <h2 className="apk-section-title">Download &amp; Installation Guide</h2>
                        <p className="apk-section-sub">
                            Pick the build tailored for your device architecture and follow 3 quick steps to install.
                        </p>
                    </div>

                    <div className="apk-download-grid">
                        <div className="apk-dl-card">
                            <div>
                                <div className="apk-dl-top">
                                    <div className="apk-card-icon">
                                        <Smartphone size={22} />
                                    </div>
                                    <span className="apk-dl-badge">Recommended for Phones</span>
                                </div>
                                <h3 className="apk-card-title">HDHUB Mobile (64-bit Android)</h3>
                                <p className="apk-card-desc">
                                    Optimized for Android smartphones and tablets with touch gestures, PiP mode, and Turbo Downloader.
                                </p>
                                <div className="apk-dl-meta">
                                    <span className="apk-meta-chip">arm64-v8a</span>
                                    <span className="apk-meta-chip">23.1 MB</span>
                                    <span className="apk-meta-chip">{appVersion} Release</span>
                                </div>
                            </div>
                            <a href={mobileLink} download className="apk-btn-primary">
                                <Download size={18} />
                                <span>Download Mobile APK</span>
                            </a>
                        </div>

                        <div className="apk-dl-card">
                            <div>
                                <div className="apk-dl-top">
                                    <div className="apk-card-icon">
                                        <Tv size={22} />
                                    </div>
                                    <span className="apk-dl-badge">TV &amp; Firestick</span>
                                </div>
                                <h3 className="apk-card-title">HDHUB Android TV &amp; Firestick</h3>
                                <p className="apk-card-desc">
                                    Built for 32-bit Mi TV, Fire TV Stick, and Android TV boxes with Leanback launcher and remote support.
                                </p>
                                <div className="apk-dl-meta">
                                    <span className="apk-meta-chip">armeabi-v7a</span>
                                    <span className="apk-meta-chip">20.6 MB</span>
                                    <span className="apk-meta-chip">{appVersion} Release</span>
                                </div>
                            </div>
                            <a href={tvLink} download className="apk-btn-primary">
                                <Download size={18} />
                                <span>Download TV APK</span>
                            </a>
                        </div>
                    </div>

                    <div className="apk-steps-grid">
                        {INSTALL_STEPS.map((step) => (
                            <div className="apk-step-card" key={step.num}>
                                <div className="apk-step-num">{step.num}</div>
                                <h3 className="apk-card-title">{step.title}</h3>
                                <p className="apk-card-desc">{step.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* TV APK Wireless Transfer Guide */}
                    <div className="apk-tv-guide-card">
                        <div className="apk-tv-guide-head">
                            <img
                                src="/app/icon-sfttv.png"
                                alt="Send Files to TV"
                                className="apk-tv-guide-icon"
                                loading="lazy"
                            />
                            <div>
                                <div className="apk-tv-guide-kicker">ON YOUR PHONE (FOR ANDROID TV)</div>
                                <h3 className="apk-tv-guide-title">Send the TV APK from Your Android Phone</h3>
                                <p className="apk-tv-guide-sub">
                                    Using <strong>Send Files to TV by Yablio</strong> — no File Manager needed
                                </p>
                            </div>
                        </div>

                        <div className="apk-tv-guide-steps">
                            <div className="apk-tv-guide-row">
                                <span className="apk-tv-step-dot">1</span>
                                <p className="apk-tv-step-text">
                                    Download the <strong>HDHUB TV APK (armeabi-v7a)</strong> on your phone. Install{' '}
                                    <strong>Send Files to TV by Yablio</strong> on both your Android phone and your TV.
                                </p>
                            </div>
                            <div className="apk-tv-guide-row">
                                <span className="apk-tv-step-dot">2</span>
                                <p className="apk-tv-step-text">
                                    Connect both devices to the same Wi-Fi network. Open the app on both devices and allow
                                    file access if prompted.
                                </p>
                            </div>
                            <div className="apk-tv-guide-row">
                                <span className="apk-tv-step-dot">3</span>
                                <p className="apk-tv-step-text">
                                    Select <strong>Receive</strong> on your TV. On your phone, select <strong>Send</strong>,
                                    choose the downloaded HDHUB TV APK, then select your TV.
                                </p>
                            </div>
                            <div className="apk-tv-guide-row">
                                <span className="apk-tv-step-dot">4</span>
                                <p className="apk-tv-step-text">
                                    On your TV, click the received APK directly inside <strong>Send Files to TV</strong>, allow{' '}
                                    <strong>Install unknown apps</strong> for Send Files to TV if prompted, and select{' '}
                                    <strong>Install</strong>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick FAQ */}
            <section id="faq" className="apk-section">
                <div className="apk-container">
                    <div className="apk-section-head">
                        <span className="apk-eyebrow">GOT QUESTIONS?</span>
                        <h2 className="apk-section-title">Frequently Asked Questions</h2>
                    </div>

                    <div className="apk-faq-list">
                        {FAQS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div className={`apk-faq-item ${isOpen ? 'is-open' : ''}`} key={item.q}>
                                    <button
                                        type="button"
                                        className="apk-faq-btn"
                                        aria-expanded={isOpen}
                                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            size={18}
                                            style={{
                                                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.2s ease',
                                                flexShrink: 0,
                                            }}
                                        />
                                    </button>
                                    {isOpen && <div className="apk-faq-answer">{item.a}</div>}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="apk-footer">
                <div className="apk-container">
                    <div className="apk-footer-top">
                        <Link to="/app" className="apk-brand">
                            <span className="apk-brand-badge">HD</span>
                            <span className="apk-brand-word">HUB</span>
                        </Link>
                        <div className="apk-footer-links">
                            <button type="button" className="apk-nav-link" onClick={() => scrollToSection('features')}>
                                Features
                            </button>
                            <button type="button" className="apk-nav-link" onClick={() => scrollToSection('screenshots')}>
                                Screenshots
                            </button>
                            <button type="button" className="apk-nav-link" onClick={() => scrollToSection('security')}>
                                Security
                            </button>
                            <button type="button" className="apk-nav-link" onClick={() => scrollToSection('install')}>
                                Install
                            </button>
                            <button type="button" className="apk-nav-link" onClick={() => scrollToSection('faq')}>
                                FAQ
                            </button>
                            <Link to="/" className="apk-nav-link">
                                Web App
                            </Link>
                        </div>
                    </div>
                    <p className="apk-disclaimer">
                        Disclaimer: HDHUB is a third-party media aggregator and player. It does not host,
                        upload, or store any video files on its own servers. All streams and links are indexed from publicly
                        available third-party sources.
                    </p>
                </div>
            </footer>
        </div>
    );
}
