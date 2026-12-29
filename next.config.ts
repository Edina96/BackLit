import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_PAGES === 'true';
const repoName = 'BackLit';

const nextConfig: NextConfig = {
    ...(isGithubPages ? { output: 'export' } : {}),
    basePath: isGithubPages ? `/${repoName}` : '',
    assetPrefix: isGithubPages ? `/${repoName}/` : '',
    trailingSlash: true,
    images: { unoptimized: true },
};

export default nextConfig;
