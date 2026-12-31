import axios from 'axios';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const USE_DYNAMIC_API_URL = env.VITE_USE_DYNAMIC_API_URL !== 'false';

// 1. Get initial URL from localStorage or environment variable (ZERO DELAY)
const INITIAL_API_URL = USE_DYNAMIC_API_URL
    ? (typeof localStorage !== 'undefined' ? localStorage.getItem('dynamic_api_url') : null) || env.VITE_API_URL || ''
    : env.VITE_API_URL || '';

const api = axios.create({
    baseURL: INITIAL_API_URL,
    timeout: 15000,
});

const getApiRootUrl = () => {
    const baseUrl = USE_DYNAMIC_API_URL
        ? api.defaults.baseURL
        : (env.VITE_API_URL || '');
    return baseUrl.replace(/\/proxy\/?$/, '');
};

const isValidServerConfig = (config) => {
    return Boolean(
        config &&
        Array.isArray(config.servers) &&
        config.movie &&
        config.tv
    );
};

// 2. Background Sync: Check Gist invisibly and update if needed
export const syncDynamicConfig = async () => {
    try {
        if (!USE_DYNAMIC_API_URL) return;

        const configUrl = env.VITE_SERVER_CONFIG_URL;
        if (!configUrl) return;

        const sep = configUrl.includes('?') ? '&' : '?';
        const res = await axios.get(`${configUrl}${sep}t=${Date.now()}`);
        if (res.data && res.data.api_base_url) {
            const newUrl = res.data.api_base_url;
            if (newUrl !== api.defaults.baseURL) {
                api.defaults.baseURL = newUrl;
                localStorage.setItem('dynamic_api_url', newUrl);
            }
        }
    } catch {
        // Silently ignore sync failures
    }
};

// We intentionally DO NOT call syncDynamicConfig() on app load.
// We want to use the local/VITE_API_URL until it actually fails!

// 4. Auto-failover Interceptor
// If the Render backend goes down, this catches the failure, reads the Gist, and retries the request seamlessly!
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If it's a network error (no response) or server error, and we haven't retried yet
        if (!originalRequest._retry && (!error.response || error.response.status >= 500)) {
            originalRequest._retry = true;

            await syncDynamicConfig();

            // Update the failed request's base URL to the newly found URL
            originalRequest.baseURL = api.defaults.baseURL;

            // Retry the request automatically
            return api(originalRequest);
        }
        return Promise.reject(error);
    }
);

export const DEFAULT_CONFIG = {
    api_base_url: env.VITE_API_URL || '',
    default_server: 0,
    Enable_livetv: true,
    Enable_serials: true,
    Enable_chatbot: false,
    enable_app: true,
    app_version: '1.5',
    app_download_link: 'https://github.com/configUrl/download/releases/download/v1.5/Hdhub.apk',
    servers: [
        { id: 0, label: 'S0' },
        { id: 4, label: 'S4 - Recommended' },
        { id: 1, label: 'S1' },
        { id: 2, label: 'S2' },
        { id: 3, label: 'S3' },
        { id: 5, label: 'S5-indian' },
        { id: 6, label: 'S6' },
        { id: 7, label: 'S7-hindi dubbed' },
        { id: 8, label: 'S8' },
        { id: 9, label: 'S9' },
        { id: 10, label: 'S10' },
        { id: 11, label: 'S11' },
        { id: 12, label: 'S12' },
        { id: 13, label: 'S13' },
        { id: 14, label: 'S14' }
    ],
    movie: {
        5: "https://vidlux.site/embed/movie/{id}",
        1: "https://vidsrc.cc/v3/embed/movie/{id}?autoPlay=1&muted=1",
        2: "https://vidrock.net/movie/{id}",
        3: "https://vidsrc.me/embed/movie?tmdb={id}&autoplay=1",
        4: "https://player.videasy.net/movie/{id}?autoplay=1",
        6: "https://vidlink.pro/movie/{id}?title=true&poster=true&autoplay=true&muted=true",
        7: "https://www.vidsrc.wtf/api/2/movie/?id={id}-{slug}&autoplay=1",
        8: "https://www.vidking.net/embed/movie/{id}?autoplay=1",
        9: "https://vidup.to/movie/{id}?autoPlay=true",
        10: "https://vidsrc.wtf/api/3/movie/?id={id}&autoplay=1",
        11: "https://peachify.top/embed/movie/{id}?dub=Hindi&sub=English",
        12: "https://111movies.com/movie/{id}",
        13: "https://player.vidzee.wtf/embed/movie/{id}?sr=7&autoplay=true",
        14: "https://screenscape.me/embed?tmdb={id}&type=movie&lan=hi"
    },
    tv: {
        5: "https://vidlux.site/embed/tv/{id}/{s}/{e}",
        1: "https://vidsrc.cc/v3/embed/tv/{id}/{s}/{e}?autoPlay=1&muted=1",
        2: "https://s.vdrk.site/csubtv.html?id={id}&s={s}&e={e}",
        3: "https://vidsrc.me/embed/tv?tmdb={id}&season={s}&episode={e}&autoplay=1",
        4: "https://player.videasy.net/tv/{id}/{s}/{e}?nextEpisode=true&episodeSelector=true&autoplay=1",
        6: "https://vidlink.pro/tv/{id}/{s}/{e}?title=true&poster=true&autoplay=true&muted=true&nextbutton=true",
        7: "https://www.vidsrc.wtf/api/2/tv/?id={id}&s={s}&e={e}&autoplay=1",
        8: "https://www.vidking.net/embed/tv/{id}-{slug}/{s}/{e}?autoplay=1",
        9: "https://vidup.to/tv/{id}/{s}/{e}?autoPlay=true",
        10: "https://vidsrc.wtf/api/3/tv/?id={id}&s={s}&e={e}&autoplay=1",
        11: "https://peachify.top/embed/tv/{id}/{s}/{e}?dub=Hindi&sub=English",
        12: "https://111movies.com/tv/{id}/{s}/{e}",
        13: "https://player.vidzee.wtf/embed/tv/{id}/{s}/{e}?sr=7&autoplay=true",
        14: "https://screenscape.me/embed?tmdb={id}&type=tv&s={s}&e={e}&lan=hi"
    },
    download: {
        movie: "https://nxsha.space/dl/movie/{id}",
        tv: "https://web.nxsha.app/dl/tv/{id}/{s}/{e}"
    },
    favorite_channels: [
        // ── Famous Marathi Channels ──
        "Star Pravah HD",
        "Zee Marathi HD",
        "Zee 24 Taas",
        "ABP Majha",
        "TV9 Marathi",
        "News18 Marathi",
        "NDTV Marathi",
        "Fakt Marathi",
        // ── Famous Hindi Movies & Entertainment ──
        "Star Gold HD",
        "Star Gold 2 HD",
        "Star Gold Select HD",
        "Zee Cinema",
        "Star Plus",
        "Colors HD",
        "Colors Cineplex HD",
        "Sony Entertainment Television HD",
        // ── Sports & Music ──
        "9XM",
        "9X Jalwa",
        "9X Jhakaas",
        // ── News ──
        "Aaj Tak HD",
        "ABP News",
        "Zee News"]
};

