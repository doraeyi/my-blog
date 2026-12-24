import type { RequestHandler } from './$types';
import { renderOgImage, pngResponse } from '$lib/server/og';
import { SITE_DESCRIPTION } from '$lib/site';

export const GET: RequestHandler = async () => {
	const png = await renderOgImage(
		{
			eyebrow: 'blog.doraeyi.com',
			title: 'Liam 的部落格',
			subtitle: SITE_DESCRIPTION,
			footer: '文章 · 心情 · 作品 · 追劇'
		},
		'site'
	);
	return pngResponse(png);
};
