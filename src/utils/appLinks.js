/**
 * Resolve Android TV and Mobile APK download links from serverConfig.
 * Falls back to local /app/*.apk paths if no remote link is configured.
 */
export function resolveAppDownloadLinks(serverConfig, fallbackLink = '') {
    const rawAppDownloadLink = serverConfig?.app_download_link ?? fallbackLink;
    let tv = serverConfig?.app_download_link_tv || (typeof rawAppDownloadLink === 'object' ? rawAppDownloadLink?.tv : '');
    let mobile = serverConfig?.app_download_link_mobile || (typeof rawAppDownloadLink === 'object' ? (rawAppDownloadLink?.mobile || rawAppDownloadLink?.phone) : '');

    if (typeof rawAppDownloadLink === 'string' && rawAppDownloadLink) {
        if (!tv && !mobile) {
            if (rawAppDownloadLink.includes('Hdhub_Tv.apk')) {
                tv = rawAppDownloadLink;
                mobile = rawAppDownloadLink.replace('Hdhub_Tv.apk', 'Hdhub.apk');
            } else if (rawAppDownloadLink.includes('HdhubTv.apk')) {
                tv = rawAppDownloadLink;
                mobile = rawAppDownloadLink.replace('HdhubTv.apk', 'Hdhub.apk');
            } else if (rawAppDownloadLink.includes('Hdhub.apk')) {
                mobile = rawAppDownloadLink;
                tv = rawAppDownloadLink.replace('Hdhub.apk', 'Hdhub_Tv.apk');
            } else if (rawAppDownloadLink.includes('arm64-v8a')) {
                mobile = rawAppDownloadLink;
                tv = rawAppDownloadLink.replace('arm64-v8a', 'armeabi-v7a');
            } else if (rawAppDownloadLink.includes('armeabi-v7a')) {
                tv = rawAppDownloadLink;
                mobile = rawAppDownloadLink.replace('armeabi-v7a', 'arm64-v8a');
            } else {
                mobile = rawAppDownloadLink;
                tv = rawAppDownloadLink;
            }
        } else if (!tv && mobile) {
            if (mobile.includes('Hdhub.apk')) tv = mobile.replace('Hdhub.apk', 'Hdhub_Tv.apk');
            else if (mobile.includes('arm64-v8a')) tv = mobile.replace('arm64-v8a', 'armeabi-v7a');
            else tv = mobile;
        } else if (tv && !mobile) {
            if (tv.includes('Hdhub_Tv.apk')) mobile = tv.replace('Hdhub_Tv.apk', 'Hdhub.apk');
            else if (tv.includes('HdhubTv.apk')) mobile = tv.replace('HdhubTv.apk', 'Hdhub.apk');
            else if (tv.includes('armeabi-v7a')) mobile = tv.replace('armeabi-v7a', 'arm64-v8a');
            else mobile = tv;
        }
    }

    return {
        tvLink: tv || '/app/app-armeabi-v7a-release.apk',
        mobileLink: mobile || '/app/app-arm64-v8a-release.apk',
    };
}

export function getAbiBadge(url, fallback = '') {
    if (!url) return fallback;
    if (url.includes('arm64-v8a')) return 'v8a';
    if (url.includes('armeabi-v7a')) return 'v7a';
    return fallback;
}

/**
 * Extract app version (e.g. "v1.5") from serverConfig or APK download URLs.
 */
export function resolveAppVersion(serverConfig, mobileLink = '', tvLink = '', fallback = 'v1.5') {
    const rawVersion = serverConfig?.app_version || serverConfig?.version;
    if (typeof rawVersion === 'string' && rawVersion.trim()) {
        const cleaned = rawVersion.trim();
        return /^v/i.test(cleaned) ? `v${cleaned.slice(1)}` : `v${cleaned}`;
    }

    for (const url of [mobileLink, tvLink]) {
        if (typeof url !== 'string' || !url) continue;
        const match = url.match(/(?:\/|[-_])v(\d+(?:\.\d+)*)(?=\/|[-_.]|$)/i);
        if (match?.[1]) {
            return `v${match[1]}`;
        }
    }

    return fallback;
}
