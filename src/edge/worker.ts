import { handleDescribe, type DescribeAi } from '../describe/handleDescribe';
import { modalDescribeReady, type ModalDescribeConfig } from '../describe/modalClient';
import { bindingMinuteLimiter, createCacheDailyBucket, createDescribeQuota, createTieredDailyBucket, type DescribeQuota, type RateLimitBinding } from '../describe/quota';

const WWW_HOST = 'www.vectraa.com';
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

export default {
  fetch(request: Request, env: AssetsEnv): Response | Promise<Response> {
    const redirect = wwwRedirect(request);
    if (redirect) return redirect;
    const url = new URL(request.url);
    if (url.pathname === DESCRIBE_PATH) {
      return handleDescribe(request, { ai: env.AI, quota: describeQuota(env), modal: modalFromEnv(env) });
    }
    return env.ASSETS.fetch(request);
  },
};
