import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, X, ArrowRight } from 'lucide-react';
import '../styles/appPromoModal.css';

const DISMISS_STORAGE_KEY = 'hdhub_app_banner_dismissed_at';
const SEVEN_DAYS_MS = 604800000;
const SHOW_DELAY_MS = 7000;
const CLOSE_ANIM_MS = 450;

const APP_LANDING_PATHS = new Set([
    '/app',
    '/download',
    '/features',
    '/screenshots',
    '/install',
    '/faq',
]);

export default function AppPromoModal() {
    const location = useLocation();
    const navigate = useNavigate();

    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [closing, setClosing] = useState(false);

    const closeTimerRef = useRef(null);
    const prevOverflowRef = useRef('');

    const isSuppressedRoute = APP_LANDING_PATHS.has(location.pathname);
    const isNativeApp = typeof window !== 'undefined' && Boolean(window.AndroidApp);

    const unlockScroll = useCallback(() => {
        if (typeof document !== 'undefined') {
            document.body.style.overflow = prevOverflowRef.current;
        }
    }, []);

    const dismiss = useCallback(() => {
        if (closing) return;
        try {
            localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
        } catch {
            // Ignore storage errors in restricted contexts
        }
        setClosing(true);
        setVisible(false);
        unlockScroll();

        closeTimerRef.current = setTimeout(() => {
            setMounted(false);
            setClosing(false);
        }, CLOSE_ANIM_MS);
    }, [closing, unlockScroll]);

    const handleGetApp = () => {
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        try {
            localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
        } catch {
            // Ignore storage errors in restricted contexts
        }
        unlockScroll();
        setVisible(false);
        setMounted(false);
        setClosing(false);
        navigate('/app');
    };

    useEffect(() => {
        if (isNativeApp || isSuppressedRoute) return undefined;

        let shouldShow = true;
        try {
            const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
            if (raw) {
                const elapsed = Date.now() - parseInt(raw, 10);
                if (!Number.isNaN(elapsed) && elapsed < SEVEN_DAYS_MS) {
                    shouldShow = false;
                }
            }
        } catch {
            shouldShow = true;
        }

        if (!shouldShow) return undefined;

        const showTimer = setTimeout(() => {
            if (typeof document !== 'undefined') {
                prevOverflowRef.current = document.body.style.overflow;
                document.body.style.overflow = 'hidden';
            }
            setMounted(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setVisible(true));
            });
        }, SHOW_DELAY_MS);

        return () => {
            clearTimeout(showTimer);
        };
    }, [isNativeApp, isSuppressedRoute]);

    useEffect(() => {
        if (!mounted) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                dismiss();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mounted, dismiss]);

    useEffect(() => {
        return () => {
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            unlockScroll();
        };
    }, [unlockScroll]);

    if (!mounted || isNativeApp || isSuppressedRoute) return null;

    return (
        <div
            className={`app-promo-backdrop ${visible ? 'is-visible' : ''} ${closing ? 'is-closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-promo-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) dismiss();
            }}
        >
            <div className="app-promo-card">
                <div className="app-promo-top">
                    <div className="app-promo-icon-box" aria-hidden="true">
                        <ShieldCheck size={20} />
                    </div>
                    <button
                        type="button"
                        className="app-promo-close"
                        aria-label="Close popup"
                        onClick={dismiss}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="app-promo-badge">
                    <span className="app-promo-dot" />
                    <span>100% AD-FREE ON ANDROID &amp; TV</span>
                </div>

                <h2 id="app-promo-title" className="app-promo-title">
                    Want <span>Ad-Free</span> Streaming?
                </h2>

                <p className="app-promo-msg">
                    Ads during playback come from external third-party video servers, not from us. Try our official{' '}
                    <strong>HDHUB App</strong> for <strong>100% ad-free</strong> 4K streaming, offline downloads, and
                    Smart TV support.
                </p>

                <button type="button" className="app-promo-cta" onClick={handleGetApp}>
                    <span>
                        <span className="app-promo-cta-kicker">OFFICIAL APP</span>
                        <span className="app-promo-cta-label">Get Ad-Free App</span>
                    </span>
                    <span className="app-promo-cta-arrow" aria-hidden="true">
                        <ArrowRight size={18} />
                    </span>
                </button>

                <button type="button" className="app-promo-dismiss" onClick={dismiss}>
                    <span>Continue on Web</span>
                    <span className="app-promo-dismiss-hint">hide for 7d</span>
                </button>
            </div>
        </div>
    );
}
