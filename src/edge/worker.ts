import { handleDescribe, type DescribeAi } from '../describe/handleDescribe';
import { modalDescribeReady, type ModalDescribeConfig } from '../describe/modalClient';
import { bindingMinuteLimiter, createCacheDailyBucket, createDescribeQuota, createTieredDailyBucket, type DescribeQuota, type RateLimitBinding } from '../describe/quota';

const WWW_HOST = 'www.vectraa.com';
const APEX_HOST = 'vectraa.com';
const DESCRIBE_PATH = '/api/describe';

export interface AssetsEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response> | Response;
  };
  AI?: DescribeAi;
  DESCRIBE_MINUTE?: RateLimitBinding;
  MODAL_DESCRIBE_URL?: string;
  MODAL_DESCRIBE_TOKEN?: string;
}

let productionQuota: DescribeQuota | undefined;

function modalFromEnv(env: AssetsEnv): ModalDescribeConfig | undefined {
  if (!modalDescribeReady(env.MODAL_DESCRIBE_URL, env.MODAL_DESCRIBE_TOKEN)) return undefined;
  return { url: env.MODAL_DESCRIBE_URL!.trim(), token: env.MODAL_DESCRIBE_TOKEN!.trim() };
}

function describeQuota(env: AssetsEnv): DescribeQuota {
  if (!productionQuota) {
    productionQuota = createDescribeQuota({
      minute: env.DESCRIBE_MINUTE ? bindingMinuteLimiter(env.DESCRIBE_MINUTE) : undefined,
      bucket: createTieredDailyBucket(createCacheDailyBucket()),
    });
  }
  return productionQuota;
}

/** 301 www.vectraa.com to the apex, preserving path and query. Other hosts return null. */
export function wwwRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.hostname !== WWW_HOST) return null;

  url.protocol = 'https:';
  url.hostname = 'vectraa.com';
  url.port = '';
  return Response.redirect(url.toString(), 301);
}

/** 301 http://vectraa.com to https://vectraa.com, preserving path and query. Other requests return null. */
export function httpsRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.hostname !== APEX_HOST || url.protocol !== 'http:') return null;

  url.protocol = 'https:';
  url.port = '';
  // A manual Location header keeps https; Response.redirect can be rewritten to the request scheme in local dev.
  return new Response(null, { status: 301, headers: { Location: url.toString() } });
}

/** Preview and workers.dev copies of the site must not compete with vectraa.com in search. */
export function isPreviewHost(request: Request): boolean {
  const host = new URL(request.url).hostname;
  return host !== APEX_HOST && host !== WWW_HOST && host !== 'localhost' && host !== '127.0.0.1';
}

export default {
  async fetch(request: Request, env: AssetsEnv): Promise<Response> {
    const redirect = wwwRedirect(request) ?? httpsRedirect(request);
    if (redirect) return redirect;
    const url = new URL(request.url);
    if (url.pathname === DESCRIBE_PATH) {
      return handleDescribe(request, { ai: env.AI, quota: describeQuota(env), modal: modalFromEnv(env) });
    }
    const response = await env.ASSETS.fetch(request);
    if (!isPreviewHost(request)) return response;
    const preview = new Response(response.body, response);
    preview.headers.set('X-Robots-Tag', 'noindex');
    return preview;
  },
};