let inFlightConfigPromise = null;
const CONFIG_CACHE_KEY = 'cached_server_config';
const CONFIG_CACHE_TIME_KEY = 'cached_server_config_time';
const CONFIG_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache

export const movieApi = {
    getMovie: (id, params = {}) => api.get(`/movie/${id}`, { params }),
    getNowPlaying: (params = {}) => api.get('/movie/now_playing', { params }),
    getKeywords: (id, type = 'movie') => api.get(`/${type}/${id}/keywords`),
    getGenres: (type = 'movie', params = {}) => api.get(`/genre/${type}/list`, { params }),
    getMoviesByKeyword: (id, params = {}) => api.get(`/keyword/${id}/movies`, { params }),
    getRecommendations: (id, params = {}) => api.get(`/movie/${id}/recommendations`, { params }),
    getTvRecommendations: (id, params = {}) => api.get(`/tv/${id}/recommendations`, { params }),
    getTrending: (type = 'all', window = 'day', params = {}) => api.get(`/trending/${type}/${window}`, { params }),
    discoverMovies: (params) => api.get('/discover/movie', { params }),
    discoverTv: (params) => api.get('/discover/tv', { params }),
    discoverBoth: (params) => api.get('/discover/both', { params }),
    getPlayforuLatest: (params = {}) => api.get('/playforu/latest', { params }),
    searchMulti: (query, page = 1) => api.get('/search/multi', { params: { query, page } }),
    getMoviesByCast: (castId, params = {}) => api.get('/discover/both', { params: { ...params, with_cast: castId } }),
    getTvDetail: (id, params = {}) => api.get(`/tv/${id}`, { params }),
    getTvSeason: (id, season, params = {}) => api.get(`/tv/${id}/season/${season}`, { params }),
    getStreamData: (type, id, season = null, episode = null, source = 'auto') =>
        api.get(`/stream/${type}/${id}`, { params: { season, episode, source } }),
    getDownloads: (type, id, season = 1, episode = 1, pack = false) =>
        api.get(`/downloads/${type}/${id}`, { params: { season, episode, pack } }).then(res => res.data),
    searchAoneroom: (keyword, params = {}) => axios.get(`${getApiRootUrl()}/aoneroom/search`, { params: { keyword, ...params } }),
    getAoneroomDetail: (detailPath) => axios.get(`${getApiRootUrl()}/aoneroom/detail`, { params: { detailPath } }),
    getAoneroomDownload: ({ subjectId, detailPath, se = 0, ep = 0 }) => axios.get(`${getApiRootUrl()}/aoneroom/download`, { params: { subjectId, detailPath, se, ep } }),
    getImageUrl: (path, size = 'original') => {
        if (!path) return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750' fill='%23111'%3E%3Crect width='500' height='750'/%3E%3Ctext x='50%25' y='50%25' fill='%23555' font-family='sans-serif' font-size='24' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        const cleanPath = path.startsWith('/') ? path.slice(1) : path;
        return `https://image.tmdb.org/t/p/${size}/${cleanPath}`;
    },
    getServerConfig: async () => {
        // 1. Check in-flight promise to avoid duplicate concurrent network requests
        if (inFlightConfigPromise) {
            return inFlightConfigPromise;
        }

        // 2. Check localStorage cache
        try {
            if (typeof localStorage !== 'undefined') {
                const cached = localStorage.getItem(CONFIG_CACHE_KEY);
                const cachedTime = localStorage.getItem(CONFIG_CACHE_TIME_KEY);
                if (cached && cachedTime && (Date.now() - parseInt(cachedTime, 10)) < CONFIG_CACHE_TTL_MS) {
                    const parsed = JSON.parse(cached);
                    if (isValidServerConfig(parsed)) {
                        return parsed;
                    }
                }
            }
        } catch {
            // Storage access restricted or invalid, continue
        }

        inFlightConfigPromise = (async () => {
            try {
                const configUrl = env.VITE_SERVER_CONFIG_URL;
                if (!configUrl) return DEFAULT_CONFIG;

                // Bypass axios instance to avoid API_BASE_URL prefixing
                const sep = configUrl.includes('?') ? '&' : '?';
                const res = await axios.get(`${configUrl}${sep}t=${Date.now()}`);
                if (isValidServerConfig(res.data)) {
                    const merged = {
                        ...DEFAULT_CONFIG,
                        ...res.data,
                        movie: { ...DEFAULT_CONFIG.movie, ...res.data.movie },
                        tv: { ...DEFAULT_CONFIG.tv, ...res.data.tv },
                        download: {
                            ...DEFAULT_CONFIG.download,
                            ...(res.data.download || {})
                        },
                        favorite_channels: Array.isArray(res.data.favorite_channels)
                            ? res.data.favorite_channels
                            : DEFAULT_CONFIG.favorite_channels,
                        Enable_livetv: res.data.Enable_livetv !== undefined
                            ? Boolean(res.data.Enable_livetv)
                            : (res.data.enable_livetv !== undefined ? Boolean(res.data.enable_livetv) : DEFAULT_CONFIG.Enable_livetv),
                        Enable_serials: res.data.Enable_serials !== undefined
                            ? Boolean(res.data.Enable_serials)
                            : (res.data.enable_serials !== undefined
                                ? Boolean(res.data.enable_serials)
                                : (res.data.enable_serial !== undefined
                                    ? Boolean(res.data.enable_serial)
                                    : DEFAULT_CONFIG.Enable_serials)),
                        Enable_chatbot: res.data.Enable_chatbot !== undefined
                            ? Boolean(res.data.Enable_chatbot)
                            : (res.data.enable_chatbot !== undefined
                                ? Boolean(res.data.enable_chatbot)
                                : (res.data.unable_chatbot !== undefined
                                    ? Boolean(res.data.unable_chatbot)
                                    : DEFAULT_CONFIG.Enable_chatbot)),
                        enable_app: res.data.enable_app !== undefined
                            ? Boolean(res.data.enable_app)
                            : (res.data.Enable_app !== undefined
                                ? Boolean(res.data.Enable_app)
                                : DEFAULT_CONFIG.enable_app),
                        app_version: res.data.app_version || DEFAULT_CONFIG.app_version,
                        app_download_link: res.data.app_download_link || DEFAULT_CONFIG.app_download_link,
                    };

                    try {
                        if (typeof localStorage !== 'undefined') {
                            localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(merged));
                            localStorage.setItem(CONFIG_CACHE_TIME_KEY, Date.now().toString());
                        }
                    } catch {
                        // Ignore storage write error
                    }

                    return merged;
                }
                return DEFAULT_CONFIG;
            } catch {
                return DEFAULT_CONFIG;
            } finally {
                inFlightConfigPromise = null;
            }
        })();

        return inFlightConfigPromise;
    },
};

export const serialsApi = {
    getHome: () => api.get('/serials/home').then(res => res.data),
    getChannelShows: (slug) => api.get(`/serials/channel/${slug}`).then(res => res.data),
    getShelfEpisodes: (language) => api.get(`/serials/shelf/${language}`).then(res => res.data),
    getShowEpisodes: (url, offset = 0, season = '1') => api.get('/serials/show', { params: { url, offset, season } }).then(res => res.data),
    resolveEmbed: (url) => api.get('/serials/resolve', { params: { url } }).then(res => res.data),
};

export default api;
