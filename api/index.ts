export const config = {
  runtime: 'edge',
};

import { Hono } from "hono";
import { handle } from 'hono/vercel';
import tmdbScrape from "../src/vidsrc";

const app = new Hono();

const VIDLINK_QUERY =
  'primaryColor=c45454&secondaryColor=a2a2a2&iconColor=eefdec&poster=true&title=true&nextbutton=false&player=jw&autoplay=false';

app.get('/', (c) => {
  return c.json({ message: "Congrats! Api working :)" });
});

app.get('/health', (c) => {
  return c.json({
    ok: true,
    servers: {
      vidfast: 'https://player.vidfast.vc',
      vidnest: 'https://vidnest.fun',
      vidlink: 'https://vidlink.pro',
      vidsrc_ru: 'https://vidsrc-embed.ru',
      super: 'https://multiembed.mov',
    },
  });
});

app.get('/servers/:id/:ss?/:ep?', (c) => {
  const { id, ss, ep } = c.req.param();
  if (ss && ep) {
    return c.json({
      tmdbId: id,
      type: 'tv',
      season: Number(ss),
      episode: Number(ep),
      servers: {
        vidfast: `https://player.vidfast.vc/tv/${id}/${ss}/${ep}?autoPlay=true&hideServer=true&sub=en`,
        vidnest: `https://vidnest.fun/tv/${id}/${ss}/${ep}`,
        vidlink: `https://vidlink.pro/tv/${id}/${ss}/${ep}?${VIDLINK_QUERY}`,
        vidsrc_ru: `https://vidsrc-embed.ru/embed/tv/${id}/${ss}/${ep}`,
        super: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${ss}&e=${ep}`,
      },
    });
  }
  return c.json({
    tmdbId: id,
    type: 'movie',
    servers: {
      vidfast: `https://player.vidfast.vc/movie/${id}?autoPlay=true&hideServer=true&sub=en`,
      vidnest: `https://vidnest.fun/movie/${id}`,
      vidlink: `https://vidlink.pro/movie/${id}?${VIDLINK_QUERY}`,
      vidsrc_ru: `https://vidsrc-embed.ru/embed/movie/${id}?autoPlay=true`,
      super: `https://multiembed.mov/?video_id=${id}&tmdb=1&autoPlay=true`,
    },
  });
});

app.get("/:id/:ss?/:ep?", async (c) => {
  const { id, ss, ep } = c.req.param();
  const results = (!ss && !ep) ? await tmdbScrape(id, "movie") : await tmdbScrape(id, "tv", Number(ss), Number(ep));
  return c.json(results);
});

const handler = handle(app);

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const PUT = handler;
export const OPTIONS = handler;
